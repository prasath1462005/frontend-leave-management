const roleRouteMap = {
  ADMIN: "/admin",
  MANAGER: "/manager",
  EMPLOYEE: "/employee",
};

export const normalizeRoleName = (roleName) =>
  String(roleName || "")
    .trim()
    .toUpperCase()
    .replace(/^ROLE_/, "")
    .replace(/[\s-]+/g, "_");

export const getDashboardPath = (roleName) => {
  const normalizedRole = normalizeRoleName(roleName);
  return roleRouteMap[normalizedRole] ?? "/login";
};
