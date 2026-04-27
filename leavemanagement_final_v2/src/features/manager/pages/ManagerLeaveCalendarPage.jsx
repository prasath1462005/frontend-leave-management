import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { formatDate, formatDateTime, formatDays } from "../../../utils/formatters";
import {
  approveManagerLeaveRequest,
  clearManagerEmployeeLeaveDetails,
  fetchManagerCalendar,
  fetchManagerEmployeeLeaveDetails,
  rejectManagerLeaveRequest,
} from "../slices/managerSlice";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STATUS_COLORS = {
  APPROVED: { bg: "#d1fae5", border: "#6ee7b7", text: "#065f46", dot: "#10b981" },
  PENDING: { bg: "#fef3c7", border: "#fcd34d", text: "#92400e", dot: "#f59e0b" },
  REJECTED: { bg: "#fee2e2", border: "#fca5a5", text: "#991b1b", dot: "#ef4444" },
};

function toDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function sameDay(a, b) {
  return a?.slice(0, 10) === b?.slice(0, 10);
}

function getInitials(name) {
  return (
    (name || "")
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "EM"
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || "").toUpperCase();
  const style =
    STATUS_COLORS[normalized] ?? {
      bg: "#f1f5f9",
      border: "#e2e8f0",
      text: "#64748b",
      dot: "#94a3b8",
    };

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        background: style.bg,
        border: `1.5px solid ${style.border}`,
        color: style.text,
        borderRadius: 20,
        padding: "3px 10px",
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: 0.3,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: style.dot,
          display: "inline-block",
          flexShrink: 0,
        }}
      />
      {normalized.charAt(0) + normalized.slice(1).toLowerCase()}
    </span>
  );
}

