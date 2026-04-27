import api from "../../../api/axios";

let leavePoliciesCache = null;
let leavePoliciesCacheAt = 0;
const LEAVE_POLICIES_TTL = 60 * 1000;

export const adminService = {
  getEmployees: async ({ page = 1, limit = 7, search = "", type = "" } = {}) => {
    const response = await api.get("/employees", {
      params: {
        page,
        limit,
        ...(search ? { search } : {}),
        ...(type ? { type } : {}),
      },
    });

    return response.data;
  },

  getEmployeeOptions: async () => {
    const response = await api.get("/employees", {
      params: {
        page: 1,
        limit: 1000,
      },
    });

    return response.data;
  },

  createEmployee: async (payload) => {
    const response = await api.post("/employees", payload);
    return response.data;
  },

  updateEmployee: async (empId, payload) => {
    const response = await api.put(`/employees/${empId}`, payload);
    return response.data;
  },

  deleteEmployee: async (empId) => {
    await api.delete(`/employees/${empId}`);
  },

  getEmployeeAnalytics: async (empId) => {
    const response = await api.get(`/employees/${empId}/analytics`);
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

  getEmployeeLeaveRequests: async (empId, limit) => {
    const response = await api.get(`/leave-requests/employee/${empId}`, {
      params: {
        ...(limit ? { limit } : {}),
      },
    });
    return response.data;
  },

  getLeavePolicies: async () => {
    if (leavePoliciesCache && Date.now() - leavePoliciesCacheAt < LEAVE_POLICIES_TTL) {
      return leavePoliciesCache;
    }

    const response = await api.get("/leave-policies");
    leavePoliciesCache = response.data;
    leavePoliciesCacheAt = Date.now();
    return response.data;
  },

  createLeavePolicy: async (payload) => {
    const response = await api.post("/leave-policies", payload);
    leavePoliciesCache = null;
    return response.data;
  },

  updateLeavePolicy: async (policyId, payload) => {
    const response = await api.put(`/leave-policies/${policyId}`, payload);
    leavePoliciesCache = null;
    return response.data;
  },

  deleteLeavePolicy: async (policyId) => {
    await api.delete(`/leave-policies/${policyId}`);
    leavePoliciesCache = null;
  },

  getLeaveRequests: async ({ status = "", date = "" } = {}) => {
    const response = await api.get("/leave-requests", {
      params: {
        ...(status ? { status } : {}),
        ...(date ? { date } : {}),
      },
    });

    return response.data;
  },

  approveLeaveRequest: async (requestId, approverEmpId, remarks = "") => {
    const response = await api.patch(`/leave-requests/${requestId}/approve`, {
      approverEmpId,
      remarks,
    });
    return response.data;
  },

  rejectLeaveRequest: async (requestId, approverEmpId, remarks = "") => {
    const response = await api.patch(`/leave-requests/${requestId}/reject`, {
      approverEmpId,
      remarks,
    });
    return response.data;
  },
};
