import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { formatDate, formatNumber } from "../../../utils/formatters";
import { fetchEmployeeMetrics, fetchReportEmployees } from "../slices/adminSlice";

function ReportsPage() {
  const dispatch = useAppDispatch();
  const { pageData, status, error, metricsByEmployee } = useAppSelector((state) => state.admin.reports);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [projectFilter, setProjectFilter] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(
      fetchReportEmployees({
        page,
        limit: 7,
        search,
        type: typeFilter,
      })
    );
  }, [dispatch, page, search, typeFilter]);

  const employees = pageData?.items ?? [];
  const isLoading = status === "loading";
  const projectOptions = useMemo(
    () => [...new Set(employees.map((employee) => employee.projectName).filter(Boolean))].sort(),
    [employees]
  );

  useEffect(() => {
    if (!employees.length) {
      return;
    }

    dispatch(fetchEmployeeMetrics(employees));
  }, [dispatch, employees]);

  const visibleEmployees = useMemo(() => {
    if (!projectFilter) {
      return employees;
    }

    return employees.filter((employee) => employee.projectName === projectFilter);
  }, [employees, projectFilter]);

  const exportCsv = () => {
    const rows = [
      ["Employee Code", "Name", "Email", "Role", "Department", "Project", "Join Date", "Status"],
      ...employees.map((employee) => [
        employee.employeeCode ?? "",
        employee.fullName ?? "",
        employee.email ?? "",
        employee.roleName ?? "",
        employee.department ?? "",
        employee.projectName ?? "",
        employee.joinDate ?? "",
        employee.isActive === false ? "Inactive" : "Active",
      ]),
    ];

    const csv = rows
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "admin-employee-report.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="dashboardSection">
      <div className="top-bar">
        <div>
          <h1 className="page-title">Report Tracking</h1>
          <p className="page-subtitle">
            View and filter employee leave reports. Click <strong>View Report</strong> for detailed analytics.
          </p>
        </div>
        <button className="btn-primary-action" type="button" onClick={exportCsv}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Export CSV
        </button>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <svg className="s-icon" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" />
            <line x1="16.5" y1="16.5" x2="22" y2="22" />
          </svg>
          <input
            id="reportSearchInput"
            placeholder="Search name, project..."
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
          />
          <button
            className={`s-clear ${search ? "show" : ""}`}
            id="reportSClear"
            type="button"
            onClick={() => {
              setPage(1);
              setSearch("");
            }}
            title="Clear"
          >
            X
          </button>
        </div>
        <select
          className="filter-select"
          value={typeFilter}
          onChange={(event) => {
            setPage(1);
            setTypeFilter(event.target.value);
          }}
        >
          <option value="">All types</option>
          <option value="Permanent">Permanent</option>
          <option value="Contract">Contract</option>
          <option value="Probation">Probation</option>
        </select>
        <select
          className="filter-select"
          value={projectFilter}
          onChange={(event) => {
            setProjectFilter(event.target.value);
          }}
        >
          <option value="">All Projects</option>
          {projectOptions.map((project) => (
            <option key={project} value={project}>
              {project}
            </option>
          ))}
        </select>
        <button
          className="btn-reset"
          type="button"
          onClick={() => {
            setPage(1);
            setSearch("");
            setTypeFilter("");
            setProjectFilter("");
          }}
        >
          Reset
        </button>
      </div>

      <div className={`result-info ${search || typeFilter || projectFilter ? "show" : ""}`} id="reportResultInfo">
        Found <b>{visibleEmployees.length}</b> result
        {visibleEmployees.length !== 1 ? "s" : ""} matching your filter
      </div>

      {error ? <div className="admin-inline-error">{error}</div> : null}

      <div className="table-card">
        <div className="table-scroll">
          <table id="reportTable">
            <thead>
              <tr>
                <th>Name</th>
                <th>Project Name</th>
                <th>Employee Type</th>
                <th>Join Date</th>
                <th>Leave Used</th>
                <th>Leave Balance</th>
                <th>Report</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr className="state-row">
                  <td colSpan="7">Loading report data...</td>
                </tr>
              ) : visibleEmployees.length ? (
                visibleEmployees.map((employee) => (
                  <tr key={employee.empId}>
                    <td>
                      <strong>{employee.fullName}</strong>
                      <div className="admin-table-sub">{employee.email}</div>
                    </td>
                    <td>{employee.projectName || "No project"}</td>
                    <td>
                      <span
                        className={`type-badge ${
                          employee.employmentType === "Contract" ? "badge-cont" : "badge-perm"
                        }`}
                      >
                        {employee.employmentType || "Unknown"}
                      </span>
                    </td>
                    <td style={{ fontFamily: '"Space Mono", monospace', fontSize: "12px" }}>
                      {formatDate(employee.joinDate)}
                    </td>
                    <td className="leave-used-cell">
                      {formatNumber(metricsByEmployee[employee.empId]?.used ?? 0)} days
                    </td>
                    <td>
                      <span className="admin-report-balance">
                        {formatNumber(metricsByEmployee[employee.empId]?.remaining ?? 0)} days
                      </span>
                    </td>
                    <td>
                      <Link className="btn-view-report" to={`/admin/reports/${employee.empId}`}>
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="16" y1="13" x2="8" y2="13" />
                          <line x1="16" y1="17" x2="8" y2="17" />
                          <polyline points="10 9 9 9 8 9" />
                        </svg>
                        View Report
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="state-row">
                    No employees match the current report filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="pagination-wrap">
        <div className="pagination-info">
          Page <b>{pageData?.page ?? 1}</b> of <b>{pageData?.totalPages ?? 1}</b>
        </div>
        <div className="pagination-controls">
          <button
            className={`pg-btn ${!pageData?.hasPrevious ? "pg-disabled" : ""}`}
            type="button"
            disabled={!pageData?.hasPrevious}
            onClick={() => setPage((current) => current - 1)}
          >
            Prev
          </button>
          <button
            className={`pg-btn ${!pageData?.hasNext ? "pg-disabled" : ""}`}
            type="button"
            disabled={!pageData?.hasNext}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReportsPage;
