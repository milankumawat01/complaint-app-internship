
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

  if (!accessToken || !userData) {
    const isResidentRoute = location.pathname.startsWith("/resident");

    return (
      <Navigate
        to={isResidentRoute ? "/resident-login" : "/login"}
        replace
      />
    );
  }

  let user: { role: string };

  try {
    user = JSON.parse(userData);
  } catch {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");

    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export default ProtectedRoute;