function DateLeavesModal({ date, leaves, onClose, onSelectEmployee }) {
  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);

  return (
    <div className="cal-modal-backdrop" onClick={onClose}>
      <div className="cal-modal-box" onClick={(event) => event.stopPropagation()}>
        <div className="cal-modal-hdr">
          <div>
            <div className="cal-modal-title">{formattedDate}</div>
            <div className="cal-modal-sub">
              {leaves.length} leave request{leaves.length !== 1 ? "s" : ""} on this day
            </div>
          </div>
          <button className="cal-modal-close" onClick={onClose} type="button">
            X
          </button>
        </div>
        <div className="cal-modal-body">
          {leaves.map((item, index) => {
            const normalized = String(item.status || "").toUpperCase();
            const style = STATUS_COLORS[normalized] || STATUS_COLORS.PENDING;

            return (
              <button
                key={item.requestId || index}
                type="button"
                className="cal-emp-row"
                onClick={() => onSelectEmployee(item)}
                style={{ borderLeft: `4px solid ${style.dot}` }}
              >
                <div className="cal-emp-av" style={{ background: style.bg, color: style.text }}>
                  {getInitials(item.employeeName)}
                </div>
                <div className="cal-emp-info">
                  <div className="cal-emp-name">{item.employeeName}</div>
                  <div className="cal-emp-meta">
                    {item.policyName || "Leave"} . {formatDate(item.startDate)} - {formatDate(item.endDate)}
                  </div>
                </div>
                <div
                  style={{
                    marginLeft: "auto",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: 4,
                    flexShrink: 0,
                  }}
                >
                  <StatusBadge status={item.status} />
                  <span style={{ fontSize: 11, color: "#64748b" }}>{formatDays(item.totalDays)}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function EmployeeDetailModal({ leave, managerEmpId, onClose, onAction }) {
  const dispatch = useAppDispatch();
  const history = useAppSelector((state) => state.manager.calendar.history);
  const balances = useAppSelector((state) => state.manager.calendar.balances);
  const detailStatus = useAppSelector((state) => state.manager.calendar.detailStatus);
  const detailError = useAppSelector((state) => state.manager.calendar.detailError);
  const actionLoading = useAppSelector((state) => state.manager.calendar.actionStatus) === "loading";
  const [activeTab, setActiveTab] = useState("overview");
  const [actionMsg, setActionMsg] = useState("");
  const empId = leave.employeeId ?? leave.empId;

  useEffect(() => {
    if (!empId) {
      return;
    }

    dispatch(fetchManagerEmployeeLeaveDetails(empId));

    return () => {
      dispatch(clearManagerEmployeeLeaveDetails());
    };
  }, [dispatch, empId]);

  const handleAction = async (action) => {
    try {
      await onAction(leave.requestId, action);
      setActionMsg(`Request ${action}d successfully.`);
    } catch {
      setActionMsg("Could not complete action.");
    }
  };

  const loadingDetails = detailStatus === "loading";

  return (
    <div className="cal-modal-backdrop" onClick={onClose}>
      <div className="cal-modal-box cal-modal-box--wide" onClick={(event) => event.stopPropagation()}>
        <div
          className="cal-modal-hdr"
          style={{ background: "linear-gradient(135deg,#163c48,#1e5c54)", borderRadius: "16px 16px 0 0" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
                fontWeight: 800,
                color: "#fff",
                flexShrink: 0,
              }}
            >
              {getInitials(leave.employeeName)}
            </div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#fff" }}>{leave.employeeName}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)" }}>
                {leave.policyName || "Leave Request"} . ID #{leave.requestId}
              </div>
            </div>
          </div>
          <button
            className="cal-modal-close"
            onClick={onClose}
            type="button"
            style={{ color: "#fff", background: "rgba(255,255,255,0.15)" }}
          >
            X
          </button>
        </div>

        <div className="cal-detail-tabs">
          {[
            ["overview", "Overview"],
            ["history", "Leave History"],
            ["balance", "Leave Balance"],
          ].map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              className={`cal-detail-tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="cal-modal-body">
          {detailError ? (
            <div
              style={{
                marginBottom: 14,
                padding: "10px 12px",
                borderRadius: 8,
                background: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#b91c1c",
                fontSize: 13,
              }}
            >
              {detailError}
            </div>
          ) : null}

          {activeTab === "overview" ? (
            <div>
              <div className="cal-detail-grid">
                {[
                  ["Employee", leave.employeeName],
                  ["Leave Type", leave.policyName || "-"],
                  ["From", formatDate(leave.startDate)],
                  ["To", formatDate(leave.endDate)],
                  ["Duration", formatDays(leave.totalDays)],
                  ["Applied On", formatDateTime(leave.appliedAt)],
                  ["Approver", leave.approverName || "Pending"],
                  ["Actioned At", leave.actionedAt ? formatDateTime(leave.actionedAt) : "-"],
                ].map(([label, value]) => (
                  <div key={label} className="cal-detail-row">
                    <span className="cal-detail-lbl">{label}</span>
                    <span className="cal-detail-val">{value}</span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 16 }}>
                <div className="cal-detail-lbl" style={{ marginBottom: 6 }}>
                  Reason
                </div>
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: 8,
                    padding: "12px 14px",
                    fontSize: 13,
                    color: "#374151",
                    lineHeight: 1.6,
                  }}
                >
                  {leave.reason || "No reason provided."}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 16,
                  paddingTop: 16,
                  borderTop: "1px solid #e2e8f0",
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 600, color: "#64748b" }}>Status:</span>
                <StatusBadge status={leave.status} />
              </div>

              {String(leave.status).toUpperCase() === "PENDING" ? (
                <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                  <button
                    type="button"
                    className="cal-action-btn cal-reject-btn"
                    disabled={actionLoading}
                    onClick={() => handleAction("reject")}
                  >
                    {actionLoading ? "..." : "Reject"}
                  </button>
                  <button
                    type="button"
                    className="cal-action-btn cal-approve-btn"
                    disabled={actionLoading}
                    onClick={() => handleAction("approve")}
                  >
                    {actionLoading ? "..." : "Approve"}
                  </button>
                </div>
              ) : null}

              {actionMsg ? (
                <div
                  style={{
                    marginTop: 10,
                    padding: "8px 12px",
                    borderRadius: 8,
                    background: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                    color: "#166534",
                    fontSize: 13,
                  }}
                >
                  {actionMsg}
                </div>
              ) : null}
            </div>
          ) : null}

          {activeTab === "history" ? (
            loadingDetails ? (
              <div className="cal-loading">Loading leave history...</div>
            ) : history.length === 0 ? (
              <div className="cal-empty-msg">No leave history found.</div>
            ) : (
              <div className="cal-detail-section">
                <div className="cal-section-title">Leave History - {leave.employeeName}</div>
                <div className="cal-history-table-wrap">
                  <table className="cal-history-table">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>From</th>
                        <th>To</th>
                        <th>Days</th>
                        <th>Status</th>
                        <th>Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((item, index) => (
                        <tr key={item.requestId || index}>
                          <td>{item.policyName || "Leave"}</td>
                          <td>{formatDate(item.startDate)}</td>
                          <td>{formatDate(item.endDate)}</td>
                          <td>{formatDays(item.totalDays)}</td>
                          <td>
                            <StatusBadge status={item.status} />
                          </td>
                          <td>{formatDateTime(item.appliedAt || item.actionedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          ) : null}

          {activeTab === "balance" ? (
            loadingDetails ? (
              <div className="cal-loading">Loading leave balances...</div>
            ) : balances.length === 0 ? (
              <div className="cal-empty-msg">No balance data found.</div>
            ) : (
              <div className="cal-detail-section">
                <div className="cal-section-title">Leave Balance - {leave.employeeName}</div>
                <div className="cal-balance-grid">
                  {balances.map((balance, index) => {
                    const total = Number(balance.creditedDays ?? balance.openingBalance ?? 0);
                    const remaining = Math.max(0, Number(balance.remainingDays ?? 0));
                    const used = Number(balance.usedDays ?? Math.max(0, total - remaining));
                    const percent = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;
                    const barColor = percent > 80 ? "#ef4444" : percent > 50 ? "#f59e0b" : "#10b981";

                    return (
                      <div key={balance.balanceId || index} className="cal-balance-card">
                        <div style={{ fontWeight: 700, fontSize: 14, color: "#163c48", marginBottom: 8 }}>
                          {balance.policyName || "Leave"}
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                          <span style={{ fontSize: 12, color: "#64748b" }}>Used / Total</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: "#163c48" }}>
                            {used} / {total} days
                          </span>
                        </div>
                        <div
                          style={{
                            height: 8,
                            background: "#e2e8f0",
                            borderRadius: 4,
                            overflow: "hidden",
                            marginBottom: 8,
                          }}
                        >
                          <div
                            style={{
                              height: "100%",
                              width: `${percent}%`,
                              background: barColor,
                              borderRadius: 4,
                              transition: "width 0.5s ease",
                            }}
                          />
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span style={{ fontSize: 12, color: "#64748b" }}>Remaining</span>
                          <span style={{ fontSize: 13, fontWeight: 800, color: barColor }}>
                            {remaining} days
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ManagerLeaveCalendarPage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.auth.profile);
  const authEmpId = useAppSelector((state) => state.auth.empId);
  const managerEmpId = profile?.empId || authEmpId;
  const dashboard = useAppSelector((state) => state.manager.calendar.dashboard);
  const leaveRequests = useAppSelector((state) => state.manager.calendar.leaveRequests);
  const loading = useAppSelector((state) => state.manager.calendar.status) === "loading";
  const message = useAppSelector((state) => state.manager.calendar.message);
  const error = useAppSelector((state) => state.manager.calendar.error);
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [dateModal, setDateModal] = useState(null);
  const [empModal, setEmpModal] = useState(null);

  useEffect(() => {
    if (managerEmpId) {
      dispatch(fetchManagerCalendar({ managerEmpId, force: true }));
    }
  }, [dispatch, managerEmpId]);

  const filteredLeaves = useMemo(() => {
    if (filterStatus === "ALL") {
      return leaveRequests;
    }

    return leaveRequests.filter((item) => String(item.status).toUpperCase() === filterStatus);
  }, [filterStatus, leaveRequests]);

  const calendarDays = useMemo(() => {
    const start = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const end = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
    const gridStart = new Date(start);
    gridStart.setDate(start.getDate() - start.getDay());
    const gridEnd = new Date(end);
    gridEnd.setDate(end.getDate() + (6 - end.getDay()));
    const days = [];
    const current = new Date(gridStart);

    while (current <= gridEnd) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return days;
  }, [currentMonth]);

  const leavesByDate = useMemo(() => {
    const result = new Map();

    filteredLeaves.forEach((leave) => {
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      const current = new Date(start);

      while (current <= end) {
        const key = toDateKey(current);
        const items = result.get(key) ?? [];
        items.push(leave);
        result.set(key, items);
        current.setDate(current.getDate() + 1);
      }
    });

    return result;
  }, [filteredLeaves]);

  const summary = useMemo(() => {
    const todayKey = toDateKey(new Date());
    const todayLeaves = leavesByDate.get(todayKey) ?? [];
    const approved = todayLeaves.filter((item) => String(item.status).toUpperCase() === "APPROVED");
    const pending = leaveRequests.filter((item) => String(item.status).toUpperCase() === "PENDING");
    const teamSize = Number(dashboard?.teamSize ?? 0);

    return {
      pending: pending.length,
      onLeave: approved.length,
      working: Math.max(teamSize - approved.length, 0),
      total: leaveRequests.length,
    };
  }, [dashboard?.teamSize, leaveRequests, leavesByDate]);

  const handleAction = useCallback(
    async (requestId, action) => {
      if (action === "approve") {
        await dispatch(approveManagerLeaveRequest({ requestId, managerEmpId })).unwrap();
      } else {
        await dispatch(rejectManagerLeaveRequest({ requestId, managerEmpId })).unwrap();
      }

      await dispatch(fetchManagerCalendar({ managerEmpId, force: true })).unwrap();
      setEmpModal(null);
    },
    [dispatch, managerEmpId]
  );

  const handleDayClick = (day) => {
    const key = toDateKey(day);
    const items = leavesByDate.get(key) ?? [];

    if (items.length) {
      setDateModal({ date: day, leaves: items });
    }
  };

  return (
    <div id="mgrCalendarSection">
      <div
        style={{
          background: "linear-gradient(135deg,#163c48 0%,#1e5c54 60%,#2ec4b0 100%)",
          borderRadius: 16,
          padding: "28px 32px",
          marginBottom: 24,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          boxShadow: "0 8px 32px rgba(22,60,72,0.18)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -40,
            top: -40,
            width: 200,
            height: 200,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.05)",
            pointerEvents: "none",
          }}
        />
        <div>
          <h1 style={{ color: "#fff", fontSize: "clamp(1.3rem,3vw,1.8rem)", fontWeight: 800, margin: 0 }}>
            Team Leave Calendar
          </h1>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, margin: "4px 0 0" }}>
            Click a date to see requests, then open an employee for balance and history.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              style={{
                padding: "7px 16px",
                borderRadius: 20,
                border: "1.5px solid",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s",
                background: filterStatus === status ? "#fff" : "rgba(255,255,255,0.12)",
                color: filterStatus === status ? "#163c48" : "#fff",
                borderColor: filterStatus === status ? "#fff" : "rgba(255,255,255,0.25)",
              }}
            >
              {status === "ALL" ? "All" : status.charAt(0) + status.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {message ? <div className="admin-inline-success" style={{ marginBottom: 16 }}>{message}</div> : null}
      {error ? <div className="admin-inline-error" style={{ marginBottom: 16 }}>{error}</div> : null}
      {loading ? <div className="state-row">Loading leave calendar...</div> : null}

      {!loading ? (
        <>
          <div className="summary-cards" style={{ gridTemplateColumns: "repeat(4, minmax(0,1fr))" }}>
            {[
              { label: "Pending Requests", value: summary.pending, sub: "awaiting review", cls: "card-pending" },
              { label: "On Leave Today", value: summary.onLeave, sub: "approved absences", cls: "card-onleave" },
              { label: "Working Today", value: summary.working, sub: "team members present", cls: "card-working" },
              { label: "Total Requests", value: summary.total, sub: "this period", cls: "card-total" },
            ].map((card) => (
              <div key={card.label} className={`summary-card ${card.cls}`}>
                <div className="card-number">{card.value}</div>
                <div className="card-label">{card.label}</div>
                <div className="card-sublabel">{card.sub}</div>
              </div>
            ))}
          </div>

          <div className="calendar-controls">
            <div className="calendar-nav">
              <button
                className="nav-btn"
                type="button"
                onClick={() =>
                  setCurrentMonth((value) => new Date(value.getFullYear(), value.getMonth() - 1, 1))
                }
              >
                {"<"}
              </button>
              <h2 className="calendar-month">
                {new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(currentMonth)}
              </h2>
              <button
                className="nav-btn"
                type="button"
                onClick={() =>
                  setCurrentMonth((value) => new Date(value.getFullYear(), value.getMonth() + 1, 1))
                }
              >
                {">"}
              </button>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {Object.entries(STATUS_COLORS).map(([key, color]) => (
                  <span
                    key={key}
                    style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#64748b" }}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: color.dot,
                        display: "inline-block",
                      }}
                    />
                    {key.charAt(0) + key.slice(1).toLowerCase()}
                  </span>
                ))}
              </div>
              <button className="today-btn" type="button" onClick={() => setCurrentMonth(new Date())}>
                Today
              </button>
            </div>
          </div>

          <div className="calendar-container">
            <div className="calendar-weekdays">
              {DAY_NAMES.map((day) => (
                <div key={day} className="weekday">
                  {day}
                </div>
              ))}
            </div>
            <div className="calendar-grid">
              {calendarDays.map((day) => {
                const key = toDateKey(day);
                const items = leavesByDate.get(key) ?? [];
                const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
                const isToday = sameDay(key, toDateKey(new Date()));
                const hasItems = items.length > 0;
                const statusCounts = { APPROVED: 0, PENDING: 0, REJECTED: 0 };

                items.forEach((item) => {
                  const status = String(item.status).toUpperCase();
                  if (statusCounts[status] !== undefined) {
                    statusCounts[status] += 1;
                  }
                });

                return (
                  <button
                    key={key}
                    type="button"
                    className={[
                      "calendar-day",
                      !isCurrentMonth ? "other-month" : "",
                      isToday ? "today" : "",
                      hasItems ? "has-leaves" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => handleDayClick(day)}
                  >
                    <div className="calendar-date">{day.getDate()}</div>
                    {hasItems ? (
                      <div style={{ marginTop: 4 }}>
                        <div className="cal-count-bubble">
                          {items.length} {items.length === 1 ? "person" : "people"}
                        </div>
                        <div style={{ display: "flex", gap: 3, flexWrap: "wrap", marginTop: 4 }}>
                          {statusCounts.APPROVED ? (
                            <span
                              className="cal-dot-chip"
                              style={{
                                background: STATUS_COLORS.APPROVED.bg,
                                color: STATUS_COLORS.APPROVED.text,
                                border: `1px solid ${STATUS_COLORS.APPROVED.border}`,
                              }}
                            >
                              A{statusCounts.APPROVED}
                            </span>
                          ) : null}
                          {statusCounts.PENDING ? (
                            <span
                              className="cal-dot-chip"
                              style={{
                                background: STATUS_COLORS.PENDING.bg,
                                color: STATUS_COLORS.PENDING.text,
                                border: `1px solid ${STATUS_COLORS.PENDING.border}`,
                              }}
                            >
                              P{statusCounts.PENDING}
                            </span>
                          ) : null}
                          {statusCounts.REJECTED ? (
                            <span
                              className="cal-dot-chip"
                              style={{
                                background: STATUS_COLORS.REJECTED.bg,
                                color: STATUS_COLORS.REJECTED.text,
                                border: `1px solid ${STATUS_COLORS.REJECTED.border}`,
                              }}
                            >
                              R{statusCounts.REJECTED}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : null}

      {dateModal ? (
        <DateLeavesModal
          date={dateModal.date}
          leaves={dateModal.leaves}
          onClose={() => setDateModal(null)}
          onSelectEmployee={(item) => {
            setDateModal(null);
            setEmpModal(item);
          }}
        />
      ) : null}

      {empModal ? (
        <EmployeeDetailModal
          leave={empModal}
          managerEmpId={managerEmpId}
          onClose={() => setEmpModal(null)}
          onAction={handleAction}
        />
      ) : null}
    </div>
  );
}

export default ManagerLeaveCalendarPage;
