import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Globe, LogOut, Menu, UserCheck, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const dashboardHref =
    user?.role === "company"
      ? "/company/dashboard"
      : user?.role === "admin"
        ? "/admin/dashboard"
        : "/student/dashboard";

  const dashboardLabel =
    user?.role === "company"
      ? "Company Dashboard"
      : user?.role === "admin"
        ? "Admin Overview"
        : "My Applications";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Globe className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-bold leading-tight tracking-tight">
              Global Interns
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Virtual Internship Platform
            </span>
          </div>
        </Link>

        {/* Nav links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          <Link
            to="/#browse-internships"
            className="text-sm font-medium text-slate-600 transition hover:text-indigo-600"
          >
            Browse Internships
          </Link>
          <Link
            to="/#how-it-works"
            className="text-sm font-medium text-slate-600 transition hover:text-indigo-600"
          >
            How It Works
          </Link>
          {user && (
            <Link
              to={dashboardHref}
              className={`text-sm font-medium transition ${
                pathname === dashboardHref
                  ? "font-semibold text-indigo-600"
                  : "text-slate-600 hover:text-indigo-600"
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
                className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                <UserCheck className="h-3.5 w-3.5" />
                {user.name} ({user.role})
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-xs font-medium text-slate-500 underline-offset-4 hover:text-slate-800 hover:underline"
              >
                Company / Admin Login
              </Link>
              <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                to="/login"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                Register as Learner
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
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
          <div className="flex flex-col gap-3">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Browse Internships
            </Link>
            {user ? (
              <>
                <Link
                  to={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
                >
                  {dashboardLabel}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-600"
                >
                  Sign Out ({user.name})
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-indigo-600 py-2 text-center text-sm font-semibold text-white"
              >
                Login / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
