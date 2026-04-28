import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import PasswordField from "../../../components/common/PasswordField";
import { formatDate, formatNumber } from "../../../utils/formatters";
import {
  clearAdminFeedback,
  createEmployee,
  deleteEmployee,
  fetchEmployeeManagement,
  fetchEmployeeOptions,
  updateEmployee,
} from "../slices/adminSlice";

const emptyForm = {
  employeeCode: "",
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  department: "",
  employmentType: "Permanent",
  managerEmpId: "",
  projectId: "",
  joinDate: "",
  roleId: "",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const getTodayIsoDate = () => new Date().toISOString().split("T")[0];

const normalizeRoleName = (roleName = "") =>
  roleName
    .trim()
    .replace(/^ROLE_/i, "")
    .toUpperCase();

const validateEmployeeForm = (form, editingEmployee) => {
  const errors = {};
  const today = getTodayIsoDate();

  if (!form.employeeCode.trim()) {
    errors.employeeCode = "Employee code is required.";
  } else if (form.employeeCode.trim().length < 3) {
    errors.employeeCode = "Employee code must be at least 3 characters.";
  }

  if (!form.firstName.trim()) {
    errors.firstName = "First name is required.";
  } else if (form.firstName.trim().length < 2) {
    errors.firstName = "First name must be at least 2 characters.";
  }

  if (!form.lastName.trim()) {
    errors.lastName = "Last name is required.";
  } else if (form.lastName.trim().length < 2) {
    errors.lastName = "Last name must be at least 2 characters.";
  }

  if (!form.email.trim()) {
    errors.email = "Email is required.";
  } else if (!emailPattern.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!editingEmployee && !form.password.trim()) {
    errors.password = "Password is required for a new employee.";
  } else if (form.password.trim() && form.password.trim().length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  if (!form.department.trim()) {
    errors.department = "Department is required.";
  }

  if (!form.joinDate) {
    errors.joinDate = "Join date is required.";
  } else if (form.joinDate > today) {
    errors.joinDate = "Join date cannot be in the future.";
  }

  if (!form.roleId) {
    errors.roleId = "Role is required.";
  }

  return errors;
};

function EmployeeManagementPage() {
  const dispatch = useAppDispatch();
  const { pageData, options: employeeOptionsData, status, error, feedback, submitStatus, submitError, deleteStatus } =
    useAppSelector((state) => state.admin.employeeManagement);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [showEditor, setShowEditor] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [employeeToDelete, setEmployeeToDelete] = useState(null);

  useEffect(() => {
    dispatch(
      fetchEmployeeManagement({
        page,
        limit: 7,
        search,
        type: typeFilter,
      })
    );
  }, [dispatch, page, search, typeFilter]);

  
  useEffect(() => {
    dispatch(fetchEmployeeOptions());
  }, [dispatch]);

  useEffect(() => {
    if (submitError) {
      setFormError(submitError);
    }
  }, [submitError]);

  const isLoading = status === "loading";
  const isSubmitting = submitStatus === "loading";
  const isDeleting = deleteStatus === "loading";

  const employees = pageData?.items ?? [];
  const optionEmployees = employeeOptionsData.length ? employeeOptionsData : employees;
  const activeOptionEmployees = optionEmployees.filter((employee) => employee.isActive !== false);

  const stats = useMemo(() => {
    const total = pageData?.totalItems ?? 0;
    const perm = employees.filter((employee) => employee.employmentType === "Permanent").length;
    const cont = employees.filter((employee) => employee.employmentType === "Contract").length;
    const projects = new Set(employees.map((employee) => employee.projectName).filter(Boolean)).size;

    return [
      { icon: "EMP", value: formatNumber(total), label: "Total Employees" },
      { icon: "PER", value: formatNumber(perm), label: "Permanent" },
      { icon: "CON", value: formatNumber(cont), label: "Contract" },
      { icon: "PRJ", value: formatNumber(projects), label: "Projects" },
    ];
  }, [employees, pageData?.totalItems]);

  const managerOptions = useMemo(
    () => {
      const eligibleEmployees = activeOptionEmployees.filter((employee) => employee.empId !== editingEmployee?.empId);

      const managers = eligibleEmployees.filter((employee) => normalizeRoleName(employee.roleName) === "MANAGER");
      const source = managers.length ? managers : eligibleEmployees;

      return source
        .map((employee) => ({
          value: employee.empId,
          label: employee.fullName || [employee.firstName, employee.lastName].filter(Boolean).join(" ").trim() || `Employee ${employee.empId}`,
        }))
        .sort((left, right) => left.label.localeCompare(right.label));
    },
    [activeOptionEmployees, editingEmployee?.empId]
  );

  const projectOptions = useMemo(() => {
    const seen = new Map();
    optionEmployees.forEach((employee) => {
      if (employee.projectId && employee.projectName && !seen.has(employee.projectId)) {
        seen.set(employee.projectId, employee.projectName);
      }
    });
    return [...seen.entries()].map(([value, label]) => ({ value, label }));
  }, [optionEmployees]);

  const roleOptions = useMemo(() => {
    const seen = new Map();
    optionEmployees.forEach((employee) => {
      if (employee.roleId && employee.roleName && !seen.has(employee.roleId)) {
        seen.set(employee.roleId, employee.roleName);
      }
    });
    return [...seen.entries()].map(([value, label]) => ({ value, label }));
  }, [optionEmployees]);

  const openCreate = () => {
    setEditingEmployee(null);
    setForm(emptyForm);
    setFormError("");
    setFieldErrors({});
    dispatch(clearAdminFeedback("employeeManagement"));
    setShowEditor(true);
  };

  const openEdit = (employee) => {
    setEditingEmployee(employee);
    setForm({
      employeeCode: employee.employeeCode ?? "",
      firstName: employee.firstName ?? "",
      lastName: employee.lastName ?? "",
      email: employee.email ?? "",
      password: "",
      department: employee.department ?? "",
      employmentType: employee.employmentType ?? "Permanent",
      managerEmpId: employee.managerEmpId ?? "",
      projectId: employee.projectId ?? "",
      joinDate: employee.joinDate ?? "",
      roleId: employee.roleId ?? "",
    });
    setFormError("");
    setFieldErrors({});
    dispatch(clearAdminFeedback("employeeManagement"));
    setShowEditor(true);
  };

  const closeEditor = () => {
    setShowEditor(false);
    setEditingEmployee(null);
    setForm(emptyForm);
    setFormError("");
    setFieldErrors({});
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => {
      const nextForm = { ...current, [name]: value };
      const nextErrors = validateEmployeeForm(nextForm, editingEmployee);

      setFieldErrors((prev) => ({
        ...prev,
        [name]: nextErrors[name] ?? "",
      }));

      return nextForm;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextFieldErrors = validateEmployeeForm(form, editingEmployee);

    if (Object.keys(nextFieldErrors).length) {
      setFieldErrors(nextFieldErrors);
      setFormError("Please fix the highlighted fields.");
      return;
    }

    setFormError("");
    setFieldErrors({});

    const payload = {
      employeeCode: form.employeeCode.trim(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim() || null,
      email: form.email.trim(),
      password: editingEmployee ? form.password.trim() || editingEmployee.employeeCode : form.password.trim(),
      department: form.department.trim(),
      employmentType: form.employmentType,
      joinDate: form.joinDate,
      roleId: Number(form.roleId),
      managerEmpId: form.managerEmpId ? Number(form.managerEmpId) : null,
      projectId: form.projectId ? Number(form.projectId) : null,
      salary: editingEmployee?.salary ?? 0,
      phone: editingEmployee?.phone ?? null,
      street: editingEmployee?.street ?? null,
      city: editingEmployee?.city ?? null,
      state: editingEmployee?.state ?? null,
      isActive: editingEmployee?.isActive ?? true,
    };

    try {
      if (editingEmployee) {
        await dispatch(updateEmployee({ empId: editingEmployee.empId, payload })).unwrap();
      } else {
        await dispatch(createEmployee(payload)).unwrap();
      }

      closeEditor();
      const nextPage = editingEmployee ? page : 1;
      if (!editingEmployee) {
        setPage(1);
      }
      await dispatch(
        fetchEmployeeManagement({
          page: nextPage,
          limit: 7,
          search,
          type: typeFilter,
        })
      ).unwrap();
      await dispatch(fetchEmployeeOptions()).unwrap();
    } catch (submitError) {
      setFormError(submitError ?? "Unable to save employee.");
    }
  };

  const handleDelete = async () => {
    if (!employeeToDelete) {
      return;
    }

    try {
      await dispatch(deleteEmployee(employeeToDelete.empId)).unwrap();
      await dispatch(
        fetchEmployeeManagement({
          page,
          limit: 7,
          search,
          type: typeFilter,
        })
      ).unwrap();
      await dispatch(fetchEmployeeOptions()).unwrap();
      setEmployeeToDelete(null);
    } catch (deleteError) {
      setFormError(deleteError ?? "Unable to delete employee.");
    }
  };

  return (
    <div id="employeesSection">
      <div className="top-bar">
        <div>
          <h1 className="page-title">Employee Management</h1>
          <p className="page-subtitle">Manage employees, assign managers, and maintain records</p>
        </div>
        <button className="btn-primary-action" type="button" onClick={openCreate}>
          Add New Employee
        </button>
      </div>

      <div className="emp-stats-row" id="empStatsRow">
        {stats.map((item) => (
          <div key={item.label} className="stat-card-sm">
            <span className="sc-icon">{item.icon}</span>
            <div>
              <div className="sc-val">{item.value}</div>
              <div className="sc-lbl">{item.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <svg className="s-icon" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" />
            <line x1="16.5" y1="16.5" x2="22" y2="22" />
          </svg>
          <input
            id="empSearchInput"
            placeholder="Search by name, email, project..."
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
          />
          <button className={`s-clear ${search ? "show" : ""}`} type="button" onClick={() => setSearch("")}>
            X
          </button>
        </div>
        <select className="filter-select" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
          <option value="">All Types</option>
          <option value="Permanent">Permanent</option>
          <option value="Contract">Contract</option>
          <option value="Probation">Probation</option>
        </select>
        <button
          className="btn-reset"
          type="button"
          onClick={() => {
            setSearch("");
            setTypeFilter("");
          }}
        >
          Reset
        </button>
      </div>

      <div className={`result-info ${search || typeFilter ? "show" : ""}`} id="empResultInfo">
        Found <b>{pageData?.totalItems ?? employees.length}</b> result
        {(pageData?.totalItems ?? employees.length) !== 1 ? "s" : ""} matching your filter
      </div>

      {feedback ? <div className="result-info show">{feedback}</div> : null}
      {error ? <div className="admin-inline-error">{error}</div> : null}

      <div className="table-card">
        <div className="table-scroll">
          <table id="empTable">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Employee Type</th>
                <th>Manager</th>
                <th>Project</th>
                <th>Join Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="empTableBody">
              {isLoading ? (
                <tr className="state-row">
                  <td colSpan="7">Loading...</td>
                </tr>
              ) : employees.length ? (
                employees.map((employee) => (
                  <tr key={employee.empId}>
                    <td data-label="Name">
                      <strong>{employee.fullName}</strong>
                    </td>
                    <td data-label="Email" style={{ fontSize: "12px", color: "var(--muted)" }}>
                      {employee.email}
                    </td>
                    <td data-label="Employee Type">
                      <span className={`type-badge ${employee.employmentType === "Contract" ? "badge-cont" : "badge-perm"}`}>
                        {employee.employmentType || "Unknown"}
                      </span>
                    </td>
                    <td data-label="Manager">{employee.managerName || "Unassigned"}</td>
                    <td data-label="Project">{employee.projectName || "No project"}</td>
                    <td data-label="Join Date" style={{ fontFamily: '"Space Mono", monospace', fontSize: "12px" }}>
                      {formatDate(employee.joinDate)}
                    </td>
                    <td>
                      <button className="btn-edit-sm" type="button" onClick={() => openEdit(employee)}>
                        Edit
                      </button>
                      <button className="btn-delete-sm" type="button" onClick={() => setEmployeeToDelete(employee)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="state-row">
                  <td colSpan="7">No employees match your search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="pagination-wrap" id="empPagination">
        <div className="pagination-info">
          Page <b>{pageData?.page ?? 1}</b> of <b>{pageData?.totalPages ?? 1}</b>
        </div>
        <div className="pagination-controls">
          <button className={`pg-btn ${!pageData?.hasPrevious ? "pg-disabled" : ""}`} type="button" disabled={!pageData?.hasPrevious} onClick={() => setPage((current) => current - 1)}>
            Prev
          </button>
          <button className={`pg-btn ${!pageData?.hasNext ? "pg-disabled" : ""}`} type="button" disabled={!pageData?.hasNext} onClick={() => setPage((current) => current + 1)}>
            Next
          </button>
        </div>
      </div>

      {showEditor ? (
        <div className="phase-modal-backdrop" onClick={closeEditor}>
          <div className="phase-modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-hdr phase-modal-header">
              <h5>{editingEmployee ? "Edit Employee" : "Add New Employee"}</h5>
              <button type="button" className="phase-modal-close" onClick={closeEditor}>
                x
              </button>
            </div>
            <form className="phase-form-grid" onSubmit={handleSubmit}>
              <label>
                <span className="label-with-mark">Employee Code <span className="required-mark">*</span></span>
                <input name="employeeCode" value={form.employeeCode} onChange={handleChange} />
                {fieldErrors.employeeCode ? <span className="phase-field-error">{fieldErrors.employeeCode}</span> : null}
              </label>
              <label>
                <span className="label-with-mark">First Name <span className="required-mark">*</span></span>
                <input name="firstName" value={form.firstName} onChange={handleChange} />
                {fieldErrors.firstName ? <span className="phase-field-error">{fieldErrors.firstName}</span> : null}
              </label>
              <label>
                <span className="label-with-mark">Last Name <span className="required-mark">*</span></span>
                <input name="lastName" value={form.lastName} onChange={handleChange} />
                {fieldErrors.lastName ? <span className="phase-field-error">{fieldErrors.lastName}</span> : null}
              </label>
              <label>
                <span className="label-with-mark">Email <span className="required-mark">*</span></span>
                <input name="email" value={form.email} onChange={handleChange} />
                {fieldErrors.email ? <span className="phase-field-error">{fieldErrors.email}</span> : null}
              </label>
              <label>
                <span className="label-with-mark">
                  Password
                  {!editingEmployee ? <span className="required-mark">*</span> : null}
                </span>
                <PasswordField
                  id="employeeEditorPassword"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder={editingEmployee ? "Leave blank to keep current password" : "Enter password"}
                  autoComplete="new-password"
                />
                {fieldErrors.password ? <span className="phase-field-error">{fieldErrors.password}</span> : null}
              </label>
              <label>
                Employee Type
                <select name="employmentType" value={form.employmentType} onChange={handleChange}>
                  <option value="Permanent">Permanent</option>
                  <option value="Contract">Contract</option>
                  <option value="Probation">Probation</option>
                </select>
              </label>
              <label>
                <span className="label-with-mark">Department <span className="required-mark">*</span></span>
                <input name="department" value={form.department} onChange={handleChange} />
                {fieldErrors.department ? <span className="phase-field-error">{fieldErrors.department}</span> : null}
              </label>
              <label>
                Manager
                <select name="managerEmpId" value={form.managerEmpId} onChange={handleChange}>
                  <option value="">Select manager...</option>
                  {managerOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </label>
              <label>
                Project
                <select name="projectId" value={form.projectId} onChange={handleChange}>
                  <option value="">Select project...</option>
                  {projectOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="label-with-mark">Join Date <span className="required-mark">*</span></span>
                <input
                  name="joinDate"
                  type="date"
                  max={getTodayIsoDate()}
                  value={form.joinDate}
                  onChange={handleChange}
                />
                {fieldErrors.joinDate ? <span className="phase-field-error">{fieldErrors.joinDate}</span> : null}
              </label>
              <label>
                <span className="label-with-mark">Role <span className="required-mark">*</span></span>
                <select name="roleId" value={form.roleId} onChange={handleChange}>
                  <option value="">Select role...</option>
                  {roleOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
                {fieldErrors.roleId ? <span className="phase-field-error">{fieldErrors.roleId}</span> : null}
              </label>
              {formError ? <div className="admin-inline-error phase-form-full">{formError}</div> : null}
              <div className="phase-modal-footer phase-form-full">
                <button className="btn-reset" type="button" onClick={closeEditor}>Cancel</button>
                <button className="btn-primary-action" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : editingEmployee ? "Save Employee" : "Add Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        isOpen={Boolean(employeeToDelete)}
        title="Delete Employee"
        message={`Are you sure you want to delete ${employeeToDelete?.fullName || "this employee"}?`}
        confirmLabel="Delete Employee"
        isSubmitting={isDeleting}
        onCancel={() => setEmployeeToDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default EmployeeManagementPage;
