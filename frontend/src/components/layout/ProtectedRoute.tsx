import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { UserRole } from "../../types";

interface ProtectedRouteProps {
  role: UserRole;
  children: React.ReactNode;
}

export function ProtectedRoute({ role, children }: ProtectedRouteProps) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to={role === "admin" ? "/admin/login" : "/login"} replace />;
  }

  if (user.role !== role) {
    const target =
      user.role === "admin"
        ? "/admin/dashboard"
        : user.role === "company"
          ? "/company/dashboard"
          : "/student/dashboard";
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
}

