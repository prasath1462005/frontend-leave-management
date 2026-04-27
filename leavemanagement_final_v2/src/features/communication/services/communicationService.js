import api from "../../../api/axios";

export const communicationService = {
  getNotifications: async (empId) => {
    const response = await api.get(`/notifications/employee/${empId}`);
    return response.data;
  },

  getUnreadCount: async (empId) => {
    const response = await api.get(`/notifications/unread/employee/${empId}`);
    return response.data;
  },

  markRead: async (notificationId) => {
    const response = await api.patch(`/notifications/${notificationId}/read`);
    return response.data;
  },

  getActiveBroadcasts: async () => {
    const response = await api.get("/broadcasts/active");
    return response.data;
  },

  createBroadcast: async (payload) => {
    const response = await api.post("/broadcasts", payload);
    return response.data;
  },
};
