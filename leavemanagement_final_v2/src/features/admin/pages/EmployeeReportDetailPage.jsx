import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { formatNumber } from "../../../utils/formatters";
import { clearEmployeeAnalytics, fetchEmployeeAnalytics, fetchLeavePolicies } from "../slices/adminSlice";

function EmployeeReportDetailPage() {
  const dispatch = useAppDispatch();
  const { analytics, analyticsStatus, analyticsError } = useAppSelector((state) => state.admin.reports);
  const policies = useAppSelector((state) => state.admin.leavePolicies.items);
  const { empId } = useParams();

  useEffect(() => {
    dispatch(fetchEmployeeAnalytics(empId));

    return () => {
      dispatch(clearEmployeeAnalytics());
    };
  }, [dispatch, empId]);

  useEffect(() => {
    if (!policies.length) {
      dispatch(fetchLeavePolicies());
    }
  }, [dispatch, policies.length]);

  const isLoading = analyticsStatus === "loading";
  const error = analyticsError;

  const initials = useMemo(
    () =>
      (analytics?.employeeName || "Employee")
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    [analytics?.employeeName]
  );

  const maxTrend = useMemo(() => {
    if (!analytics?.leaveTrends?.length) {
      return 1;
    }

    return Math.max(...analytics.leaveTrends.map((item) => Number(item.value) || 0), 1);
  }, [analytics?.leaveTrends]);

  const normalizedBreakdown = useMemo(() => {
    const rawBreakdown = Array.isArray(analytics?.typeBreakdown) ? analytics.typeBreakdown : [];

    if (!policies.length) {
      return rawBreakdown
        .map((item) => ({
          type: item.type || item.policyName || "Leave",
          usedDays: Number(item.usedDays || 0),
          remainingDays: Number(item.remainingDays || 0),
        }))
        .sort((left, right) => right.usedDays - left.usedDays || left.type.localeCompare(right.type));
    }

    return policies
      .map((policy) => {
        const matchedItem =
          rawBreakdown.find((item) => {
            const itemPolicyId = Number(item.policyId ?? item.leavePolicyId);
            return Number.isFinite(itemPolicyId) && itemPolicyId === Number(policy.policyId);
          }) ||
          rawBreakdown.find((item) => {
            const itemType = String(item.type || item.policyName || "").trim().toLowerCase();
            return itemType && itemType === String(policy.policyName || "").trim().toLowerCase();
          });

        const usedDays = Number(matchedItem?.usedDays || 0);
        const remainingDays = Number(
          matchedItem?.remainingDays ?? Math.max(Number(policy.annualDays ?? 0) - usedDays, 0)
        );

        return {
          type: policy.policyName || matchedItem?.type || "Leave",
          usedDays,
          remainingDays,
        };
      })
      .sort((left, right) => right.usedDays - left.usedDays || left.type.localeCompare(right.type));
  }, [analytics?.typeBreakdown, policies]);

  const totalBreakdown = useMemo(
    () => normalizedBreakdown.reduce((sum, item) => sum + Number(item.usedDays || 0), 0),
    [normalizedBreakdown]
  );

  const breakdownColors = ["#163C48", "#2ec4b0", "#f59e0b", "#ef4444", "#2563eb", "#8b5cf6", "#14b8a6", "#f97316"];
  const donutBackground = useMemo(() => {
    if (!normalizedBreakdown.length || !totalBreakdown) {
      return "conic-gradient(#e2e8f0 0deg 360deg)";
    }

    let currentAngle = 0;
    const stops = normalizedBreakdown.map((item, index) => {
      const segment = (Number(item.usedDays || 0) / totalBreakdown) * 360;
      const start = currentAngle;
      currentAngle += segment;
      const end = index === normalizedBreakdown.length - 1 ? 360 : currentAngle;
      return `${breakdownColors[index % breakdownColors.length]} ${start}deg ${end}deg`;
    });

    return `conic-gradient(${stops.join(", ")})`;
  }, [normalizedBreakdown, totalBreakdown]);
  const topLeaveType = normalizedBreakdown[0];

  return (
    <div id="dashboardSection">
      <div id="reportDetailSection">
        <div className="rpt-page-header">
          <div className="rpt-back-row">
            <Link className="back-btn" to="/admin/reports">
              Back to Reports
            </Link>
            <div className="rpt-title-block">
              <h1 className="rpt-main-title">Employee Leave Analytics Report</h1>
              <p className="rpt-subtitle">Detailed leave analysis and statistics</p>
            </div>
          </div>
        </div>

        {error ? <div className="admin-inline-error">{error}</div> : null}
        {isLoading ? <div className="state-row">Loading analytics...</div> : null}

        {!isLoading && analytics ? (
          <>
            <div className="rpt-employee-card" id="empCard">
              <div className="rpt-emp-left">
                <div className="rpt-emp-avatar">{initials}</div>
                <div className="rpt-emp-info">
                  <div className="rpt-emp-name">{analytics.employeeName}</div>
                  <div className="rpt-emp-meta">
                    Employee #{analytics.employeeId} • {analytics.department || "Unknown department"} • Manager:{" "}
                    {analytics.managerName || "Unknown"}
                  </div>
                </div>
              </div>
              <div className="rpt-emp-period">Report Period: Current Analytics Snapshot</div>
            </div>

            <div className="rpt-kpi-row" id="kpiRow">
              <div className="rpt-kpi-card">
                <div className="rpt-kpi-top">
                  <div className="rpt-kpi-icon" style={{ background: "#f59e0b22", color: "#f59e0b" }}>
                    TL
                  </div>
                  <div>
                    <div className="rpt-kpi-label">Total Leaves Taken</div>
                    <div className="rpt-kpi-sub">Analytics response</div>
                  </div>
                </div>
                <div className="rpt-kpi-value">{formatNumber(analytics.totalUsed)}</div>
                <div className="rpt-kpi-unit">days</div>
              </div>

              <div className="rpt-kpi-card">
                <div className="rpt-kpi-top">
                  <div className="rpt-kpi-icon" style={{ background: "#f59e0b22", color: "#f59e0b" }}>
                    %
                  </div>
                  <div>
                    <div className="rpt-kpi-label">Leave Percentage</div>
                    <div className="rpt-kpi-sub">Of allocated balance</div>
                  </div>
                </div>
                <div className="rpt-kpi-value rpt-kpi-percent">
                  {formatNumber(analytics.utilizationPercentage)}%
                </div>
                <div className="rpt-kpi-unit">utilized</div>
              </div>

              <div className="rpt-kpi-card">
                <div className="rpt-kpi-top">
                  <div className="rpt-kpi-icon" style={{ background: "#22c55e22", color: "#22c55e" }}>
                    AB
                  </div>
                  <div>
                    <div className="rpt-kpi-label">Available Balance</div>
                    <div className="rpt-kpi-sub">Remaining days</div>
                  </div>
                </div>
                <div className="rpt-kpi-value">{formatNumber(analytics.totalRemaining)}</div>
                <div className="rpt-kpi-unit">days</div>
              </div>

              <div className="rpt-kpi-card">
                <div className="rpt-kpi-top">
                  <div className="rpt-kpi-icon" style={{ background: "#ec489922", color: "#ec4899" }}>
                    PK
                  </div>
                  <div>
                    <div className="rpt-kpi-label">Top Leave Type</div>
                    <div className="rpt-kpi-sub">Most used category</div>
                  </div>
                </div>
                <div className="rpt-kpi-value rpt-kpi-peak">
                  {topLeaveType?.type || "N/A"}
                </div>
                <div className="rpt-kpi-unit">
                  {topLeaveType ? `${formatNumber(topLeaveType.usedDays)} days` : ""}
                </div>
              </div>
            </div>

            <div className="rpt-section-card">
              <h3 className="rpt-section-title">Leave Type Breakdown</h3>
              <div className="table-card">
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Leave Type</th>
                        <th>Used Days</th>
                        <th>Remaining Days</th>
                        <th>Visual</th>
                      </tr>
                    </thead>
                    <tbody>
                      {normalizedBreakdown.length ? (
                        normalizedBreakdown.map((item, index) => {
                          const used = Number(item.usedDays || 0);
                          const remaining = Number(item.remainingDays || 0);
                          const total = Math.max(used + remaining, 1);
                          const width = Math.round((used / total) * 100);

                          return (
                            <tr key={item.type}>
                              <td>
                                <strong>{item.type}</strong>
                              </td>
                              <td>{formatNumber(used)}</td>
                              <td>{formatNumber(remaining)}</td>
                              <td>
                                <div className="rpt-week-visual-row">
                                  <div className="rpt-week-bar-wrap">
                                    <div
                                      className="rpt-week-bar"
                                      style={{
                                        width: `${width}%`,
                                        background: breakdownColors[index % breakdownColors.length],
                                      }}
                                    />
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="4" className="state-row">
                            No leave type breakdown returned.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="rpt-charts-row">
              <div className="rpt-chart-card">
                <h3 className="rpt-section-title">Monthly Leave Trend</h3>
                <div className="rpt-bar-chart">
                  <div className="rpt-bars-container">
                    {analytics.leaveTrends?.length ? (
                      analytics.leaveTrends.map((point, index) => {
                        const value = Number(point.value || 0);
                        const height = Math.max(Math.round((value / maxTrend) * 100), value ? 8 : 4);

                        return (
                          <div key={point.label} className="rpt-bar-col">
                            <div className="rpt-bar-value">{formatNumber(value)}</div>
                            <div
                              className="rpt-bar"
                              style={{
                                height: `${height}%`,
                                background: index === analytics.leaveTrends.length - 1 ? "#ef4444" : "#163C48",
                              }}
                            />
                            <div className={`rpt-bar-month ${index === analytics.leaveTrends.length - 1 ? "rpt-bar-month-current" : ""}`}>
                              {point.label}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="state-row">No trend data available.</div>
                    )}
                  </div>
                </div>
                <div className="rpt-bar-x-label">Days on Leave</div>
              </div>

              <div className="rpt-chart-card">
                <h3 className="rpt-section-title">Leave Type Breakdown Summary</h3>
                <div className="rpt-donut-row">
                  <div className="rpt-donut-wrap">
                    <div className="rpt-donut-chart" style={{ background: donutBackground }} />
                    <div className="rpt-donut-center">
                      {formatNumber(totalBreakdown)}
                      <br />
                      <small>Total</small>
                    </div>
                  </div>
                  <div className="rpt-donut-legend">
                    {normalizedBreakdown.length ? (
                      normalizedBreakdown.map((item, index) => {
                        const pct = totalBreakdown ? Math.round((Number(item.usedDays || 0) / totalBreakdown) * 100) : 0;
                        return (
                          <div key={item.type} className="rpt-legend-row">
                            <span
                              className="rpt-legend-dot"
                              style={{ background: breakdownColors[index % breakdownColors.length] }}
                            />
                            <span className="rpt-legend-type">{item.type}</span>
                            <span
                              className="rpt-legend-val"
                              style={{ color: breakdownColors[index % breakdownColors.length] }}
                            >
                              {formatNumber(item.usedDays)} days ({pct}%)
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <div className="state-row">No breakdown data available.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

export default EmployeeReportDetailPage;
