import { useEffect, useMemo, useState } from "react";
import { useAppSelector } from "../../../hooks/redux";
import { employeeService } from "../services/employeeService";
import { formatDate, formatNumber } from "../../../utils/formatters";

const STATUS_OPTIONS = ["OPEN", "IN_PROGRESS", "DONE"];

function prettifyStatus(status) {
  return String(status || "")
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function EmployeeTasksPage() {
  const profile = useAppSelector((state) => state.auth.profile);
  const authEmpId = useAppSelector((state) => state.auth.empId);
  const employeeEmpId = profile?.empId || authEmpId;
  const [tasks, setTasks] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingTaskId, setSavingTaskId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const loadTasks = async () => {
    if (!employeeEmpId) {
      return;
    }

    setLoading(true);
    try {
      const taskData = await employeeService.getTasks(employeeEmpId);
      const items = taskData ?? [];
      setTasks(items);
      setDrafts(
        Object.fromEntries(
          items.map((task) => [
            task.taskId,
            {
              taskStatus: String(task.taskStatus || "TO_DO").toUpperCase().replace(/\s+/g, "_"),
              completePercent: Number(task.completePercent || 0),
            },
          ])
        )
      );
    } catch (error) {
      setFeedback({ type: "error", text: error?.message || "Unable to load your tasks." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [employeeEmpId]);

  const stats = useMemo(
    () => ({
      total: tasks.length,
      open: tasks.filter((task) => String(task.taskStatus).toUpperCase() !== "DONE").length,
      avgProgress: tasks.length
        ? Math.round(tasks.reduce((sum, task) => sum + Number(task.completePercent || 0), 0) / tasks.length)
        : 0,
    }),
    [tasks]
  );

  const handleSaveProgress = async (taskId) => {
    const payload = drafts[taskId];
    if (!payload) {
      return;
    }

    setSavingTaskId(taskId);
    try {
      await employeeService.updateTaskProgress(taskId, payload);
      setFeedback({ type: "success", text: "Task progress updated successfully." });
      await loadTasks();
    } catch (error) {
      setFeedback({ type: "error", text: error?.message || "Unable to update task progress." });
    } finally {
      setSavingTaskId(null);
    }
  };

  return (
    <div id="empTasksSection">
      <div className="mgr-page-banner">
        <h1 className="mgr-banner-title">My Tasks</h1>
        <p className="mgr-banner-sub">Track your assignments and update your progress</p>
      </div>

      {feedback ? <div className={`profile-inline-alert ${feedback.type}`}>{feedback.text}</div> : null}
      {loading ? <div className="state-row">Loading your tasks...</div> : null}

      {!loading ? (
        <>
          <div className="etask-stats">
            <div className="etask-pill"><strong>{formatNumber(stats.total)}</strong><span>Total Tasks</span></div>
            <div className="etask-pill"><strong>{formatNumber(stats.open)}</strong><span>Open Tasks</span></div>
            <div className="etask-pill"><strong>{formatNumber(stats.avgProgress)}%</strong><span>Avg Progress</span></div>
          </div>

          <div className="etask-list">
            {tasks.length ? (
              tasks.map((task) => {
                const draft = drafts[task.taskId] ?? {
                  taskStatus: "OPEN",
                  completePercent: 0,
                };

                return (
                  <article key={task.taskId} className="etask-card">
                    <div className="etask-head">
                      <div>
                        <h2>{task.taskTitle}</h2>
                        <p>{task.projectName || "General task"}</p>
                      </div>
                      <span className={`emp-chip ${String(task.priorityLevel || "").toLowerCase()}`}>
                        {task.priorityLevel || "Normal"}
                      </span>
                    </div>

                    <p className="etask-desc">{task.taskDescription || "No description provided."}</p>

                    <div className="etask-meta">
                      <span>Created by: {task.createdByName || "Manager"}</span>
                      <span>Start: {formatDate(task.startDate)}</span>
                      <span>Due: {formatDate(task.dueDate)}</span>
                    </div>

                    <div className="etask-controls">
                      <label>
                        <span>Status</span>
                        <select
                          value={draft.taskStatus}
                          onChange={(event) =>
                            setDrafts((current) => ({
                              ...current,
                              [task.taskId]: {
                                ...current[task.taskId],
                                taskStatus: event.target.value,
                              },
                            }))
                          }
                        >
                          {STATUS_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {prettifyStatus(option)}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        <span>Progress</span>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          step="5"
                          value={draft.completePercent}
                          onChange={(event) =>
                            setDrafts((current) => ({
                              ...current,
                              [task.taskId]: {
                                ...current[task.taskId],
                                completePercent: Number(event.target.value),
                              },
                            }))
                          }
                        />
                        <strong>{draft.completePercent}%</strong>
                      </label>

                      <button
                        type="button"
                        className="etask-save-btn"
                        onClick={() => handleSaveProgress(task.taskId)}
                        disabled={savingTaskId === task.taskId}
                      >
                        {savingTaskId === task.taskId ? "Saving..." : "Save Progress"}
                      </button>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="emp-empty">No tasks assigned right now.</div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}

export default EmployeeTasksPage;
