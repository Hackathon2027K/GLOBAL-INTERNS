import { useEffect, useState } from "react";
import { Award, Briefcase, Building2, CheckCircle2, Users } from "lucide-react";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { api } from "../services/api";
import type { AdminOverview } from "../types";

export function AdminDashboard() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);

  async function load() {
    const res = await api.getAdminOverview();
    if (res.success && res.data) setOverview(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleApprove(id: string) {
    const res = await api.approveCompany(id);
    if (res.success) load();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          Admin Overview
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Platform Metrics &amp; Company Approvals
        </h1>

        {overview && (
          <>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <Users className="h-4 w-4 text-indigo-600" />
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {overview.counts.students}
                </p>
                <p className="text-xs text-slate-500">Students</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <Building2 className="h-4 w-4 text-emerald-600" />
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {overview.counts.companies}
                </p>
                <p className="text-xs text-slate-500">Companies</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <Briefcase className="h-4 w-4 text-sky-600" />
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {overview.counts.activeInternships}
                </p>
                <p className="text-xs text-slate-500">Active Internships</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <Award className="h-4 w-4 text-amber-600" />
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {overview.counts.completedInternships}
                </p>
                <p className="text-xs text-slate-500">Completed</p>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">
                Company Accounts
              </h2>
              {overview.companies.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {c.name} ({c.sector})
                    </p>
                    <p className="text-xs text-slate-500">{c.email}</p>
                  </div>
                  {c.approved ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approved
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleApprove(c.id)}
                      className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Approve Company
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
