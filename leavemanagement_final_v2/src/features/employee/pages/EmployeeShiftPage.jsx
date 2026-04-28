import { useEffect, useMemo, useState } from "react";
import { useAppSelector } from "../../../hooks/redux";
import { employeeService } from "../services/employeeService";

const SHIFT_META = {
  General: { label: "General", time: "09:00 - 18:00", hours: 9, className: "chip-general" },
  Morning: { label: "Morning", time: "06:00 - 14:00", hours: 8, className: "chip-morning" },
  Night: { label: "Night", time: "22:00 - 06:00", hours: 8, className: "chip-night" },
};

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKey(value) {
  return value ? new Date(`${value}T00:00:00`) : null;
}

function getWeekStart(date) {
  const start = new Date(date);
  const day = start.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + diff);
  start.setHours(0, 0, 0, 0);
  return start;
}

function formatShiftRange(startTime, endTime) {
  const start = startTime ? String(startTime).slice(0, 5) : "";
  const end = endTime ? String(endTime).slice(0, 5) : "";
  return start && end ? `${start} - ${end}` : "";
}

function resolveEmployeeEmpId(profile, authEmpId) {
  return profile?.empId || profile?.employeeId || authEmpId || null;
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

function normalizeShift(shift) {
  const rawShiftName = String(shift.shiftName || "General").trim();
  const shiftName = rawShiftName.replace(/\s+Shift$/i, "") || "General";
  const meta = SHIFT_META[shiftName] || SHIFT_META.General;
  const time = formatShiftRange(shift.startTime, shift.endTime) || meta.time;

  return {
    ...shift,
    shiftName,
    time,
    hours: meta.hours,
    className: meta.className,
  };
}

function createDefaultShift(dateKey = "") {
  return {
    shiftDate: dateKey,
    shiftName: "General",
    time: SHIFT_META.General.time,
    hours: SHIFT_META.General.hours,
    className: SHIFT_META.General.className,
  };
}

function getShiftStatus(dateKey) {
  const todayKey = formatDateKey(new Date());
  if (dateKey === todayKey) {
    return "Today";
  }

  return dateKey < todayKey ? "Completed" : "Upcoming";
}

function EmployeeShiftPage() {
  const rowsPerPage = 7;
  const profile = useAppSelector((state) => state.auth.profile);
  const authEmpId = useAppSelector((state) => state.auth.empId);
  const employeeEmpId = resolveEmployeeEmpId(profile, authEmpId);
  const employeeName =
    profile?.fullName || [profile?.firstName, profile?.lastName].filter(Boolean).join(" ").trim() || "Employee";
  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()));
  const [monthValue, setMonthValue] = useState(() => formatDateKey(new Date()).slice(0, 7));
  const [monthPage, setMonthPage] = useState(1);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        const data = await employeeService.getShifts(employeeEmpId);
        setShifts(normalizeShiftList(data).map(normalizeShift));
      } catch (loadError) {
        setError(loadError?.message || "Unable to load your shift schedule.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [employeeEmpId]);

  const shiftMap = useMemo(
    () => new Map(shifts.map((shift) => [String(shift.shiftDate), shift])),
    [shifts]
  );

  const todayKey = formatDateKey(new Date());
  const todayShift = shiftMap.get(todayKey) || createDefaultShift(todayKey);

  const weekDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const date = new Date(weekStart);
        date.setDate(weekStart.getDate() + index);
        const dateKey = formatDateKey(date);
        const shift = shiftMap.get(dateKey) || createDefaultShift(dateKey);

        return {
          date,
          dateKey,
          isToday: dateKey === todayKey,
          shift,
        };
      }),
    [shiftMap, todayKey, weekStart]
  );

  const monthOptions = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 5 }, (_, index) => {
      const date = new Date(base.getFullYear(), base.getMonth() + index - 1, 1);
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      return {
        value,
        label: date.toLocaleDateString("en-IN", { month: "long", year: "numeric" }),
      };
    });
  }, []);

  const monthRows = useMemo(() => {
    const [year, month] = monthValue.split("-").map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();

    return Array.from({ length: daysInMonth }, (_, index) => {
      const date = new Date(year, month - 1, index + 1);
      const dateKey = formatDateKey(date);
      const shift = shiftMap.get(dateKey) || createDefaultShift(dateKey);

      return {
        date,
        dateKey,
        shift,
        isToday: dateKey === todayKey,
      };
    });
  }, [monthValue, shiftMap, todayKey]);

  useEffect(() => {
    setMonthPage(1);
  }, [monthValue]);

  const totalMonthPages = Math.max(Math.ceil(monthRows.length / rowsPerPage), 1);
  const paginatedMonthRows = useMemo(() => {
    const startIndex = (monthPage - 1) * rowsPerPage;
    return monthRows.slice(startIndex, startIndex + rowsPerPage);
  }, [monthPage, monthRows, rowsPerPage]);

  return (
    <div id="empShiftSection">
      <div className="es-banner">
        <h1>My Shift</h1>
        <p>View your weekly and monthly shift schedule assigned by your manager</p>
        <div className="ec-banner-meta">
          Employee: {employeeName} {employeeEmpId ? `| ID ${employeeEmpId}` : ""}
        </div>
      </div>

      {error ? <div className="admin-inline-error">{error}</div> : null}
      {loading ? <div className="state-row">Loading your shift schedule...</div> : null}

      {!loading ? (
        <>
          <div className="es-today-card">
            <div className="es-today-info">
              <div className="es-today-label">Today's Shift</div>
              <div className="es-today-shift">{todayShift.shiftName}</div>
              <div className="es-today-time">{todayShift.time}</div>
            </div>
            <div className="es-today-right">
              <div className="es-today-date">
                {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
              </div>
              <div className="es-today-status">On Shift</div>
              <div className="es-today-date">{todayShift.hours} hrs</div>
            </div>
          </div>

          <div className="es-week-nav">
            <button type="button" className="es-nav-btn" onClick={() => setWeekStart((current) => getWeekStart(new Date(current.getFullYear(), current.getMonth(), current.getDate() - 7)))}>
              Prev Week
            </button>
            <div className="es-week-label">
              {weekDays[0].date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })} -{" "}
              {weekDays[6].date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
            </div>
            <button type="button" className="es-nav-btn" onClick={() => setWeekStart((current) => getWeekStart(new Date(current.getFullYear(), current.getMonth(), current.getDate() + 7)))}>
              Next Week
            </button>
            <button type="button" className="es-today-btn" onClick={() => setWeekStart(getWeekStart(new Date()))}>
              This Week
            </button>
          </div>

          <div className="es-week-grid">
            {weekDays.map((day) => (
              <div
                key={day.dateKey}
                className={`es-day-card ${day.isToday ? "is-today" : ""}`}
              >
                <div className="es-dc-dow">{day.date.toLocaleDateString("en-IN", { weekday: "short" })}</div>
                <div className="es-dc-date">{day.date.getDate()}</div>
                <span className={`es-shift-chip ${day.shift.className}`}>{day.shift.shiftName}</span>
                <div className="es-shift-time">{day.shift.time}</div>
              </div>
            ))}
          </div>

          <div className="es-legend">
            <div className="es-leg-item"><span className="es-leg-chip chip-general">General</span> 09:00 - 18:00</div>
            <div className="es-leg-item"><span className="es-leg-chip chip-morning">Morning</span> 06:00 - 14:00</div>
            <div className="es-leg-item"><span className="es-leg-chip chip-night">Night</span> 22:00 - 06:00</div>
          </div>

          <div className="mgr-card">
            <div className="mgr-card-header es-month-header">
              <div className="mgr-card-title">Monthly Schedule</div>
              <select
                className="es-month-select"
                value={monthValue}
                onChange={(event) => {
                  setMonthValue(event.target.value);
                  setMonthPage(1);
                }}
              >
                {monthOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="es-month-table-wrap">
              <div className="es-month-table">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Day</th>
                      <th>Shift</th>
                      <th>Hours</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedMonthRows.map((row) => (
                      <tr key={row.dateKey} className={row.isToday ? "is-today-row" : ""}>
                        <td>{row.date.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</td>
                        <td>{row.date.toLocaleDateString("en-IN", { weekday: "long" })}</td>
                        <td>
                          <span className={`es-shift-chip ${row.shift.className}`}>{row.shift.shiftName}</span>
                        </td>
                        <td>{`${row.shift.hours} hrs`}</td>
                        <td>{getShiftStatus(row.dateKey)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pagination-wrap">
              <div className="pagination-info">
                Page <b>{monthPage}</b> of <b>{totalMonthPages}</b>
              </div>
              <div className="pagination-controls">
                <button
                  className={`pg-btn ${monthPage === 1 ? "pg-disabled" : ""}`}
                  type="button"
                  disabled={monthPage === 1}
                  onClick={() => setMonthPage((current) => current - 1)}
                >
                  Prev
                </button>
                <button
                  className={`pg-btn ${monthPage === totalMonthPages ? "pg-disabled" : ""}`}
                  type="button"
                  disabled={monthPage === totalMonthPages}
                  onClick={() => setMonthPage((current) => current + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

export default EmployeeShiftPage;
