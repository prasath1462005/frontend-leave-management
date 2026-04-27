import { authService } from "../../auth/services/authService";

const normalizePayload = (form) => ({
  fullName: form.fullName.trim(),
  email: form.email.trim(),
  phone: form.phone.trim(),
  location: form.location.trim(),
});

export const profileService = {
  updateProfile: async (form) => authService.updateProfile(normalizePayload(form)),
  changePassword: async ({ current, next }) =>
    authService.changePassword({
      currentPassword: current,
      newPassword: next,
    }),
};
