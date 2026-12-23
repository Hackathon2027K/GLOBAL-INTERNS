import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Globe, LogOut, Menu, UserCheck, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const dashboardHref =
    user?.role === "company"
      ? "/company/dashboard"
      : user?.role === "admin"
        ? "/admin/dashboard"
        : "/student/dashboard";

  const dashboardLabel =
    user?.role === "company"
      ? "Employer Dashboard"
      : user?.role === "admin"
        ? "Admin Dashboard"
        : "My Applications";

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-2xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-600 text-white shadow-xs">
            <Globe className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-extrabold leading-tight tracking-tight text-slate-900">
              Global <span className="text-sky-600">Interns</span>
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Virtual Internships
            </span>
          </div>
        </Link>

        {/* Nav Links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          <Link
            to="/internships"
            className={`text-sm font-semibold transition ${
              pathname === "/internships"
                ? "text-sky-600"
                : "text-slate-700 hover:text-sky-600"
            }`}
          >
            Internships
          </Link>
          <Link
            to="/#how-it-works"
            className="text-sm font-semibold text-slate-700 transition hover:text-sky-600"
          >
            How It Works
          </Link>
          {user && (
            <Link
              to={dashboardHref}
              className={`text-sm font-semibold transition ${
                pathname === dashboardHref
                  ? "text-sky-600"
                  : "text-slate-700 hover:text-sky-600"
              }`}
            >
              {dashboardLabel}
            </Link>
          )}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to={dashboardHref}
                className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100"
              >
                <UserCheck className="h-3.5 w-3.5" />
                {user.name}
                <span className="rounded bg-white px-1.5 py-0.5 text-[10px] uppercase text-sky-600">
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg border border-sky-600 px-4 py-1.5 text-sm font-semibold text-sky-600 transition hover:bg-sky-50"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-sky-600 px-4 py-1.5 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-700"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2.5">
            <Link
              to="/internships"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Internships
            </Link>
            {user ? (
              <>
                <Link
                  to={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-50"
                >
                  {dashboardLabel}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-600"
                >
                  Logout ({user.name})
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-sky-600 py-2 text-center text-sm font-semibold text-sky-600"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-sky-600 py-2 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

