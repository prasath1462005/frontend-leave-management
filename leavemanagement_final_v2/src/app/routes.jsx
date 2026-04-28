import { createBrowserRouter } from "react-router-dom";
import RoleHomeRedirect from "./RoleHomeRedirect";
import ProtectedRoute from "../components/common/ProtectedRoute";
import AppShell from "../layouts/AppShell";
import LoginPage from "../features/auth/pages/LoginPage";
import ForgotPasswordPage from "../features/auth/pages/ForgotPasswordPage";
import ResetPasswordPage from "../features/auth/pages/ResetPasswordPage";
import EmployeeManagementPage from "../features/admin/pages/EmployeeManagementPage";
import LeavePoliciesPage from "../features/admin/pages/LeavePoliciesPage";
import LeaveTrackingPage from "../features/admin/pages/LeaveTrackingPage";
import ReportsPage from "../features/admin/pages/ReportsPage";
import EmployeeReportDetailPage from "../features/admin/pages/EmployeeReportDetailPage";
import AdminDashboardPage from "../features/dashboard/pages/AdminDashboardPage";
import ManagerDashboardPage from "../features/manager/pages/ManagerDashboardPage";
import ManagerLeaveCalendarPage from "../features/manager/pages/ManagerLeaveCalendarPage";
import ManagerShiftPage from "../features/manager/pages/ManagerShiftPage";
import ManagerTasksPage from "../features/manager/pages/ManagerTasksPage";
import ManagerTeamFilesPage from "../features/manager/pages/ManagerTeamFilesPage";
import ManagerMyFilesPage from "../features/manager/pages/ManagerMyFilesPage";
import EmployeeDashboardPage from "../features/employee/pages/EmployeeDashboardPage";
import EmployeeLeavesPage from "../features/employee/pages/EmployeeLeavesPage";
import EmployeeCalendarPage from "../features/employee/pages/EmployeeCalendarPage";
import EmployeeShiftPage from "../features/employee/pages/EmployeeShiftPage";
import EmployeeTasksPage from "../features/employee/pages/EmployeeTasksPage";
import EmployeeFilesPage from "../features/employee/pages/EmployeeFilesPage";
import AdminProfilePage from "../features/profile/pages/AdminProfilePage";
import ManagerProfilePage from "../features/manager/pages/ManagerProfilePage";
import EmployeeProfilePage from "../features/employee/pages/EmployeeProfilePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RoleHomeRedirect />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPasswordPage />,
  },
  {
    path: "/reset-password",
    element: <ResetPasswordPage />,
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <AdminDashboardPage />,
      },
      {
        path: "employees",
        element: <EmployeeManagementPage />,
      },
      {
        path: "leave-policies",
        element: <LeavePoliciesPage />,
      },
      {
        path: "leave-tracking",
        element: <LeaveTrackingPage />,
      },
      {
        path: "reports",
        element: <ReportsPage />,
      },
      {
        path: "reports/:empId",
        element: <EmployeeReportDetailPage />,
      },
      {
        path: "profile",
        element: <AdminProfilePage />,
      },
    ],
  },
  {
    path: "/manager",
    element: (
      <ProtectedRoute allowedRoles={["MANAGER"]}>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <ManagerDashboardPage />,
      },
      {
        path: "calendar",
        element: <ManagerLeaveCalendarPage />,
      },
      {
        path: "shifts",
        element: <ManagerShiftPage />,
      },
      {
        path: "tasks",
        element: <ManagerTasksPage />,
      },
      {
        path: "team-files",
        element: <ManagerTeamFilesPage />,
      },
      {
        path: "my-files",
        element: <ManagerMyFilesPage />,
      },
      {
        path: "profile",
        element: <ManagerProfilePage />,
      },
    ],
  },
  {
    path: "/employee",
    element: (
      <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <EmployeeDashboardPage />,
      },
      {
        path: "leaves",
        element: <EmployeeLeavesPage />,
      },
      {
        path: "calendar",
        element: <EmployeeCalendarPage />,
      },
      {
        path: "shifts",
        element: <EmployeeShiftPage />,
      },
      {
        path: "tasks",
        element: <EmployeeTasksPage />,
      },
      {
        path: "files",
        element: <EmployeeFilesPage />,
      },
      {
        path: "profile",
        element: <EmployeeProfilePage />,
      },
    ],
  },
  {
    path: "*",
    element: <RoleHomeRedirect />,
  },
]);
