import api from "../../../api/axios";
import { normalizeRoleName } from "../utils/getDashboardPath";

const toLocation = (profile) => {
  const parts = [profile?.city, profile?.state].filter(Boolean);
  return profile?.street || parts.join(", ");
};

const normalizeProfile = (profile) => {
  if (!profile) {
    return profile;
  }

  return {
    ...profile,
    empId: profile.empId ?? profile.employeeId ?? null,
    fullName:
      profile.fullName ||
      [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim(),
    roleName: normalizeRoleName(profile.roleName || profile.role || profile.designation),
    location: toLocation(profile),
  };
};

const normalizeAuthPayload = (data = {}) => {
  const profile = normalizeProfile(data.profile || data.user || data.employee);

  return {
    ...data,
    token: data.token || data.accessToken || data.jwt || "",
    roleName: normalizeRoleName(data.roleName || data.role || profile?.roleName),
    userId: data.userId ?? data.id ?? profile?.userId ?? null,
    empId: data.empId ?? data.employeeId ?? profile?.empId ?? null,
    profile,
  };
};

export const authService = {
  login: async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    return normalizeAuthPayload(response.data);
  },
  me: async () => {
    const response = await api.get("/auth/me");
    return normalizeProfile(response.data);
  },
  updateProfile: async (payload) => {
    const response = await api.put("/auth/me", payload);
    return normalizeProfile(response.data);
  },
  changePassword: async (payload) => {
    const response = await api.put("/auth/change-password", payload);
    return response.data;
  },
  forgotPassword: async (payload) => {
    await api.post("/auth/forgot-password", payload);
    return { message: "If the email exists, an OTP has been sent." };
  },
  resetPassword: async (payload) => {
    await api.post("/auth/reset-password", payload);
    return { message: "Password reset successful. You can now sign in." };
  },
  logout: async () => {
    const response = await api.post("/auth/logout");
    return response.data;
  },
};
