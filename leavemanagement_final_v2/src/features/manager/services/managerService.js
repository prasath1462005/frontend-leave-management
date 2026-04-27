import { adminService } from "../../admin/services/adminService";
import { fileService } from "../../files/services/fileService";
import { leaveService } from "../../leave/services/leaveService";
import { profileService } from "../../profile/services/profileService";
import { shiftService } from "../../shift/services/shiftService";
import { taskService } from "../../task/services/taskService";
import { dashboardService } from "../../dashboard/services/dashboardService";

export const managerService = {
  getDashboard: (empId, options) => dashboardService.getManagerDashboard(empId, options),
  getEmployeeOptions: () => adminService.getEmployeeOptions(),
  getLeavePolicies: () => adminService.getLeavePolicies(),
  getLeaveRequests: (empId, status = "") => leaveService.getManagerLeaveRequests(empId, status),
  getEmployeeLeaveRequests: (empId, limit) => leaveService.getEmployeeLeaveRequests(empId, limit),
  getLeaveHistory: (empId) => leaveService.getLeaveHistory(empId),
  approveLeaveRequest: (requestId, approverEmpId, remarks = "") =>
    leaveService.approveLeaveRequest(requestId, { approverEmpId, remarks }),
  rejectLeaveRequest: (requestId, approverEmpId, remarks = "") =>
    leaveService.rejectLeaveRequest(requestId, { approverEmpId, remarks }),
  getTasks: (managerId) => taskService.getManagerTasks(managerId),
  createTask: (payload) => taskService.createTask(payload),
  updateTaskProgress: (taskId, payload) => taskService.updateTaskProgress(taskId, payload),
  getShiftRoster: (managerId) => shiftService.getRoster(managerId),
  saveShiftRoster: (payload) => shiftService.saveRoster(payload),
  getFiles: () => fileService.getFiles(),
  uploadFile: (payload) => fileService.uploadFile(payload),
  deleteFile: (fileId) => fileService.deleteFile(fileId),
  updateProfile: (form) => profileService.updateProfile(form),
  changePassword: (payload) => profileService.changePassword(payload),
};
