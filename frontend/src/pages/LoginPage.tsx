import { useNavigate } from "react-router-dom";
import { Building2, GraduationCap, ShieldCheck } from "lucide-react";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import type { UserRole } from "../types";

export function LoginPage() {
  const { loginAs } = useAuth();
  const navigate = useNavigate();

  async function handleRoleLogin(role: UserRole) {
    await loginAs(role);
    if (role === "student") navigate("/student/dashboard");
    else if (role === "company") navigate("/company/dashboard");
    else navigate("/admin/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Sign in to Global Interns
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Select a role to obtain a JWT token from `/api/v1/auth/login`.
          </p>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => handleRoleLogin("student")}
              className="flex w-full items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-left transition hover:bg-indigo-100"
            >
              <GraduationCap className="h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Student (Intern)
                </p>
                <p className="text-xs text-slate-600">
                  Apply, accept offers, submit weekly milestones
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleRoleLogin("company")}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:bg-slate-50"
            >
              <Building2 className="h-5 w-5 text-emerald-600" />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Company (Partner)
                </p>
                <p className="text-xs text-slate-600">
                  Post internships, select/reject, verify milestones, review
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleRoleLogin("admin")}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:bg-slate-50"
            >
              <ShieldCheck className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm font-bold text-slate-900">Admin</p>
                <p className="text-xs text-slate-600">
                  Approve new company accounts
                </p>
              </div>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

