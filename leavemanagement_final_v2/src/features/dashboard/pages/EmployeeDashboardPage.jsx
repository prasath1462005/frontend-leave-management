import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AppIcon } from "../../../components/icons/AppIcon";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { formatDate, formatDays, formatNumber } from "../../../utils/formatters";
import { fetchEmployeeDashboard } from "../slices/dashboardSlice";

function EmployeeDashboardPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const profile = useAppSelector((state) => state.auth.profile);
  const authEmpId = useAppSelector((state) => state.auth.empId);
  const employeeEmpId = profile?.empId || authEmpId;
  const dashboard = useAppSelector((state) => state.dashboard.employee.data);
  const isLoading = useAppSelector((state) => state.dashboard.employee.status) === "loading";
  const error = useAppSelector((state) => state.dashboard.employee.error);

  useEffect(() => {
    if (!employeeEmpId) {
      return;
    }
    dispatch(fetchEmployeeDashboard(employeeEmpId));
  }, [dispatch, employeeEmpId]);

  const totalAvailable = useMemo(
    () =>
      (dashboard?.leaveBalances ?? []).reduce(
        (sum, item) => sum + Number(item.remainingDays || 0),
        0
      ),
    [dashboard?.leaveBalances]
  );

  const usedThisYear = useMemo(
    () =>
      (dashboard?.recentLeaves ?? [])
        .filter((item) => String(item.status).toLowerCase() === "approved")
        .reduce((sum, item) => sum + Number(item.totalDays || 0), 0),
    [dashboard?.recentLeaves]
  );

  const kpis = [
    { label: "Available Leaves", value: formatNumber(totalAvailable), meta: "days", cls: "available" },
    {
      label: "Pending Requests",
      value: formatNumber(dashboard?.pendingRequests ?? 0),
      meta: "requests",
      cls: "pending",
    },
    { label: "Used This Year", value: formatNumber(usedThisYear), meta: "days", cls: "used" },
  ];

  const actionCards = [
    {
      title: "My Leaves",
      text: "Review leave balances, request time off, and manage current leave requests.",
      button: "Open Leaves",
      icon: "leave",
      to: "/employee/leaves",
      className: "emp-card-green",
      buttonClass: "emp-btn-green",
    },
    {
      title: "My Calendar",
      text: "Track leave dates and upcoming task deadlines in one monthly calendar.",
      button: "Open Calendar",
      icon: "calendar",
      to: "/employee/calendar",
      className: "emp-card-blue",
      buttonClass: "emp-btn-blue",
    },
    {
      title: "My Shift",
      text: "Check the current status of your assigned shifts and backend availability.",
      button: "Open Shift",
      icon: "shift",
      to: "/employee/shifts",
      className: "emp-card-yellow",
      buttonClass: "emp-btn-yellow",
    },
    {
      title: "My Tasks",
      text: "Stay on top of the tasks your manager has assigned to you.",
      button: "Open Tasks",
      icon: "tasks",
      to: "/employee/tasks",
      className: "emp-card-blue",
      buttonClass: "emp-btn-blue",
    },
    {
      title: "My Files",
      text: "Upload your own documents and review files shared across the team.",
      button: "Open Files",
      icon: "files",
      to: "/employee/files",
      className: "emp-card-green",
      buttonClass: "emp-btn-green",
    },
  ];

  return (
    <div id="empDashboardSection">
      <div className="emp-dash-shell">
        <div className="emp-dash-head">
          <div>
            <h1 className="emp-dash-title">Leave Management</h1>
            <p className="emp-dash-subtitle">Manage your leave requests and balances</p>
          </div>
          <div className="emp-dash-meta">
            <div>{`Hello, ${profile?.firstName || profile?.fullName || "Employee"}`}</div>
            <div>
              {new Intl.DateTimeFormat("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "short",
                year: "numeric",
              }).format(new Date())}
            </div>
          </div>
        </div>

        {error ? <div className="admin-inline-error">{error}</div> : null}
        {isLoading ? <div className="state-row">Loading employee dashboard...</div> : null}

        {!isLoading ? (
          <>
            <div className="emp-stat-grid">
              {kpis.map((item) => (
                <div key={item.label} className={`emp-stat-card ${item.cls}`}>
                  <div className="emp-stat-label">{item.label}</div>
                  <div className="emp-stat-value">{item.value}</div>
                  <div className="emp-stat-meta">{item.meta}</div>
                </div>
              ))}
            </div>

            <div className="emp-action-grid">
              {actionCards.map((card) => (
                <div key={card.title} className={`emp-action-card ${card.className}`}>
                  <div className="emp-action-icon">
                    <AppIcon name={card.icon} size={20} />
                  </div>
                  <div>
                    <div className="emp-action-title">{card.title}</div>
                    <div className="emp-action-text">{card.text}</div>
                    <button
                      type="button"
                      className={`emp-action-btn ${card.buttonClass}`}
                      onClick={() => navigate(card.to)}
                    >
                      {card.button}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="emp-insights">
              <div className="emp-panel">
                <h2 className="emp-panel-title">Recent Leave Requests</h2>
                <p className="emp-panel-subtitle">Your latest leave requests and their status</p>
                <div className="emp-list">
                  {(dashboard?.recentLeaves ?? []).length ? (
                    dashboard.recentLeaves.map((leave) => (
                      <div key={leave.requestId} className="emp-list-item">
                        <div>
                          <strong>{leave.policyName || "Leave Request"}</strong>
                          <span>
                            {formatDate(leave.startDate)} to {formatDate(leave.endDate)} ({formatDays(leave.totalDays)})
                          </span>
                        </div>
                        <div className={`emp-chip ${String(leave.status).toLowerCase()}`}>
                          {leave.status}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="emp-empty">No leave requests found yet.</div>
                  )}
                </div>
              </div>

              <div className="emp-panel">
                <h2 className="emp-panel-title">Upcoming Tasks</h2>
                <p className="emp-panel-subtitle">Tasks due today and in the coming days</p>
                <div className="emp-list">
                  {(dashboard?.recentTasks ?? []).length ? (
                    dashboard.recentTasks.map((task) => (
                      <div key={task.taskId} className="emp-list-item">
                        <div>
                          <strong>{task.taskTitle}</strong>
                          <span>
                            Due on {formatDate(task.dueDate)} . {task.projectName || "General task"}
                          </span>
                        </div>
                        <div className={`emp-chip ${String(task.priorityLevel).toLowerCase()}`}>
                          {task.priorityLevel || "Normal"}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="emp-empty">No upcoming tasks right now.</div>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

export default EmployeeDashboardPage;
