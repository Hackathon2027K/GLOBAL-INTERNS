import { Link } from "react-router-dom";
import { Globe } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Globe className="h-4 w-4" />
            </span>
            <span className="text-sm font-bold tracking-tight text-slate-900">
              Global Interns
            </span>
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600"
          >
            <a href="#how-it-works" className="transition hover:text-indigo-600">
              About Global Interns
            </a>
            <a href="#how-it-works" className="transition hover:text-indigo-600">
              Terms &amp; Policies
            </a>
            <Link to="/login" className="transition hover:text-indigo-600">
              Company Portal
            </Link>
            <a
              href="mailto:support@globalinterns.example"
              className="transition hover:text-indigo-600"
            >
              Contact
            </a>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Global Interns — Proposed Virtual Internship Platform (Prototype).
          </p>
          <p className="text-xs text-slate-400">
            React (Vite) + Nuxt 3 Headless REST API + Supabase
          </p>
        </div>
      </div>
    </footer>
  );
}

