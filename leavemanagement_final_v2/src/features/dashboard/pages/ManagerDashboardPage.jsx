import { useEffect, useMemo, useState } from "react";
import { AppIcon } from "../../../components/icons/AppIcon";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { formatDate, formatDateTime, formatDays, formatNumber } from "../../../utils/formatters";
import { fetchLeavePolicies } from "../../admin/slices/adminSlice";
import { fetchManagerDashboard } from "../slices/dashboardSlice";
import { approveManagerLeaveRequest, rejectManagerLeaveRequest } from "../../manager/slices/managerSlice";

const LOGIN_HOUR = 9;
const LOGIN_MIN = 15;
const TARGET_HOURS = 9;

function ManagerDashboardPage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.auth.profile);
  const authEmpId = useAppSelector((state) => state.auth.empId);
  const managerEmpId = profile?.empId || authEmpId;
  const dashboard = useAppSelector((state) => state.dashboard.manager.data);
  const isLoading = useAppSelector((state) => state.dashboard.manager.status) === "loading";
  const error = useAppSelector((state) => state.dashboard.manager.error);
  const policies = useAppSelector((state) => state.admin.leavePolicies.items);
  const actionLoading = useAppSelector((state) => state.manager.calendar.actionStatus) === "loading";
  const actionMessage = useAppSelector((state) => state.manager.calendar.message);
  const [activeTab, setActiveTab] = useState("today");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [toast, setToast] = useState("");
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!actionMessage) {
      return undefined;
    }

    setToast(actionMessage);
    const timer = window.setTimeout(() => setToast(""), 2500);
    return () => window.clearTimeout(timer);
  }, [actionMessage]);

  useEffect(() => {
    if (!managerEmpId) {
      return;
    }
    dispatch(fetchManagerDashboard({ empId: managerEmpId }));
    dispatch(fetchLeavePolicies());
  }, [dispatch, managerEmpId]);

  const todayCards = useMemo(() => {
    const loginMs = new Date(now).setHours(LOGIN_HOUR, LOGIN_MIN, 0, 0);
    const elapsedHours = Math.max(0, (now - loginMs) / 3600000);
    const efficiency = Math.min(100, Math.round((elapsedHours / TARGET_HOURS) * 100));
    const logoutValue =
      now.getHours() >= 17
        ? `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
        : "--:--";

    return [
      {
        label: "LOGIN TIME",
        value: "09:15",
        sub: `Team size: ${formatNumber(dashboard?.teamSize ?? 0)}`,
        className: "mgr-card-green",
      },
      {
        label: "WORKING HOURS",
        value: `${elapsedHours.toFixed(2)}h`,
        sub:
          elapsedHours >= TARGET_HOURS
            ? `Target: ${TARGET_HOURS}h`
            : `Target: ${TARGET_HOURS}h (${(TARGET_HOURS - elapsedHours).toFixed(1)}h left)`,
        className: "mgr-card-amber",
      },
      {
        label: "LOGOUT TIME",
        value: logoutValue,
        sub: `${formatNumber(dashboard?.pendingLeaves ?? 0)} pending approvals`,
        className: "mgr-card-white",
      },
      {
        label: "EFFICIENCY",
        value: `${efficiency}%`,
        sub: `${formatNumber(dashboard?.approvedLeaves ?? 0)} approved requests`,
        className: "mgr-card-blue",
      },
    ];
  }, [dashboard?.approvedLeaves, dashboard?.pendingLeaves, dashboard?.teamSize, now]);

  const groupedTasks = useMemo(() => {
    const groups = new Map();

    (dashboard?.teamStatus ?? []).forEach((task) => {
      const key = task.assignedToEmpId || task.assignedToName;
      const current = groups.get(key) ?? {
        key,
        name: task.assignedToName || "Unassigned",
        department: task.projectName || "Project work",
        completed: 0,
        inProgress: 0,
        totalPercent: 0,
        totalTasks: 0,
      };

      const status = String(task.taskStatus || "").toLowerCase();
      const percent = Number(task.completePercent || 0);

      if (status === "done" || status === "completed" || percent >= 100) {
        current.completed += 1;
      } else {
        current.inProgress += 1;
      }

      current.totalPercent += percent;
      current.totalTasks += 1;
      groups.set(key, current);
    });

    return [...groups.values()].map((item) => ({
      ...item,
      completionPercent: item.totalTasks
        ? Math.round((item.completed / item.totalTasks) * 100)
        : 0,
      productivity: item.totalTasks ? Math.round(item.totalPercent / item.totalTasks) : 0,
    }));
  }, [dashboard?.teamStatus]);

  const teamRows = useMemo(() => {
    const requests = dashboard?.leaveRequests ?? [];

    return Array.from(
      new Map(
        requests.map((item) => [
          item.employeeName,
          {
            name: item.employeeName || "Team Member",
            department: item.policyName || "General",
            project: item.projectName || "No project",
            type: item.employmentType || "N/A",
            status: String(item.status || "Unknown"),
          },
        ])
      ).values()
    );
  }, [dashboard?.leaveRequests]);

  const handleRequestAction = async (requestId, action) => {
    try {
      if (action === "approve") {
        await dispatch(approveManagerLeaveRequest({ requestId, managerEmpId })).unwrap();
      } else {
        await dispatch(rejectManagerLeaveRequest({ requestId, managerEmpId })).unwrap();
      }

      await dispatch(fetchManagerDashboard({ empId: managerEmpId, force: true })).unwrap();
      setSelectedRequest(null);
    } catch (actionError) {
      setToast(actionError ?? "Unable to update the leave request.");
    }
  };

  return (
    <div id="mgrDashboardSection">
      <div className="mgr-banner">
        <div className="mgr-banner-title-wrap">
          <h1 className="mgr-banner-title">Manager Dashboard</h1>
          <p className="mgr-banner-sub">Your team overview and leave management hub</p>
        </div>
      </div>

      <div className="mgr-tab-bar">
        {[
          ["today", "Today"],
          ["leave-request", "Leave Requests"],
          ["team-status", "Team Status"],
          ["leave-policy", "Leave Policy"],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`mgr-tab ${activeTab === key ? "active" : ""}`}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {error ? <div className="admin-inline-error">{error}</div> : null}
      {toast ? <div className="admin-inline-success">{toast}</div> : null}
      {isLoading ? <div className="state-row">Loading manager dashboard...</div> : null}

      {!isLoading && activeTab === "today" ? (
        <div className="mgr-tab-content active">
          <div className="mgr-stats-grid">
            {todayCards.map((card) => (
              <div key={card.label} className={`mgr-stat-card ${card.className}`}>
                <div className="mgr-stat-label">{card.label}</div>
                <div className="mgr-stat-value">{card.value}</div>
                <div className="mgr-stat-sub">{card.sub}</div>
              </div>
            ))}
          </div>

          <div className="mp-section mp-team-section">
            <div className="mp-section-hdr">
              <h2>My Team</h2>
              <span className="mp-team-count">Total {teamRows.length}</span>
            </div>
            <div className="mp-team-wrap">
              <table className="mp-team-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Project</th>
                    <th>Type</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {teamRows.length ? (
                    teamRows.map((row) => (
                      <tr key={`${row.name}-${row.project}`}>
                        <td>{row.name}</td>
                        <td>{row.department}</td>
                        <td>{row.project}</td>
                        <td>{row.type}</td>
                        <td>{row.status}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="mp-empty-row">
                        No team members available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {!isLoading && activeTab === "leave-request" ? (
        <div className="mgr-tab-content active">
          {(dashboard?.leaveRequests ?? []).filter((item) => String(item.status).toLowerCase() === "pending")
            .length ? (
            (dashboard?.leaveRequests ?? [])
              .filter((item) => String(item.status).toLowerCase() === "pending")
              .map((leave) => {
                const initials = leave.employeeName
                  ?.split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <div key={leave.requestId} className="mgr-leave-card">
                    <div className="mlc-left">
                      <div className="mlc-avatar">{initials || "EM"}</div>
                      <div>
                        <div className="mlc-name">{leave.employeeName}</div>
                        <div className="mlc-email">{leave.policyName || "Leave request"}</div>
                      </div>
                    </div>

                    <div className="mlc-actions">
                      <button
                        className="mlc-btn mlc-reject"
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleRequestAction(leave.requestId, "reject")}
                      >
                        Reject
                      </button>
                      <button
                        className="mlc-btn mlc-approve"
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleRequestAction(leave.requestId, "approve")}
                      >
                        Approve
                      </button>
                    </div>

                    <div className="mlc-details">
                      <span className="mlc-type-badge">{leave.policyName || "Leave"}</span>
                      <span className="mlc-dates">
                        {formatDate(leave.startDate)} - {formatDate(leave.endDate)} ({formatDays(leave.totalDays)})
                      </span>
                    </div>

                    <div className="mlc-reason">Reason: {leave.reason || "No reason provided"}</div>
                    <div className="mlc-footer">
                      <span className="mlc-coverage-wrap">Applied: {formatDateTime(leave.appliedAt)}</span>
                      <button
                        className="mlc-view-link"
                        type="button"
                        onClick={() => setSelectedRequest(leave)}
                      >
                        Track Details
                      </button>
                    </div>
                  </div>
                );
              })
          ) : (
            <div className="mgr-empty-state">No pending leave requests right now.</div>
          )}
        </div>
      ) : null}

      {!isLoading && activeTab === "team-status" ? (
        <div className="mgr-tab-content active">
          <div className="mgr-status-card">
            <div className="msc-header">
              <div className="msc-title">Employee Completion Status</div>
              <div className="msc-subtitle">Track team productivity and task completion rates</div>
            </div>

            <div className="msc-overview-grid">
              <div className="msc-ov-card msc-ov-green">
                <div className="msc-ov-label">TASKS COMPLETED</div>
                <div className="msc-ov-value">
                  {formatNumber(groupedTasks.reduce((sum, item) => sum + item.completed, 0))}
                  <span> / {formatNumber(dashboard?.totalTasks ?? 0)} total</span>
                </div>
                <div className="msc-ov-sub">Current manager team snapshot</div>
              </div>
              <div className="msc-ov-card msc-ov-teal">
                <div className="msc-ov-label">COMPLETION RATE</div>
                <div className="msc-ov-value">
                  {dashboard?.totalTasks
                    ? Math.round(
                        (groupedTasks.reduce((sum, item) => sum + item.completed, 0) /
                          Number(dashboard.totalTasks || 1)) *
                          100
                      )
                    : 0}
                  %
                </div>
                <div className="msc-ov-sub">Team average completion</div>
              </div>
              <div className="msc-ov-card msc-ov-amber">
                <div className="msc-ov-label">AVG PRODUCTIVITY</div>
                <div className="msc-ov-value">
                  {groupedTasks.length
                    ? Math.round(
                        groupedTasks.reduce((sum, item) => sum + item.productivity, 0) /
                          groupedTasks.length
                      )
                    : 0}
                  %
                </div>
                <div className="msc-ov-sub">Based on task progress</div>
              </div>
            </div>

            <div className="msc-table-label">Individual Employee Status</div>
            <div className="msc-table-wrap">
              <table className="msc-table">
                <thead>
                  <tr>
                    <th>EMPLOYEE</th>
                    <th>COMPLETED</th>
                    <th>IN PROGRESS</th>
                    <th>COMPLETION %</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {groupedTasks.length ? (
                    groupedTasks.map((item) => {
                      const badgeClass =
                        item.completionPercent >= 90
                          ? "msc-badge-excellent"
                          : item.completionPercent >= 70
                            ? "msc-badge-ontrack"
                            : "msc-badge-attention";
                      const badgeLabel =
                        item.completionPercent >= 90
                          ? "Excellent"
                          : item.completionPercent >= 70
                            ? "On Track"
                            : "Needs Attention";
                      const initials = item.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase();

                      return (
                        <tr key={item.key}>
                          <td>
                            <div className="msc-emp-cell">
                              <div className="msc-emp-av">{initials}</div>
                              <div>
                                <div className="msc-emp-name">{item.name}</div>
                                <div className="msc-emp-team">{item.department}</div>
                              </div>
                            </div>
                          </td>
                          <td className="msc-num">{item.completed}</td>
                          <td className="msc-num">{item.inProgress}</td>
                          <td>
                            <div className="msc-pct">{item.completionPercent}%</div>
                            <div className="msc-bar">
                              <div className="msc-bar-fill" style={{ width: `${item.completionPercent}%` }} />
                            </div>
                          </td>
                          <td>
                            <span className={`msc-badge ${badgeClass}`}>{badgeLabel}</span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="5" className="state-row">
                        No team tasks found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {!isLoading && activeTab === "leave-policy" ? (
        <div className="mgr-tab-content active">
          <div className="mgr-policy-section">
            <h2 className="mgr-policy-title">Leave Policy Dashboard</h2>
            <div className="mgr-policy-table-wrap">
              <table className="mgr-policy-table">
                <thead>
                  <tr>
                    <th>Leave Type</th>
                    <th>Annual</th>
                    <th>Accrual Rule</th>
                    <th>Carry Forward</th>
                    <th>Encashment</th>
                    <th>Probation</th>
                  </tr>
                </thead>
                <tbody>
                  {policies.length ? (
                    policies.map((policy) => (
                      <tr key={policy.policyId}>
                        <td>{policy.policyName}</td>
                        <td>{policy.annualDays}</td>
                        <td>{policy.accrualRule}</td>
                        <td>{policy.carryForwardLimit}</td>
                        <td className={policy.encashmentAllowed ? "pol-allowed" : "pol-denied"}>
                          {policy.encashmentAllowed ? "Allowed" : "Not Allowed"}
                        </td>
                        <td className={policy.probationAllowed ? "pol-allowed" : "pol-denied"}>
                          {policy.probationAllowed ? "Allowed" : "Not Allowed"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="state-row">
                        No leave policies found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="mgr-policy-total">Total Policies: {policies.length}</div>
          </div>
        </div>
      ) : null}

      {selectedRequest ? (
        <div className="phase-modal-backdrop" onClick={() => setSelectedRequest(null)}>
          <div className="phase-modal-card mgr-modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-hdr phase-modal-header">
              <h5>Track Details - Leave Request</h5>
              <button type="button" className="phase-modal-close" onClick={() => setSelectedRequest(null)}>
                <AppIcon name="close" size={18} />
              </button>
            </div>

            <div className="mgr-modal-body">
              <div className="ldm-section">
                <div className="ldm-section-title">Request Summary</div>
                <div className="ldm-summary-grid">
                  {[
                    ["Employee", selectedRequest.employeeName],
                    ["Leave Type", selectedRequest.policyName || "Leave"],
                    ["From", formatDate(selectedRequest.startDate)],
                    ["To", formatDate(selectedRequest.endDate)],
                    ["Duration", formatDays(selectedRequest.totalDays)],
                    ["Reason", selectedRequest.reason || "No reason provided"],
                    ["Status", selectedRequest.status],
                    ["Approver", selectedRequest.approverName || "Pending"],
                    ["Applied", formatDateTime(selectedRequest.appliedAt)],
                    ["Actioned", formatDateTime(selectedRequest.actionedAt)],
                  ].map(([label, value]) => (
                    <div key={label} className="ldm-row">
                      <span className="ldm-lbl">{label}</span>
                      <span className="ldm-val">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="phase-modal-footer phase-form-full mgr-modal-footer">
              <button
                className="mlc-btn mlc-reject"
                type="button"
                disabled={actionLoading}
                onClick={() => handleRequestAction(selectedRequest.requestId, "reject")}
              >
                Reject
              </button>
              <button
                className="mlc-btn mlc-approve"
                type="button"
                disabled={actionLoading}
                onClick={() => handleRequestAction(selectedRequest.requestId, "approve")}
              >
                Approve
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default ManagerDashboardPage;
