import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { formatDate, formatDays } from "../../../utils/formatters";
import { fetchAdminDashboard } from "../slices/dashboardSlice";
import { AppIcon } from "../../../components/icons/AppIcon";

function AdminDashboardPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const admin = useAppSelector((state) => state.dashboard.admin.data);
  const status = useAppSelector((state) => state.dashboard.admin.status);
  const error = useAppSelector((state) => state.dashboard.admin.error);
  const profile = useAppSelector((state) => state.auth.profile);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchAdminDashboard());
    }
  }, [dispatch, status]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const greeting = useMemo(() => {
    const hour = now.getHours();
    const period = hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";
    return `Good ${period}, ${profile?.firstName || profile?.fullName || "Admin"}`;
  }, [now, profile]);

  const timeValue = useMemo(
    () =>
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(now),
    [now]
  );

  const dateValue = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(now),
    [now]
  );

  const onLeaveToday = admin?.onLeaveToday ?? [];
  const recentJoiners = admin?.recentJoiners ?? [];
  const headcount = admin?.headcount ?? 0;
  const activeEmployees = admin?.activeEmployees ?? 0;
  const leavePolicies = admin?.leavePolicies ?? 0;
  const approvedLeaves = admin?.approvedLeaves ?? 0;
  const inactiveEmployees = Math.max(headcount - activeEmployees, 0);

  const kpis = [
    {
      label: "Total Employees",
      value: headcount,
      icon: "team",
      delta: `${activeEmployees} active, ${inactiveEmployees} inactive`,
      dir: "neutral",
      cls: "k-teal",
    },
    {
      label: "On Leave Today",
      value: onLeaveToday.length,
      icon: "leave",
      delta: `${approvedLeaves} approved requests`,
      dir: onLeaveToday.length > 0 ? "down" : "neutral",
      cls: "k-amber",
    },
    {
      label: "Total Policies",
      value: leavePolicies,
      icon: "policy",
      delta: "Active policies",
      dir: "neutral",
      cls: "k-rose",
    },
  ];

  const initials = (value) =>
    (value || "")
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div id="dashboardSection">
      <div className="hero-band">
        <div className="hero-greeting">
          <h1 id="greetingText">{greeting}</h1>
          <p>Here&apos;s your organization overview for today.</p>
        </div>
        <div className="hero-time-badge">
          <div className="time-val" id="liveClock">
            {timeValue}
          </div>
          <div className="time-date" id="liveDate">
            {dateValue}
          </div>
        </div>
      </div>

      <div className="kpi-grid" id="kpiGrid">
        {kpis.map((item) => (
          <div key={item.label} className={`kpi-card ${item.cls}`}>
            <div className="kpi-icon">
              <AppIcon name={item.icon} size={22} />
            </div>
            <div className="kpi-label">{item.label}</div>
            <div className="kpi-value">{item.value}</div>
            <div className={`kpi-delta ${item.dir === "down" ? "delta-down" : "delta-neutral"}`}>
              {item.dir === "down" ? "v" : ">"} {item.delta}
            </div>
          </div>
        ))}
      </div>

      <div className="section-label">Quick Actions</div>
      <div className="quick-actions-grid">
        <button className="qa-btn" type="button" onClick={() => navigate("/admin/employees")}>
          <div className="qa-icon">
            <AppIcon name="add-user" size={22} />
          </div>
          <div className="qa-label">Add Employee</div>
        </button>
        <button className="qa-btn" type="button" onClick={() => navigate("/admin/reports")}>
          <div className="qa-icon">
            <AppIcon name="reports" size={22} />
          </div>
          <div className="qa-label">View Reports</div>
        </button>
        <button className="qa-btn" type="button" onClick={() => navigate("/admin/leave-policies")}>
          <div className="qa-icon">
            <AppIcon name="policy" size={22} />
          </div>
          <div className="qa-label">Add Policy</div>
        </button>
        <button className="qa-btn" type="button" onClick={() => navigate("/admin/leave-tracking")}>
          <div className="qa-icon">
            <AppIcon name="tracking" size={22} />
          </div>
          <div className="qa-label">Track Leaves</div>
        </button>
      </div>

      <div className="section-label" id="leaveTodaySection">
        On Leave Today
      </div>
      <div className="dash-panel dashboard-panel-spacing">
        <div id="onLeaveTodayPanel">
          {error ? <div className="state-row">{error}</div> : null}
          {status === "loading" && !admin ? <div className="state-row">Loading dashboard data...</div> : null}
          {admin && !onLeaveToday.length ? (
            <div className="state-row">No employees are on leave today.</div>
          ) : null}
          {onLeaveToday.map((leave) => (
            <div key={leave.requestId} className="leave-today-row">
              <div className="leave-today-avatar">{initials(leave.employeeName)}</div>
              <div className="leave-today-main">
                <div className="leave-today-name">{leave.employeeName}</div>
                <div className="leave-today-sub">
                  {leave.policyName || "Leave request"} | {formatDate(leave.startDate)} to{" "}
                  {formatDate(leave.endDate)}
                </div>
              </div>
              <span className="leave-today-type">{leave.status || "Approved"}</span>
              <span className="leave-today-days">{formatDays(leave.totalDays)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="section-label" id="recentEmployeesSection">
        Recent Employees
        <button className="section-link" type="button" onClick={() => navigate("/admin/employees")}>
          View all
        </button>
      </div>
      <div className="dash-panel">
        <div id="recentEmps">
          {admin && !recentJoiners.length ? (
            <div className="state-row">No recent employees found.</div>
          ) : null}
          {recentJoiners.map((employee) => (
            <div key={employee.empId} className="emp-mini-row">
              <div className="emp-mini-avatar">{initials(employee.fullName)}</div>
              <div className="emp-mini-info">
                <div className="emp-mini-name">{employee.fullName}</div>
                <div className="emp-mini-sub">
                  {employee.department || "No department"} | {employee.projectName || "No project"}
                </div>
              </div>
              <div className="emp-mini-meta">
                <span className="emp-mini-joined">{formatDate(employee.joinDate)}</span>
                <span className="emp-mini-badge type-badge badge-perm">
                  {employee.roleName || "Employee"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboardPage;
