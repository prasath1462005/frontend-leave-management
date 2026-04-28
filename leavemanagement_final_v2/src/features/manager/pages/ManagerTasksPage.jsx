import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { formatDate } from "../../../utils/formatters";
import {
  createManagerTask,
  fetchManagerTasks,
  updateManagerTaskProgress,
} from "../slices/managerSlice";

const statusMap = {
  OPEN: "todo",
  IN_PROGRESS: "inprogress",
  DONE: "done",
};

const boardColumns = [
  { key: "todo", label: "To Do" },
  { key: "inprogress", label: "In Progress" },
  { key: "done", label: "Done" },
];

function ManagerTasksPage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.auth.profile);
  const authEmpId = useAppSelector((state) => state.auth.empId);
  const managerEmpId = profile?.empId || authEmpId;
  const tasks = useAppSelector((state) => state.manager.tasks.items);
  const employees = useAppSelector((state) => state.manager.tasks.employees);
  const loading = useAppSelector((state) => state.manager.tasks.status) === "loading";
  const isSubmitting = useAppSelector((state) => state.manager.tasks.submitStatus) === "loading";
  const message = useAppSelector((state) => state.manager.tasks.message);
  const error = useAppSelector((state) => state.manager.tasks.error);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    taskTitle: "",
    assignedToEmpId: "",
    dueDate: "",
    priorityLevel: "MEDIUM",
    taskDescription: "",
  });

  useEffect(() => {
    if (managerEmpId) {
      dispatch(fetchManagerTasks(managerEmpId));
    }
  }, [dispatch, managerEmpId]);

  const groupedTasks = useMemo(
    () =>
      boardColumns.reduce((accumulator, column) => {
        accumulator[column.key] = tasks.filter(
          (task) => (statusMap[String(task.taskStatus).toUpperCase()] ?? "todo") === column.key
        );
        return accumulator;
      }, {}),
    [tasks]
  );

  const handleCreateTask = async () => {
    if (!form.taskTitle.trim() || !form.assignedToEmpId || !form.dueDate) {
      return;
    }

    try {
      await dispatch(
        createManagerTask({
          projectId: profile?.projectId || 1,
          assignedToEmpId: Number(form.assignedToEmpId),
          createdByEmpId: managerEmpId,
          taskTitle: form.taskTitle.trim(),
          taskDescription: form.taskDescription.trim(),
          priorityLevel: form.priorityLevel,
          taskStatus: "OPEN",
          completePercent: 0,
          startDate: new Date().toISOString().slice(0, 10),
          dueDate: form.dueDate,
        })
      ).unwrap();

      setForm({
        taskTitle: "",
        assignedToEmpId: "",
        dueDate: "",
        priorityLevel: "MEDIUM",
        taskDescription: "",
      });
      setShowForm(false);
      await dispatch(fetchManagerTasks(managerEmpId)).unwrap();
    } catch {
      // handled in slice state
    }
  };

  const moveTask = async (task) => {
    const nextStatus =
      String(task.taskStatus).toUpperCase() === "OPEN"
        ? { taskStatus: "IN_PROGRESS", completePercent: 50 }
        : String(task.taskStatus).toUpperCase() === "IN_PROGRESS"
          ? { taskStatus: "DONE", completePercent: 100 }
          : { taskStatus: "OPEN", completePercent: 0 };

    try {
      await dispatch(
        updateManagerTaskProgress({
          taskId: task.taskId,
          payload: nextStatus,
        })
      ).unwrap();
      await dispatch(fetchManagerTasks(managerEmpId)).unwrap();
    } catch {
      // handled in slice state
    }
  };

  return (
    <div id="mgrTaskSection">
      <div className="mgr-page-banner">
        <h1 className="mgr-banner-title">Task Board</h1>
        <p className="mgr-banner-sub">Visualize work and track team progress</p>
      </div>

      {message ? <div className="admin-inline-success">{message}</div> : null}
      {error ? <div className="admin-inline-error">{error}</div> : null}

      <div
        className="mt-header"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}
      >
        <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "#334155" }}>Team Board</div>
        <button
          className="btn-add-task"
          type="button"
          onClick={() => setShowForm((current) => !current)}
          style={{
            background: "var(--teal-hdr)",
            color: "#fff",
            border: "none",
            padding: "10px 24px",
            borderRadius: 8,
            fontWeight: 600,
          }}
        >
          {showForm ? "Close Form" : "+ New Task"}
        </button>
      </div>

      {showForm ? (
        <div className="mgr-card" style={{ marginBottom: 20, padding: 20 }}>
          <div className="phase-form-grid">
            <label className="phase-form-field">
              <span className="label-with-mark">Task Title <span className="required-mark">*</span></span>
              <input
                value={form.taskTitle}
                onChange={(event) => setForm((current) => ({ ...current, taskTitle: event.target.value }))}
              />
            </label>
            <label className="phase-form-field">
              <span className="label-with-mark">Assign To <span className="required-mark">*</span></span>
              <select
                value={form.assignedToEmpId}
                onChange={(event) => setForm((current) => ({ ...current, assignedToEmpId: event.target.value }))}
              >
                <option value="">Select employee</option>
                {employees.map((employee) => (
                  <option key={employee.empId} value={employee.empId}>
                    {employee.fullName}
                  </option>
                ))}
              </select>
            </label>
            <label className="phase-form-field">
              <span className="label-with-mark">Due Date <span className="required-mark">*</span></span>
              <input
                type="date"
                value={form.dueDate}
                onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))}
              />
            </label>
            <label className="phase-form-field">
              <span>Priority</span>
              <select
                value={form.priorityLevel}
                onChange={(event) => setForm((current) => ({ ...current, priorityLevel: event.target.value }))}
              >
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </label>
            <label className="phase-form-field phase-form-full">
              <span>Description</span>
              <textarea
                value={form.taskDescription}
                onChange={(event) => setForm((current) => ({ ...current, taskDescription: event.target.value }))}
              />
            </label>
          </div>
          <div className="phase-form-actions">
            <button className="btn-reset" type="button" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button className="btn-save-policy" type="button" onClick={handleCreateTask} disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Task"}
            </button>
          </div>
        </div>
      ) : null}

      {loading ? <div className="state-row">Loading tasks...</div> : null}

      {!loading ? (
        <div
          className="task-board"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 20,
            marginTop: 20,
            alignItems: "start",
          }}
        >
          {boardColumns.map((column) => (
            <div
              key={column.key}
              className="tb-col"
              style={{ background: "#f8fafc", borderRadius: 12, padding: 16, minHeight: 400 }}
            >
              <div
                className="tb-head"
                style={{
                  fontWeight: 700,
                  color: "#475569",
                  marginBottom: 16,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  textTransform: "uppercase",
                  fontSize: "0.85rem",
                }}
              >
                {column.label}
                <span
                  className="tb-count"
                  style={{ background: "#cbd5e1", color: "#fff", padding: "2px 8px", borderRadius: 10, fontSize: "0.75rem" }}
                >
                  {groupedTasks[column.key]?.length ?? 0}
                </span>
              </div>

              {(groupedTasks[column.key] ?? []).length ? (
                groupedTasks[column.key].map((task) => (
                  <div
                    key={task.taskId}
                    className="task-card"
                    style={{
                      background: "#fff",
                      padding: 16,
                      borderRadius: 8,
                      marginBottom: 12,
                      border: "1px solid rgba(0,0,0,0.04)",
                    }}
                  >
                    <div style={{ fontWeight: 600, color: "#1e293b", fontSize: "0.95rem", marginBottom: 4 }}>
                      {task.taskTitle}
                    </div>
                    <div style={{ fontSize: "0.83rem", color: "#64748b", marginBottom: 10 }}>
                      {task.taskDescription || "No description provided."}
                    </div>
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "#64748b",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: 8,
                      }}
                    >
                      <span>{task.assignedToName}</span>
                      <span
                        style={{
                          padding: "3px 8px",
                          borderRadius: 4,
                          fontSize: "0.65rem",
                          fontWeight: 700,
                          textTransform: "uppercase",
                        }}
                      >
                        {task.priorityLevel}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: 8 }}>
                      Due: {formatDate(task.dueDate)}
                    </div>
                    <button className="btn-edit-sm" type="button" style={{ marginTop: 12 }} onClick={() => moveTask(task)}>
                      {String(task.taskStatus).toUpperCase() === "OPEN"
                        ? "Move to In Progress"
                        : String(task.taskStatus).toUpperCase() === "IN_PROGRESS"
                          ? "Move to Done"
                          : "Reopen"}
                    </button>
                  </div>
                ))
              ) : (
                <div className="mgr-empty-state">No tasks in this column.</div>
              )}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default ManagerTasksPage;
