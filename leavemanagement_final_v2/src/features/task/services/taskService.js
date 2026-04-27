import api from "../../../api/axios";

export const taskService = {
  getManagerTasks: async (managerId) => {
    const response = await api.get("/tasks", {
      params: { managerId },
    });

    return response.data;
  },

  getEmployeeTasks: async (empId) => {
    const response = await api.get(`/tasks/employee/${empId}`);
    return response.data;
  },

  createTask: async (payload) => {
    const response = await api.post("/tasks", payload);
    return response.data;
  },

  updateTaskProgress: async (taskId, payload) => {
    const response = await api.patch(`/tasks/${taskId}/progress`, payload);
    return response.data;
  },
};
