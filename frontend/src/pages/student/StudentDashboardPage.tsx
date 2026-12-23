import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, CheckCircle2, Star } from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { Navbar } from "../../components/layout/Navbar";
import { api } from "../../services/api";
import type { Application } from "../../types";

export function StudentDashboardPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const res = await api.listApplications();
    if (res.success && res.data) setApplications(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAcceptOffer(id: string) {
    const res = await api.acceptOffer(id);
    if (res.success) {
      setMessage("Offer & terms accepted! You are now Enrolled.");
      load();
    } else {
      setMessage(res.error);
    }
  }

  const counts = {
    submitted: applications.filter((a) => a.status === "submitted").length,
    selected: applications.filter((a) => a.status === "selected").length,
    enrolled: applications.filter((a) => a.status === "enrolled").length,
    completed: applications.filter((a) => a.status === "completed").length,
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              My Applications
            </h1>
            <p className="mt-0.5 text-sm text-slate-600">
              Track your applications, accept offers, and view company reviews.
            </p>
          </div>
          <Link
            to="/internships"
            className="inline-flex rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700"
          >
            Browse Internships
          </Link>
        </div>

        {/* Summary Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-2xl font-extrabold text-slate-900">
              {counts.submitted}
            </p>
            <p className="text-xs font-medium text-slate-500">Submitted</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <p className="text-2xl font-extrabold text-amber-800">
              {counts.selected}
            </p>
            <p className="text-xs font-semibold text-amber-700">
              Selected (Action Needed)
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <p className="text-2xl font-extrabold text-emerald-800">
              {counts.enrolled}
            </p>
            <p className="text-xs font-semibold text-emerald-700">Enrolled</p>
          </div>
          <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4">
            <p className="text-2xl font-extrabold text-sky-800">
              {counts.completed}
            </p>
            <p className="text-xs font-semibold text-sky-700">Completed</p>
          </div>
        </div>

        {message && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
            {message}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {applications.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              You haven&apos;t applied to any virtual internships yet.
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      {app.internshipTitle}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {app.companyName} · {app.duration} · Applied{" "}
                      {app.submittedAt}
                    </p>
                  </div>
                  <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold uppercase text-sky-700">
                    {app.status}
                  </span>
                </div>

                {app.status === "selected" && (
                  <div className="mt-4 flex flex-col gap-2 border-t border-amber-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs font-semibold text-amber-900">
                      Congratulations! Click Accept Offer &amp; Terms to enroll.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleAcceptOffer(app.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Accept Offer &amp; Terms
                    </button>
                  </div>
                )}

                {app.review && (
                  <div className="mt-4 rounded-xl border border-sky-100 bg-sky-50/50 p-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-900">
                        <Award className="h-4 w-4 text-sky-600" />
                        Final Performance Review ({app.review.completionStatus})
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        {Array.from({ length: app.review.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-500"
                          />
                        ))}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-700">
                      &ldquo;{app.review.comment}&rdquo;
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      — {app.review.reviewerName} ({app.review.createdAt})
                    </p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

