import api from "../../../api/axios";

export const leaveService = {
  getAllLeaveRequests: async ({ status = "", date = "" } = {}) => {
    const response = await api.get("/leave-requests", {
      params: {
        ...(status ? { status } : {}),
        ...(date ? { date } : {}),
      },
    });

    return response.data;
  },

  getManagerLeaveRequests: async (empId, status = "") => {
    const response = await api.get(`/leave-requests/manager/${empId}`, {
      params: {
        ...(status ? { status } : {}),
      },
    });

    return response.data;
  },

  getEmployeeLeaveRequests: async (empId, limit) => {
    const response = await api.get(`/leave-requests/employee/${empId}`, {
      params: {
        ...(limit ? { limit } : {}),
      },
    });

    return response.data;
  },

  createLeaveRequest: async (payload) => {
    const response = await api.post("/leave-requests", payload);
    return response.data;
  },

  approveLeaveRequest: async (requestId, payload) => {
    const response = await api.patch(`/leave-requests/${requestId}/approve`, payload);
    return response.data;
  },

  rejectLeaveRequest: async (requestId, payload) => {
    const response = await api.patch(`/leave-requests/${requestId}/reject`, payload);
    return response.data;
  },

  cancelLeaveRequest: async (requestId, payload) => {
    const response = await api.patch(`/leave-requests/${requestId}/cancel`, payload);
    return response.data;
  },

  getLeaveBalances: async (empId) => {
    const response = await api.get(`/leave-balances/employee/${empId}`);
    return response.data;
  },

  getLeaveHistory: async (empId) => {
    const response = await api.get(`/leave-history/employee/${empId}`);
    return response.data;
  },
};
