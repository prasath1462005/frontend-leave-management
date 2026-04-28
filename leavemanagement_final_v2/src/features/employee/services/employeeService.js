import { fileService } from "../../files/services/fileService";
import { leaveService } from "../../leave/services/leaveService";
import { profileService } from "../../profile/services/profileService";
import { taskService } from "../../task/services/taskService";
import { dashboardService } from "../../dashboard/services/dashboardService";
import { shiftService } from "../../shift/services/shiftService";
import { adminService } from "../../admin/services/adminService";

export const employeeService = {
  getDashboard: (empId) => dashboardService.getEmployeeDashboard(empId),
  getLeaveRequests: (empId, limit) => leaveService.getEmployeeLeaveRequests(empId, limit),
  createLeaveRequest: (payload) => leaveService.createLeaveRequest(payload),
  cancelLeaveRequest: (requestId, employeeId, remarks = "") =>
    leaveService.cancelLeaveRequest(requestId, { employeeId, remarks }),
  getLeaveBalances: (empId) => leaveService.getLeaveBalances(empId),
  getLeavePolicies: () => adminService.getLeavePolicies(),
  getLeaveHistory: (empId) => leaveService.getLeaveHistory(empId),
  getTasks: (empId) => taskService.getEmployeeTasks(empId),
  getShifts: (empId) => shiftService.getEmployeeShifts(empId),
  updateTaskProgress: (taskId, payload) => taskService.updateTaskProgress(taskId, payload),
  getFiles: () => fileService.getFiles(),
  uploadFile: (payload) => fileService.uploadFile(payload),
  updateProfile: (form) => profileService.updateProfile(form),
  changePassword: (payload) => profileService.changePassword(payload),
};
