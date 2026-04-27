import { Navigate } from "react-router-dom";
import { useAppSelector } from "../hooks/redux";
import { getDashboardPath } from "../features/auth/utils/getDashboardPath";

function RoleHomeRedirect() {
  const { token, roleName } = useAppSelector((state) => state.auth);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getDashboardPath(roleName)} replace />;
}

export default RoleHomeRedirect;
