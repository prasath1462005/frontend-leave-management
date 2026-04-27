import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import {
  fetchManagerShiftData,
  saveManagerShiftRoster,
  setManagerRosterMap,
} from "../slices/managerSlice";

const shiftTypes = [
  { id: 2, value: "2", label: "General", className: "sel-General" },
  { id: 1, value: "1", label: "Morning", className: "sel-Morning" },
  { id: 4, value: "4", label: "Night", className: "sel-Night" },
  { id: 0, value: "0", label: "OFF", className: "sel-Off" },
];

const shiftTypeMap = Object.fromEntries(shiftTypes.map((shift) => [shift.value, shift]));

function getWeekStart(date) {
  const start = new Date(date);
  const day = start.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + diff);
  start.setHours(0, 0, 0, 0);
  return start;
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function resolveManagerEmpId(profile, authEmpId) {
  return profile?.empId || profile?.employeeId || authEmpId || null;
}

function ManagerShiftPage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.auth.profile);
  const authEmpId = useAppSelector((state) => state.auth.empId);
  const managerEmpId = resolveManagerEmpId(profile, authEmpId);
  const employees = useAppSelector((state) => state.manager.shifts.employees);
  const rosterMap = useAppSelector((state) => state.manager.shifts.rosterMap);
  const message = useAppSelector((state) => state.manager.shifts.message);
  const error = useAppSelector((state) => state.manager.shifts.error);
  const loading = useAppSelector((state) => state.manager.shifts.status) === "loading";
  const saveLoading = useAppSelector((state) => state.manager.shifts.saveStatus) === "loading";
  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()));

  const weekDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const day = new Date(weekStart);
        day.setDate(weekStart.getDate() + index);
        return day;
      }),
    [weekStart]
  );

  useEffect(() => {
    if (managerEmpId) {
      dispatch(fetchManagerShiftData(managerEmpId));
    }
  }, [dispatch, managerEmpId]);

  const handleSave = async () => {
    const payload = [];

    employees.forEach((employee) => {
      weekDays.forEach((day) => {
        const key = `${employee.empId}-${formatDateKey(day)}`;
        const shiftTypeId = Number(rosterMap[key] || 0);

        if (shiftTypeId) {
          payload.push({
            employeeId: employee.empId,
            shiftTypeId,
            shiftDate: formatDateKey(day),
            assignedByEmpId: managerEmpId,
            notes: "",
          });
        }
      });
    });

    try {
      await dispatch(saveManagerShiftRoster(payload)).unwrap();
      await dispatch(fetchManagerShiftData(managerEmpId)).unwrap();
    } catch {
      // handled in slice state
    }
  };

  const totals = useMemo(() => {
    const summary = { assigned: 0, off: 0, general: 0, special: 0 };

    employees.forEach((employee) => {
      weekDays.forEach((day) => {
        const key = `${employee.empId}-${formatDateKey(day)}`;
        const value = String(rosterMap[key] ?? "");

        if (!value || value === "0") {
          summary.off += 1;
          return;
        }

        summary.assigned += 1;

        if (value === "2") {
          summary.general += 1;
        } else {
          summary.special += 1;
        }
      });
    });

    return summary;
  }, [employees, rosterMap, weekDays]);

  return (
    <div id="mgrShiftSection">
      <div className="mgr-page-banner">
        <h1 className="mgr-banner-title">Weekly Roster</h1>
        <p className="mgr-banner-sub">Assign and manage weekly shifts for your team</p>
      </div>

      {message ? <div className="admin-inline-success">{message}</div> : null}
      {error ? <div className="admin-inline-error">{error}</div> : null}

      <div className="ms-summary-row">
        <article className="ms-summary-card ms-summary-card--teal">
          <span className="ms-summary-label">Assigned Slots</span>
          <strong className="ms-summary-value">{totals.assigned}</strong>
          <span className="ms-summary-sub">Scheduled team shifts this week</span>
        </article>
        <article className="ms-summary-card ms-summary-card--blue">
          <span className="ms-summary-label">General Shift</span>
          <strong className="ms-summary-value">{totals.general}</strong>
          <span className="ms-summary-sub">Default day coverage</span>
        </article>
        <article className="ms-summary-card ms-summary-card--violet">
          <span className="ms-summary-label">Morning or Night</span>
          <strong className="ms-summary-value">{totals.special}</strong>
          <span className="ms-summary-sub">Special shift allocations</span>
        </article>
        <article className="ms-summary-card ms-summary-card--slate">
          <span className="ms-summary-label">OFF Slots</span>
          <strong className="ms-summary-value">{totals.off}</strong>
          <span className="ms-summary-sub">Unassigned or off-duty days</span>
        </article>
      </div>

      <div className="ms-controls">
        <button
          className="btn-nav"
          type="button"
          onClick={() =>
            setWeekStart((current) => getWeekStart(new Date(current.getFullYear(), current.getMonth(), current.getDate() - 7)))
          }
        >
          Prev Week
        </button>
        <div className="week-display">
          {weekDays[0].toLocaleDateString("en-IN", { day: "2-digit", month: "short" })} -{" "}
          {weekDays[6].toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
        </div>
        <button
          className="btn-nav"
          type="button"
          onClick={() =>
            setWeekStart((current) => getWeekStart(new Date(current.getFullYear(), current.getMonth(), current.getDate() + 7)))
          }
        >
          Next Week
        </button>
        <div className="ms-legend">
          {shiftTypes.map((shift) => (
            <span key={shift.value} className={`ms-legend-chip ${shift.className}`}>
              {shift.label}
            </span>
          ))}
        </div>
        <button className="btn-save-week" type="button" onClick={handleSave} disabled={saveLoading}>
          {saveLoading ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {loading ? <div className="state-row">Loading schedule...</div> : null}

      {!loading ? (
        <div className="mgr-card ms-table-shell">
          <table className="table mb-0 shift-table">
            <thead>
              <tr>
                <th className="shift-table__employee-head">Employee</th>
                {weekDays.map((day) => (
                  <th key={formatDateKey(day)}>
                    {day.toLocaleDateString("en-IN", { weekday: "short" })}
                    <div className="shift-table__date">{day.getDate()}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody id="shiftTableBody">
              {employees.length ? (
                employees.map((employee) => (
                  <tr key={employee.empId}>
                    <td className="shift-table__employee-cell">
                      <div className="shift-table__employee-name">{employee.fullName}</div>
                      <div className="shift-table__employee-meta">{employee.department || "Team member"}</div>
                    </td>
                    {weekDays.map((day) => {
                      const key = `${employee.empId}-${formatDateKey(day)}`;
                      const selectedValue = String(rosterMap[key] ?? "");
                      const shiftClassName = shiftTypeMap[selectedValue]?.className ?? "";

                      return (
                        <td key={key}>
                          <select
                            className={`shift-select ${shiftClassName}`.trim()}
                            value={selectedValue}
                            onChange={(event) =>
                              dispatch(
                                setManagerRosterMap({
                                  ...rosterMap,
                                  [key]: event.target.value,
                                })
                              )
                            }
                          >
                            {shiftTypes.map((shift) => (
                              <option key={shift.value} value={shift.value}>
                                {shift.label}
                              </option>
                            ))}
                          </select>
                        </td>
                      );
                    })}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="state-row">
                    No team members found for shift allocation.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

export default ManagerShiftPage;
