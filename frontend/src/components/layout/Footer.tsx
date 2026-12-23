import { Link } from "react-router-dom";
import { Globe } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="flex items-center gap-2.5 text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-white">
              <Globe className="h-4 w-4" />
            </span>
            <span className="text-sm font-bold tracking-tight">
              Global Interns
            </span>
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300"
          >
            <Link to="/internships" className="hover:text-white">
              Browse Internships
            </Link>
            <Link to="/register" className="hover:text-white">
              Register as Student
            </Link>
            <Link to="/register?role=company" className="hover:text-white">
              Hire Interns (Company)
            </Link>
            <Link to="/admin/login" className="text-slate-400 hover:text-white">
              Admin Login
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-800 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-400">
            Global Interns — Structured Virtual Internship Platform (Prototype).
          </p>
          <p className="text-xs text-slate-500">
            React (Vite) + Nuxt 3 Headless REST API + Supabase
          </p>
        </div>
      </div>
    </footer>
  );
}

