import { useEffect, useMemo, useState } from "react";
import { useAppSelector } from "../../../hooks/redux";
import { employeeService } from "../services/employeeService";
import { formatDate } from "../../../utils/formatters";

const VIEW_OPTIONS = ["day", "week", "month"];
const GENERAL_SHIFT = {
  type: "shift",
  label: "General",
  detail: "09:00 - 18:00",
  status: "On Shift",
  assignedByName: "Default Schedule",
  notes: "",
};

function normalizeDateKey(value) {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value.slice(0, 10);
  }

  if (Array.isArray(value) && value.length >= 3) {
    const [year, month, day] = value;
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }

  return String(value).slice(0, 10);
}

function parseDateKey(value) {
  const dateKey = normalizeDateKey(value);
  return dateKey ? new Date(`${dateKey}T00:00:00`) : null;
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function getWeekStart(date) {
  const next = new Date(date);
  const day = next.getDay();
  next.setDate(next.getDate() - day);
  next.setHours(0, 0, 0, 0);
  return next;
}

function formatShiftTime(value) {
  return value ? String(value).slice(0, 5) : "";
}

function normalizeShiftLabel(value) {
  return String(value || "Shift").trim().replace(/\s+Shift$/i, "") || "Shift";
}

function prettifyStatus(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function dateRangeKeys(startKey, endKey) {
  const start = parseDateKey(startKey);
  const end = parseDateKey(endKey);

  if (!start || !end) {
    return [];
  }

  const dates = [];
  const cursor = new Date(start);

  while (cursor <= end) {
    dates.push(formatDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return dates;
}

function eventTypeClass(type) {
  if (type === "leave") return "ev-leave";
  if (type === "task") return "ev-task";
  return "ev-shift";
}

function eventSectionTitle(type) {
  if (type === "leave") return "Employee Leave On This Date";
  if (type === "task") return "Tasks On This Date";
  return "";
}

function getShiftEvent(events) {
  return events.find((event) => event.type === "shift") ?? null;
}

function getNonShiftEvents(events) {
  return events.filter((event) => event.type !== "shift");
}

function normalizeShiftList(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.content)) {
    return payload.content;
  }

  if (Array.isArray(payload?.items)) {
    return payload.items;
  }

  if (Array.isArray(payload?.shifts)) {
    return payload.shifts;
  }

  return [];
}

function resolveEmployeeEmpId(profile, authEmpId) {
  return profile?.empId || profile?.employeeId || authEmpId || null;
}

function createDefaultShiftEvent(dateKey, employeeName, employeeEmpId) {
  return {
    ...GENERAL_SHIFT,
    shiftDate: dateKey,
    employeeName,
    employeeId: employeeEmpId,
  };
}

function EmployeeCalendarPage() {
  const profile = useAppSelector((state) => state.auth.profile);
  const authEmpId = useAppSelector((state) => state.auth.empId);
  const employeeEmpId = resolveEmployeeEmpId(profile, authEmpId);
  const employeeName =
    profile?.fullName || [profile?.firstName, profile?.lastName].filter(Boolean).join(" ").trim() || "Employee";
  const [view, setView] = useState("month");
  const [currentDate, setCurrentDate] = useState(() => startOfMonth(new Date()));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [eventsByDate, setEventsByDate] = useState(new Map());

  useEffect(() => {
    if (!employeeEmpId) {
      setError("Employee ID is missing, so shifts cannot be fetched from the backend.");
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const [leaveResult, shiftResult, taskResult] = await Promise.allSettled([
          employeeService.getLeaveRequests(employeeEmpId),
          employeeService.getShifts(employeeEmpId),
          employeeService.getTasks(employeeEmpId),
        ]);

        const leaveRequests = leaveResult.status === "fulfilled" ? leaveResult.value : [];
        const shifts = shiftResult.status === "fulfilled" ? normalizeShiftList(shiftResult.value) : [];
        const tasks = taskResult.status === "fulfilled" ? taskResult.value : [];

        const map = new Map();

        const pushEvent = (dateKey, event) => {
          if (!dateKey) {
            return;
          }

          const current = map.get(dateKey) ?? [];
          current.push(event);
          map.set(dateKey, current);
        };

        (leaveRequests ?? []).forEach((leave) => {
          dateRangeKeys(leave.startDate, leave.endDate).forEach((dateKey) => {
            pushEvent(dateKey, {
              type: "leave",
              label: leave.policyName || "Leave",
              detail: leave.reason || "Leave request",
              status: leave.status || "Pending",
              startDate: leave.startDate,
              endDate: leave.endDate,
            });
          });
        });

        (shifts ?? []).forEach((shift) => {
          const shiftDateKey = normalizeDateKey(shift.shiftDate);
          const startTime = formatShiftTime(shift.startTime);
          const endTime = formatShiftTime(shift.endTime);

          pushEvent(shiftDateKey, {
            type: "shift",
            label: normalizeShiftLabel(shift.shiftName),
            detail: startTime && endTime ? `${startTime} - ${endTime}` : "Shift scheduled",
            status: getShiftStatus(shiftDateKey),
            shiftDate: shiftDateKey,
            assignedByName: shift.assignedByName || "Manager",
            employeeName: shift.employeeName || employeeName,
            employeeId: shift.employeeId || employeeEmpId,
            notes: shift.notes || "",
          });
        });

        (tasks ?? [])
          .filter((task) => String(task.taskStatus).toUpperCase() !== "DONE")
          .forEach((task) => {
            pushEvent(normalizeDateKey(task.dueDate), {
              type: "task",
              label: task.taskTitle || "Task",
              detail: `Due today - ${prettifyStatus(task.priorityLevel || "normal")}`,
              status: prettifyStatus(task.taskStatus || "open"),
              dueDate: normalizeDateKey(task.dueDate),
              priorityLevel: task.priorityLevel || "Normal",
              taskDescription: task.taskDescription || "No description provided.",
            });
          });

        map.forEach((items, key) => {
          items.sort((left, right) => {
            const order = { shift: 0, leave: 1, task: 2 };
            return order[left.type] - order[right.type];
          });
          map.set(key, items);
        });

        setEventsByDate(map);
        if (shiftResult.status === "rejected") {
          setError(shiftResult.reason?.message || "Unable to load shift data from backend.");
        } else if (leaveResult.status === "rejected" || taskResult.status === "rejected") {
          setError("Some calendar sections could not be loaded, but employee shifts are shown from the backend.");
        }
      } catch (loadError) {
        setError(loadError?.message || "Unable to load your calendar.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [employeeEmpId, employeeName]);

  const monthSummary = useMemo(() => {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    const summary = {
      leave: 0,
      shift: new Date(year, month + 1, 0).getDate(),
      task: 0,
    };

    eventsByDate.forEach((events, dateKey) => {
      const date = parseDateKey(dateKey);
      if (!date || date.getMonth() !== month || date.getFullYear() !== year) {
        return;
      }

      events.forEach((event) => {
        summary[event.type] += 1;
      });
    });

    return summary;
  }, [currentDate, eventsByDate]);

  const monthCells = useMemo(() => {
    const firstDay = startOfMonth(currentDate);
    const startWeekday = firstDay.getDay();
    const gridStart = new Date(firstDay);
    gridStart.setDate(firstDay.getDate() - startWeekday);
    const todayKey = formatDateKey(new Date());

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);
      date.setDate(gridStart.getDate() + index);
      const dateKey = formatDateKey(date);

      return {
        date,
        dateKey,
        isCurrentMonth: date.getMonth() === currentDate.getMonth(),
        isToday: dateKey === todayKey,
        events: eventsByDate.get(dateKey) ?? [],
      };
    });
  }, [currentDate, eventsByDate]);

  const weekDays = useMemo(() => {
    const start = getWeekStart(currentDate);
    const todayKey = formatDateKey(new Date());

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const dateKey = formatDateKey(date);

      return {
        date,
        dateKey,
        isToday: dateKey === todayKey,
        events: eventsByDate.get(dateKey) ?? [],
      };
    });
  }, [currentDate, eventsByDate]);

  const dayEvents = eventsByDate.get(formatDateKey(currentDate)) ?? [];
  const dayTasks = dayEvents.filter((event) => event.type === "task");
  const dayLeaves = dayEvents.filter((event) => event.type === "leave");
  const dayOthers = dayEvents.filter((event) => event.type === "shift");
  const resolvedDayShifts =
    dayOthers.length > 0
      ? dayOthers
      : [createDefaultShiftEvent(formatDateKey(currentDate), employeeName, employeeEmpId)];

  const handleNavigate = (direction) => {
    setCurrentDate((current) => {
      const next = new Date(current);

      if (view === "month") {
        next.setMonth(next.getMonth() + direction);
        return startOfMonth(next);
      }

      if (view === "week") {
        next.setDate(next.getDate() + direction * 7);
        return next;
      }

      next.setDate(next.getDate() + direction);
      return next;
    });
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(view === "month" ? startOfMonth(today) : today);
  };

  return (
    <div id="empCalendarSection">
      <div className="ec-banner">
        <h1>My Calendar</h1>
        <p>See your shift on each day from the backend</p>
        <div className="ec-banner-meta">
          Employee: {employeeName} {employeeEmpId ? `| ID ${employeeEmpId}` : ""}
        </div>
      </div>

      {error ? <div className="admin-inline-error">{error}</div> : null}
      {loading ? <div className="state-row">Loading your calendar...</div> : null}

      {!loading ? (
        <>
          <div className="ec-summary">
            <div className="ec-pill green">
              <div className="ec-pill-num">{monthSummary.leave}</div>
              <div className="ec-pill-lbl">Leaves This Month</div>
            </div>
            <div className="ec-pill blue">
              <div className="ec-pill-num">{monthSummary.shift}</div>
              <div className="ec-pill-lbl">Shift Days</div>
            </div>
            <div className="ec-pill amber">
              <div className="ec-pill-num">{monthSummary.task}</div>
              <div className="ec-pill-lbl">Tasks Due</div>
            </div>
            <div className="ec-pill teal">
              <div className="ec-pill-num">
                {(getShiftEvent(eventsByDate.get(formatDateKey(new Date())) ?? []) ||
                  createDefaultShiftEvent(formatDateKey(new Date()), employeeName, employeeEmpId)).label}
              </div>
              <div className="ec-pill-lbl">Today's Shift</div>
            </div>
          </div>

          <div className="ec-controls">
            <div className="ec-view-btns">
              {VIEW_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`ec-view-btn ${view === option ? "active" : ""}`}
                  onClick={() => setView(option)}
                >
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </button>
              ))}
            </div>
            <div className="ec-nav">
              <button type="button" className="ec-nav-btn" onClick={() => handleNavigate(-1)}>
                {"<"}
              </button>
              <div className="ec-month-title">
                {view === "month"
                  ? currentDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" })
                  : view === "week"
                    ? `${weekDays[0].date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })} - ${weekDays[6].date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`
                    : formatDate(currentDate)}
              </div>
              <button type="button" className="ec-nav-btn" onClick={() => handleNavigate(1)}>
                {">"}
              </button>
            </div>
            <button type="button" className="ec-today-btn" onClick={handleToday}>
              Today
            </button>
          </div>

          <div className="ec-legend">
            <div className="ec-leg-item"><span className="ec-leg-dot leg-leave" /> My Leaves</div>
            <div className="ec-leg-item"><span className="ec-leg-dot leg-shift" /> Shift</div>
            <div className="ec-leg-item"><span className="ec-leg-dot leg-task" /> Task Due</div>
          </div>

          {view === "month" ? (
            <div className="calendar-container">
              <div className="calendar-weekdays">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} className="weekday">
                    {day}
                  </div>
                ))}
              </div>
              <div className="calendar-grid">
                {monthCells.map((day) => (
                  (() => {
                    const shiftEvent =
                      getShiftEvent(day.events) ||
                      createDefaultShiftEvent(day.dateKey, employeeName, employeeEmpId);
                    const otherEvents = getNonShiftEvents(day.events);

                    return (
                      <button
                        key={day.dateKey}
                        type="button"
                        className={[
                          "calendar-day",
                          !day.isCurrentMonth ? "other-month" : "",
                          day.isToday ? "today" : "",
                          day.events.length ? "has-leaves" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        data-count={day.events.length}
                        onClick={() => {
                          setCurrentDate(day.date);
                          setView("day");
                        }}
                      >
                        <div className="calendar-date">{day.date.getDate()}</div>
                        <div className="ec-events" style={{ marginTop: 4 }}>
                          <span className="ec-ev ev-shift ec-ev--primary-shift">{shiftEvent.label}</span>
                          {otherEvents.slice(0, 2).map((event, index) => (
                            <span key={`${event.type}-${event.label}-${index}`} className={`ec-ev ${eventTypeClass(event.type)}`}>
                              {event.label}
                            </span>
                          ))}
                          {otherEvents.length > 2 ? <span className="ec-events-more">+{otherEvents.length - 2} more</span> : null}
                        </div>
                      </button>
                    );
                  })()
                ))}
              </div>
            </div>
          ) : null}

          {view === "week" ? (
            <div className="ec-week-wrap">
              <div className="ec-week-grid ec-week-grid--cards">
                {weekDays.map((day) => {
                  const shiftEvent =
                    getShiftEvent(day.events) ||
                    createDefaultShiftEvent(day.dateKey, employeeName, employeeEmpId);
                  const otherEvents = getNonShiftEvents(day.events);

                  return (
                    <div key={day.dateKey} className={`ec-week-card ${day.isToday ? "today-col" : ""}`}>
                      <div className="ec-week-card-head">
                        <strong>{day.date.toLocaleDateString("en-IN", { weekday: "short" })}</strong>
                        <span>{day.date.getDate()}</span>
                      </div>
                      <div className="ec-week-card-body">
                        <>
                          <span className="ec-ev ev-shift ec-ev--primary-shift">{shiftEvent.label}</span>
                          <div className="ec-week-shift-time">{shiftEvent.detail}</div>
                        </>
                        {otherEvents.length ? (
                          otherEvents.map((event, index) => (
                            <span key={`${event.type}-${index}`} className={`ec-ev ${eventTypeClass(event.type)}`}>
                              {event.label}
                            </span>
                          ))
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {view === "day" ? (
            <div className="ec-day-view">
              <h2>{formatDate(currentDate)}</h2>
              <div className="ec-day-view-sub">
                After clicking a date, you can see tasks due on that date and any leave taken by the employee on that date.
              </div>
              <div className="ec-day-sections">
                {[dayTasks, dayLeaves].map((section, index) => (
                  <div key={index} className="ec-day-section">
                    <h3>{eventSectionTitle(index === 0 ? "task" : "leave")}</h3>
                    {section.length ? (
                      section.map((event, eventIndex) => (
                        <div
                          key={`${event.type}-${eventIndex}`}
                          className={`ec-day-event-item ${event.type === "leave" ? "ec-day-event-item--leave" : "ec-day-event-item--task"}`}
                        >
                          <div className="ev-info">
                            <div className="ev-title">{event.label}</div>
                            <div className="ev-detail">{event.detail}</div>
                            <div className="ev-detail">Status: {event.status}</div>
                            {event.type === "leave" ? (
                              <div className="ev-detail">
                                {formatDate(event.startDate)} - {formatDate(event.endDate)}
                              </div>
                            ) : (
                              <div className="ev-detail">Priority: {event.priorityLevel}</div>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="ec-day-empty">
                        {index === 0 ? "No tasks due on this date." : "No leave taken on this date."}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="ec-day-extra">
                {resolvedDayShifts.map((event, index) => (
                  <div
                    key={`${event.type}-${index}`}
                    className="ec-day-event-item ec-day-event-item--shift"
                  >
                    <div className="ev-info">
                      <div className="ev-title">{event.label}</div>
                      <div className="ev-detail">{event.detail}</div>
                      <div className="ev-detail">Employee: {event.employeeName}</div>
                      <div className="ev-detail">Assigned By: {event.assignedByName}</div>
                      <div className="ev-detail">Status: {event.status}</div>
                      {event.notes ? <div className="ev-detail">Notes: {event.notes}</div> : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function getShiftStatus(dateKey) {
  const todayKey = formatDateKey(new Date());
  if (dateKey === todayKey) {
    return "Today";
  }
  return dateKey < todayKey ? "Completed" : "Upcoming";
}

export default EmployeeCalendarPage;
