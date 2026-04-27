import { useEffect, useMemo, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import ToastNotification from "../components/common/ToastNotification";
import AppHeader from "../components/layout/AppHeader";
import NotificationCenter from "../components/layout/NotificationCenter";
import AppSidebar from "../components/layout/AppSidebar";
import { logout } from "../features/auth/slices/authSlice";
import {
  clearCommunicationMessage,
  createBroadcast,
  fetchCommunicationCenter,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../features/communication/slices/communicationSlice";
import { getDashboardPath, normalizeRoleName } from "../features/auth/utils/getDashboardPath";
import { formatDateTime } from "../utils/formatters";
import { useAppDispatch, useAppSelector } from "../hooks/redux";

function AppShell() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, roleName, empId } = useAppSelector((state) => state.auth);
  const communication = useAppSelector((state) => state.communication);
  const dashboardPath = getDashboardPath(roleName);
  const normalizedRole = normalizeRoleName(profile?.roleName || roleName);
  const homePath = normalizedRole === "ADMIN" ? "/admin" : normalizedRole === "MANAGER" ? "/manager" : "/employee";
  const profilePath =
    normalizedRole === "ADMIN"
      ? "/admin/profile"
      : normalizedRole === "MANAGER"
        ? "/manager/profile"
        : "/employee/profile";
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifView, setNotifView] = useState("inbox");
  const [broadcastForm, setBroadcastForm] = useState({ title: "", message: "" });
  const [toast, setToast] = useState(null);
  const isSubmittingBroadcast = communication.broadcastStatus === "loading";
  const notifications = communication.notifications;
  const unreadCount = communication.unreadCount;
  const broadcasts = communication.broadcasts;
  const notifLoaded = communication.loaded;

  const navItems =
    normalizedRole === "ADMIN"
      ? [
          { to: "/admin", label: "Admin Dashboard", icon: "dashboard", end: true },
          { to: "/admin/employees", label: "Employee Manage", icon: "employees" },
          { to: "/admin/reports", label: "Report Tracking", icon: "reports" },
          { to: "/admin/leave-tracking", label: "Leave Tracking", icon: "tracking" },
          { to: "/admin/leave-policies", label: "Leave Policy", icon: "policy" },
          { to: "/admin/profile", label: "My Profile", icon: "profile" },
        ]
      : normalizedRole === "MANAGER"
        ? [
            { to: dashboardPath, label: "Dashboard", icon: "dashboard", end: true },
            { to: "/manager/calendar", label: "Leave Calendar", icon: "calendar" },
            { to: "/manager/shifts", label: "Shift Allocation", icon: "shift" },
            { to: "/manager/tasks", label: "Task Allocation", icon: "tasks" },
            { to: "/manager/team-files", label: "Team Files", icon: "files" },
            { to: "/manager/my-files", label: "Personal Files", icon: "folder" },
            { to: "/manager/profile", label: "My Profile", icon: "profile" },
          ]
        : [
            { to: dashboardPath, label: "Dashboard", icon: "dashboard", end: true },
            { to: "/employee/leaves", label: "My Leaves", icon: "leave" },
            { to: "/employee/calendar", label: "My Calendar", icon: "calendar" },
            { to: "/employee/shifts", label: "My Shift", icon: "shift" },
            { to: "/employee/tasks", label: "My Tasks", icon: "tasks" },
            { to: "/employee/files", label: "My Files", icon: "files" },
            { to: "/employee/profile", label: "My Profile", icon: "profile" },
          ];

  const initials = (profile?.fullName || "Admin User")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const roleLabel =
    normalizedRole === "ADMIN"
      ? "Administrator"
      : normalizedRole === "MANAGER"
        ? "Manager"
        : "Employee";

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    setIsNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (communication.message) {
      const type =
        communication.message.toLowerCase().includes("unable") || communication.message.toLowerCase().includes("error")
          ? "error"
          : "success";
      setToast({ type, message: communication.message });
      dispatch(clearCommunicationMessage());
    }
  }, [communication.message, dispatch]);

  const loadNotifications = async () => {
    const currentEmpId = profile?.empId || empId;
    if (!currentEmpId) {
      return;
    }

    await dispatch(fetchCommunicationCenter(currentEmpId));
  };

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/login", { replace: true });
  };

  const markAsRead = async (notificationId) => {
    await dispatch(markNotificationAsRead(notificationId));
  };

  const markAllAsRead = async () => {
    const unreadItems = notifications.filter((item) => !item.read);
    if (!unreadItems.length) {
      return;
    }

    await dispatch(markAllNotificationsAsRead(unreadItems.map((item) => item.notificationId)));
  };

  const submitBroadcast = async (event) => {
    event.preventDefault();
    if (!broadcastForm.title.trim() || !broadcastForm.message.trim()) {
      setToast({ type: "error", message: "Enter both a title and message for the broadcast." });
      return;
    }

    try {
      await dispatch(
        createBroadcast({
          createdByEmpId: profile?.empId || empId,
          title: broadcastForm.title.trim(),
          message: broadcastForm.message.trim(),
        })
      ).unwrap();
      setBroadcastForm({ title: "", message: "" });
      setNotifView("broadcast");
    } catch {
      setToast({ type: "error", message: "Unable to send the broadcast." });
    }
  };

  const visibleNotifications = useMemo(
    () => notifications.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [notifications]
  );

  return (
    <>
      <AppHeader
        homePath={homePath}
        notificationCenter={
          <NotificationCenter
            unreadCount={unreadCount}
            notifLoaded={notifLoaded}
            isNotifOpen={isNotifOpen}
            notifView={notifView}
            visibleNotifications={visibleNotifications}
            broadcasts={broadcasts}
            normalizedRole={normalizedRole}
            broadcastForm={broadcastForm}
            isSubmittingBroadcast={isSubmittingBroadcast}
            onToggleNotifications={async () => {
              if (!notifLoaded) {
                await loadNotifications();
              }
              setIsNotifOpen((current) => !current);
              setNotifView("inbox");
            }}
            onMarkAsRead={markAsRead}
            onMarkAllAsRead={markAllAsRead}
            onChangeNotifView={setNotifView}
            onBroadcastFormChange={(field, value) =>
              setBroadcastForm((current) => ({ ...current, [field]: value }))
            }
            onSubmitBroadcast={submitBroadcast}
            formatDateTime={formatDateTime}
          />
        }
        onLogout={handleLogout}
      />

      <div className="layout">
        <AppSidebar
          profilePath={profilePath}
          initials={initials}
          displayName={profile?.fullName || "Admin User"}
          roleLabel={roleLabel}
          navItems={navItems}
        />

        <main className="main-content" id="mainContent">
          <Outlet />
        </main>
      </div>

      <ToastNotification toast={toast} />
    </>
  );
}

export default AppShell;
