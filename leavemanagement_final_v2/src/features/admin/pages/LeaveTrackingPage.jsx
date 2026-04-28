import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { formatDate, formatNumber } from "../../../utils/formatters";
import {
  clearLeaveTrackingDetails,
  fetchLeavePolicies,
  fetchEmployeeLeaveDetails,
  fetchLeaveTrackingEmployees,
} from "../slices/adminSlice";

const STATUS_MAP = {
  APPROVED: "status-approved",
  REJECTED: "status-rejected",
  PENDING: "status-pending",
  CANCELLED: "status-cancelled",
  SUBMITTED: "status-pending",
  APPLIED: "status-approved",
};

function LeaveTrackingPage() {
  const dispatch = useAppDispatch();
  const {
    pageData,
    status,
    error: listError,
    selectedEmployee: selectedEmp,
    balances,
    history,
    detailStatus,
    detailError,
  } = useAppSelector((state) => state.admin.leaveTracking);
  const policies = useAppSelector((state) => state.admin.leavePolicies.items);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchLeaveTrackingEmployees({ page, limit: 7, search }));
  }, [dispatch, page, search]);

  useEffect(() => {
    if (!policies.length) {
      dispatch(fetchLeavePolicies());
    }
  }, [dispatch, policies.length]);

  const employees = pageData?.items || [];
  const isLoading = status === "loading";
  const detailLoading = detailStatus === "loading";
  const mergedBalances = policies.length
    ? policies.map((policy) => {
        const matchedBalance = balances.find((balance) => {
          const balancePolicyId = Number(balance.policyId ?? balance.leavePolicyId);
          return Number.isFinite(balancePolicyId) && balancePolicyId === Number(policy.policyId);
        });
        const annual = Number(
          matchedBalance?.creditedDays ??
            matchedBalance?.openingBalance ??
            policy.annualDays ??
            0
        );
        const remaining = Number(matchedBalance?.remainingDays ?? annual);
        const used = Number(matchedBalance?.usedDays ?? Math.max(0, annual - remaining));

        return {
          balanceId: matchedBalance?.balanceId ?? `policy-${policy.policyId}`,
          policyId: policy.policyId,
          policyName: matchedBalance?.policyName || policy.policyName || "Leave",
          annual,
          remaining,
          used,
        };
      })
    : balances.map((balance, index) => {
        const annual = Number(balance.creditedDays ?? balance.openingBalance ?? 0);
        const remaining = Number(balance.remainingDays ?? 0);
        const used = Number(balance.usedDays ?? Math.max(0, annual - remaining));

        return {
          balanceId: balance.balanceId ?? `balance-${index}`,
          policyId: balance.policyId ?? balance.leavePolicyId ?? index,
          policyName: balance.policyName || "Leave",
          annual,
          remaining,
          used,
        };
      });

  const openDetails = async (employee) => {
    dispatch(fetchEmployeeLeaveDetails(employee));
  };

  const closeDetails = () => {
    dispatch(clearLeaveTrackingDetails());
  };

  if (!selectedEmp) {
    return (
      <div id="trackingSection">
        <div className="top-bar">
          <h1 className="page-title">Leave Tracking</h1>
          <div className="search-box">
            <svg className="s-icon" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.5" y1="16.5" x2="22" y2="22" />
            </svg>
            <input
              type="text"
              placeholder="Search employee name, project…"
              autoComplete="off"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
            <button
              className={`s-clear ${search ? "show" : ""}`}
              type="button"
              title="Clear"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
            >
              ×
            </button>
          </div>
        </div>

        <div className={`result-info ${search ? "show" : ""}`}>
          Found <b>{pageData?.totalItems || employees.length}</b> result
          {(pageData?.totalItems || employees.length) !== 1 ? "s" : ""} for <b>"{search}"</b>
        </div>

        {listError ? <div className="admin-inline-error" style={{ marginBottom: 16 }}>{listError}</div> : null}

        <div className="table-card">
          <div className="table-scroll">
            <table id="leaveTable">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Project Name</th>
                  <th>Employee Type</th>
                  <th>Join Date</th>
                  <th>View Details</th>
                </tr>
              </thead>
              <tbody id="trackTableBody">
                {isLoading ? (
                  <tr className="state-row">
                    <td colSpan="5">Loading…</td>
                  </tr>
                ) : employees.length === 0 ? (
                  <tr className="state-row">
                    <td colSpan="5">
                      No employees found{search ? ` for "${search}".` : "."}
                    </td>
                  </tr>
                ) : (
                  employees.map((employee) => (
                    <tr key={employee.empId}>
                      <td>{employee.fullName}</td>
                      <td>{employee.projectName || "No project"}</td>
                      <td>{employee.employmentType || "Unknown"}</td>
                      <td style={{ fontFamily: '"Space Mono", monospace', fontSize: 12 }}>
                        {formatDate(employee.joinDate)}
                      </td>
                      <td>
                        <button className="btn-view-report" type="button" onClick={() => openDetails(employee)}>
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="pagination-wrap">
          <div className="pagination-info">
            Page <b>{pageData?.page || 1}</b> of <b>{pageData?.totalPages || 1}</b>
          </div>
          <div className="pagination-controls">
            <button
              className={`pg-btn ${!pageData?.hasPrevious ? "pg-disabled" : ""}`}
              type="button"
              disabled={!pageData?.hasPrevious}
              onClick={() => setPage((current) => current - 1)}
            >
              ← Prev
            </button>
            <button
              className={`pg-btn ${!pageData?.hasNext ? "pg-disabled" : ""}`}
              type="button"
              disabled={!pageData?.hasNext}
              onClick={() => setPage((current) => current + 1)}
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="detailsSection">
      <div className="lt-detail-head">
        <button className="back-btn" type="button" onClick={closeDetails}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back
        </button>
        <h2 className="employee-name">{selectedEmp.fullName}</h2>
      </div>

      {detailError ? <div className="admin-inline-error" style={{ marginBottom: 16 }}>{detailError}</div> : null}

      {detailLoading ? (
        <div className="table-card">
          <div className="state-row" style={{ padding: 24 }}>Loading…</div>
        </div>
      ) : (
        <>
          <div className="phase-balance-grid lt-balance-cards">
            {mergedBalances.length ? (
              mergedBalances.map((balance) => {
                const annual = balance.annual;
                const remaining = balance.remaining;
                const percent = annual > 0 ? Math.round((remaining / annual) * 100) : 0;

                return (
                  <div key={balance.balanceId} className="balance-card">
                    <div className="balance-label">{balance.policyName}</div>
                    <div className="balance-value">{formatNumber(remaining)}</div>
                    <div className="balance-sub">of {formatNumber(annual)} days</div>
                    <div className="balance-bar-wrap">
                      <div className="balance-bar" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="table-card">
                <div className="state-row" style={{ padding: 24 }}>No leave balances found.</div>
              </div>
            )}
          </div>

          <div className="table-card lt-detail-table">
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Leave Type</th>
                    <th>Annual</th>
                    <th>Used</th>
                    <th>Remaining</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody id="balanceTableBody">
                  {mergedBalances.length ? (
                    mergedBalances.map((balance) => {
                      const annual = balance.annual;
                      const remaining = balance.remaining;
                      const used = balance.used;

                      return (
                        <tr key={balance.balanceId}>
                          <td>{balance.policyName}</td>
                          <td style={{ fontFamily: '"Space Mono", monospace' }}>{formatNumber(annual)}</td>
                          <td style={{ fontFamily: '"Space Mono", monospace' }}>{formatNumber(used)}</td>
                          <td style={{ fontFamily: '"Space Mono", monospace' }}>{formatNumber(remaining)}</td>
                          <td>—</td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr className="state-row">
                      <td colSpan="5">No leave balances found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <h5 className="lt-history-title">Leave History</h5>
          <div className="table-card">
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Leave Type</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Days</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody id="historyTableBody">
                  {history.length ? (
                    history.map((item, index) => (
                      <tr key={item.requestId || index}>
                        <td>{item.policyName || "Leave"}</td>
                        <td style={{ fontFamily: '"Space Mono", monospace', fontSize: 12 }}>{formatDate(item.startDate)}</td>
                        <td style={{ fontFamily: '"Space Mono", monospace', fontSize: 12 }}>{formatDate(item.endDate)}</td>
                        <td style={{ fontFamily: '"Space Mono", monospace' }}>{formatNumber(item.totalDays)}</td>
                        <td>
                          <span className={`lt-status-badge ${STATUS_MAP[String(item.status || "").toUpperCase()] || ""}`}>
                            {item.status || "—"}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr className="state-row">
                      <td colSpan="5">No leave history found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default LeaveTrackingPage;
