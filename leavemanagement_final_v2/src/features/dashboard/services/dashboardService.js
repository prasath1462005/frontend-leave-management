import api from "../../../api/axios";

const managerDashboardCache = new Map();
const MANAGER_DASHBOARD_TTL = 30 * 1000;

export const dashboardService = {
  getAdminDashboard: async () => {
    const response = await api.get("/dashboard/admin");
    return response.data;
  },

  getManagerDashboard: async (empId, { force = false } = {}) => {
    const cacheKey = String(empId ?? "");
    const cached = managerDashboardCache.get(cacheKey);

    if (!force && cached && Date.now() - cached.at < MANAGER_DASHBOARD_TTL) {
      return cached.data;
    }

    const response = await api.get(`/dashboard/manager/${empId}`);
    managerDashboardCache.set(cacheKey, { data: response.data, at: Date.now() });
    return response.data;
  },

  getEmployeeDashboard: async (empId) => {
    const response = await api.get(`/dashboard/employee/${empId}`);
    return response.data;
  },
};
