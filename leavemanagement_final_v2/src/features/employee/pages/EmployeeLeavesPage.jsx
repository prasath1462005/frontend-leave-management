import { useEffect, useMemo, useState } from "react";
import { useAppSelector } from "../../../hooks/redux";
import { employeeService } from "../services/employeeService";
import { formatDate, formatDateTime, formatDays, formatNumber } from "../../../utils/formatters";

const initialForm = {
  policyId: "",
  startDate: "",
  endDate: "",
  reason: "",
};

function EmployeeLeavesPage() {
  const profile = useAppSelector((state) => state.auth.profile);
  const authEmpId = useAppSelector((state) => state.auth.empId);
  const employeeEmpId = profile?.empId || authEmpId;
  const [balances, setBalances] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [requests, setRequests] = useState([]);
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadData = async () => {
    if (!employeeEmpId) {
      return;
    }

    setLoading(true);
    try {
      const [balanceData, policyData, requestData, historyData] = await Promise.all([
        employeeService.getLeaveBalances(employeeEmpId),
        employeeService.getLeavePolicies(),
        employeeService.getLeaveRequests(employeeEmpId),
        employeeService.getLeaveHistory(employeeEmpId),
      ]);

      setBalances(balanceData ?? []);
      setPolicies(policyData ?? []);
      setRequests(requestData ?? []);
      setHistory(historyData ?? []);
    } catch (error) {
      setFeedback({ type: "error", text: error?.message || "Unable to load your leave details." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [employeeEmpId]);

  const balanceSummary = useMemo(
    () => {
      if (policies.length) {
        return policies.map((policy) => {
          const matchedBalance = balances.find((balance) => {
            const balancePolicyId = Number(balance.policyId ?? balance.leavePolicyId);
            return Number.isFinite(balancePolicyId) && balancePolicyId === Number(policy.policyId);
          });
          const annualDays = Number(policy.annualDays ?? 0);
          const openingBalance = Number(matchedBalance?.openingBalance ?? 0);
          const creditedDays = Number(matchedBalance?.creditedDays ?? annualDays);
          const total = openingBalance + creditedDays;
          const remaining = Number(matchedBalance?.remainingDays ?? total);
          const used = Number(matchedBalance?.usedDays ?? Math.max(0, total - remaining));
          const percent = total > 0 ? Math.max(0, Math.min(100, Math.round((remaining / total) * 100))) : 0;

          return {
            ...matchedBalance,
            policyId: policy.policyId,
            policyName: matchedBalance?.policyName || policy.policyName || "Leave",
            total,
            remaining,
            used,
            percent,
          };
        });
      }

      return balances.map((balance) => {
        const total = Number(balance.openingBalance || 0) + Number(balance.creditedDays || 0);
        const remaining = Number(balance.remainingDays || 0);
        const used = Number(balance.usedDays || 0);
        const percent = total > 0 ? Math.max(0, Math.min(100, Math.round((remaining / total) * 100))) : 0;

        return {
          ...balance,
          total,
          remaining,
          used,
          percent,
        };
      });
    },
    [balances, policies]
  );

  const pendingCount = useMemo(
    () => requests.filter((item) => String(item.status).toLowerCase() === "pending").length,
    [requests]
  );

  const handleCreateLeave = async (event) => {
    event.preventDefault();

    if (!form.policyId || !form.startDate || !form.endDate || !form.reason.trim()) {
      setFeedback({ type: "error", text: "Fill all leave request fields before submitting." });
      return;
    }

    setSubmitting(true);
    try {
      await employeeService.createLeaveRequest({
        employeeId: employeeEmpId,
        policyId: Number(form.policyId),
        startDate: form.startDate,
        endDate: form.endDate,
        reason: form.reason.trim(),
      });

      setForm(initialForm);
      setShowForm(false);
      setFeedback({ type: "success", text: "Leave request submitted successfully." });
      await loadData();
    } catch (error) {
      setFeedback({ type: "error", text: error?.message || "Unable to submit the leave request." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelLeave = async (requestId) => {
    setSubmitting(true);
    try {
      await employeeService.cancelLeaveRequest(requestId, employeeEmpId, "Cancelled by employee");
      setFeedback({ type: "success", text: "Leave request cancelled successfully." });
      await loadData();
    } catch (error) {
      setFeedback({ type: "error", text: error?.message || "Unable to cancel the leave request." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="empLeavesSection">
      <div className="mgr-page-banner">
        <h1 className="mgr-banner-title">My Leaves</h1>
        <p className="mgr-banner-sub">Review balances, request leave, and track approvals</p>
      </div>

      {feedback ? <div className={`profile-inline-alert ${feedback.type}`}>{feedback.text}</div> : null}
      {loading ? <div className="state-row">Loading leave information...</div> : null}

      {!loading ? (
        <>
          <div className="elp-balance-grid">
            {balanceSummary.length ? (
              balanceSummary.map((balance) => (
                <article key={balance.balanceId || balance.policyId} className="elp-balance-card">
                  <div className="elp-balance-type">{balance.policyName}</div>
                  <div className="elp-balance-value">{formatNumber(balance.remaining)}</div>
                  <div className="elp-balance-sub">
                    {formatNumber(balance.used)} used of {formatNumber(balance.total)}
                  </div>
                  <div className="elp-balance-bar">
                    <div className="elp-balance-fill" style={{ width: `${balance.percent}%` }} />
                  </div>
                </article>
              ))
            ) : (
              <div className="emp-empty">No leave balances available.</div>
            )}
          </div>

          <div className="elp-summary-row">
            <div className="elp-summary-pill">Total Policies: {balanceSummary.length}</div>
            <div className="elp-summary-pill">Pending Requests: {pendingCount}</div>
            <button type="button" className="elp-apply-btn" onClick={() => setShowForm((current) => !current)}>
              {showForm ? "Hide Leave Form" : "Apply Leave"}
            </button>
          </div>

          {showForm ? (
            <form className="elp-form-card" onSubmit={handleCreateLeave}>
              <div className="elp-form-grid">
                <label>
                  <span className="label-with-mark">Leave Type <span className="required-mark">*</span></span>
                  <select
                    value={form.policyId}
                    onChange={(event) => setForm((current) => ({ ...current, policyId: event.target.value }))}
                  >
                    <option value="">Select leave type</option>
                    {balanceSummary.map((balance) => (
                      <option key={balance.policyId} value={balance.policyId}>
                        {balance.policyName}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span className="label-with-mark">From <span className="required-mark">*</span></span>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value }))}
                  />
                </label>
                <label>
                  <span className="label-with-mark">To <span className="required-mark">*</span></span>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(event) => setForm((current) => ({ ...current, endDate: event.target.value }))}
                  />
                </label>
                <label className="elp-form-wide">
                  <span className="label-with-mark">Reason <span className="required-mark">*</span></span>
                  <textarea
                    rows="3"
                    value={form.reason}
                    onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))}
                    placeholder="Briefly describe the reason for your leave"
                  />
                </label>
              </div>
              <button type="submit" className="elp-submit-btn" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Leave Request"}
              </button>
            </form>
          ) : null}

          <div className="elp-table-card">
            <div className="elp-card-head">
              <div>
                <h2>Leave Requests</h2>
                <p>Your current and past leave requests</p>
              </div>
            </div>
            <div className="elp-table-wrap">
              <table className="elp-table">
                <thead>
                  <tr>
                    <th>Leave Type</th>
                    <th>Dates</th>
                    <th>Duration</th>
                    <th>Status</th>
                    <th>Applied</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.length ? (
                    requests.map((request) => {
                      const status = String(request.status || "").toLowerCase();

                      return (
                        <tr key={request.requestId}>
                          <td>{request.policyName || "Leave"}</td>
                          <td>
                            {formatDate(request.startDate)} - {formatDate(request.endDate)}
                          </td>
                          <td>{formatDays(request.totalDays)}</td>
                          <td>
                            <span className={`emp-chip ${status}`}>{request.status}</span>
                          </td>
                          <td>{formatDateTime(request.appliedAt)}</td>
                          <td>
                            {status === "pending" ? (
                              <button
                                type="button"
                                className="elp-cancel-btn"
                                disabled={submitting}
                                onClick={() => handleCancelLeave(request.requestId)}
                              >
                                Cancel
                              </button>
                            ) : (
                              <span className="elp-muted">No action</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="state-row">
                        No leave requests found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="elp-table-card">
            <div className="elp-card-head">
              <div>
                <h2>Leave History</h2>
                <p>Action log for your leave requests</p>
              </div>
            </div>
            <div className="elp-table-wrap">
              <table className="elp-table">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>By</th>
                    <th>Remarks</th>
                    <th>When</th>
                  </tr>
                </thead>
                <tbody>
                  {history.length ? (
                    history.map((item) => (
                      <tr key={item.historyId}>
                        <td>{item.actionType || "Update"}</td>
                        <td>{item.actionByName || "System"}</td>
                        <td>{item.remarks || "No remarks"}</td>
                        <td>{formatDateTime(item.actionAt)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="state-row">
                        No leave history available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

export default EmployeeLeavesPage;
