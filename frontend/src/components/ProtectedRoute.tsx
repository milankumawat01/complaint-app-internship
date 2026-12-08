
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

type ProtectedRouteProps = {
  allowedRoles: string[];
  children: ReactNode;
};

function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const location = useLocation();

  const accessToken = localStorage.getItem("access_token");
  const userData = localStorage.getItem("user");

  const isResidentRoute = location.pathname.startsWith("/resident");
  const isStaffRoute = location.pathname.startsWith("/staff");

  const loginPath = isResidentRoute
    ? "/resident-login"
    : isStaffRoute
      ? "/staff-login"
      : "/login";

  if (!accessToken || !userData) {
    return <Navigate to={loginPath} replace />;
  }

  let user: { role: string };

  try {
    user = JSON.parse(userData);

    if (!user || typeof user.role !== "string") {
      throw new Error("Invalid user data");
    }
  } catch {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");

    return <Navigate to={loginPath} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export default ProtectedRoute;
