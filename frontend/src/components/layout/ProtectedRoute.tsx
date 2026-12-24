import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { UserRole } from "../../types";

interface ProtectedRouteProps {
  role: UserRole;
  children: React.ReactNode;
}

export function ProtectedRoute({ role, children }: ProtectedRouteProps) {
  const { user, isRestoring } = useAuth();

  if (isRestoring) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
        <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-5 py-3.5 text-sm font-medium text-zinc-700 shadow-xs">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-teal-700 border-t-transparent" />
          <span>Verifying your session…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    const expired = sessionStorage.getItem("gi_session_expired") === "1";
    if (role === "admin") {
      return (
        <Navigate
          to={expired ? "/admin/login?expired=1" : "/admin/login"}
          replace
        />
      );
    }
    const params = new URLSearchParams({ role });
    if (expired) params.set("expired", "1");
    return <Navigate to={`/login?${params.toString()}`} replace />;
  }

  if (user.role !== role) {
    const target =
      user.role === "admin"
        ? "/admin/dashboard"
        : user.role === "partner"
          ? "/partner/dashboard"
          : "/intern/dashboard";
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
}
