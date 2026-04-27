import api from "../../../api/axios";

export const shiftService = {
  getRoster: async (managerId) => {
    const response = await api.get("/shift-assignments", {
      params: { managerId },
    });

    return response.data;
  },

  getEmployeeShifts: async (employeeId) => {
    const response = await api.get(`/shift-assignments/employee/${employeeId}`);
    return response.data;
  },

  saveRoster: async (payload) => {
    const response = await api.post("/shift-assignments", payload);
    return response.data;
  },
};
