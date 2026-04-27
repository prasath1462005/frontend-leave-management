import { Navigate, useLocation } from "react-router-dom";
import { useAppSelector } from "../../hooks/redux";
import { getDashboardPath, normalizeRoleName } from "../../features/auth/utils/getDashboardPath";

function ProtectedRoute({ children, allowedRoles = [] }) {
  const location = useLocation();
  const { token, roleName } = useAppSelector((state) => state.auth);
  const normalizedRole = normalizeRoleName(roleName);

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles.length && !allowedRoles.includes(normalizedRole)) {
    return <Navigate to={getDashboardPath(normalizedRole)} replace />;
  }

  return children;
}

export default ProtectedRoute;
