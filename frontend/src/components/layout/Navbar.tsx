import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Globe, LogOut, Menu, UserCheck, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ConfirmModal } from "../ui/ConfirmModal";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const dashboardHref =
    user?.role === "partner"
      ? "/partner/dashboard"
      : user?.role === "admin"
        ? "/admin/dashboard"
        : "/intern/dashboard";

  const dashboardLabel =
    user?.role === "partner"
      ? "Partner Dashboard"
      : user?.role === "admin"
        ? "Admin Dashboard"
        : "My Applications";

  function confirmLogout() {
    setLogoutModalOpen(false);
    logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white shadow-2xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 text-zinc-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white shadow-xs">
            <Globe className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-extrabold leading-tight tracking-tight text-zinc-900">
              Global <span className="text-teal-700">Interns</span>
            </span>
            <span className="block text-[11px] font-medium text-zinc-500">
              Virtual Internships
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          <Link
            to="/internships"
            className={`text-sm font-semibold transition ${
              pathname === "/internships"
                ? "text-teal-700"
                : "text-zinc-700 hover:text-teal-700"
            }`}
          >
            Internships
          </Link>
          <Link
            to="/#how-it-works"
            className="text-sm font-semibold text-zinc-700 transition hover:text-teal-700"
          >
            How It Works
          </Link>
          {user && (
            <Link
              to={dashboardHref}
              className={`text-sm font-semibold transition ${
                pathname === dashboardHref
                  ? "text-teal-700"
                  : "text-zinc-700 hover:text-teal-700"
              }`}
            >
              {dashboardLabel}
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to={dashboardHref}
                className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
              >
                <UserCheck className="h-3.5 w-3.5" />
                {user.name}
                <span className="rounded bg-white px-1.5 py-0.5 text-[10px] uppercase text-teal-700">
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setLogoutModalOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg border border-teal-700 px-4 py-1.5 text-sm font-semibold text-teal-700 transition hover:bg-teal-50"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-teal-700 px-4 py-1.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 md:hidden"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2.5">
            <Link
              to="/internships"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              Internships
            </Link>
            {user ? (
              <>
                <Link
                  to={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50"
                >
                  {dashboardLabel}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setLogoutModalOpen(true);
                  }}
                  className="rounded-lg border border-rose-200 bg-rose-50 py-2 text-xs font-semibold text-rose-700"
                >
                  Logout ({user.name})
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-teal-700 py-2 text-center text-sm font-semibold text-teal-700"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-teal-700 py-2 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
      <ConfirmModal
        open={logoutModalOpen}
        title="Sign out of Global Interns?"
        description="You will be logged out of your current session and returned to the landing page."
        confirmLabel="Yes, Logout"
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={confirmLogout}
      />
    </header>
  );
}
