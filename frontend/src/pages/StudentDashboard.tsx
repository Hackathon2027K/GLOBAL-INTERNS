import { useEffect, useState } from "react";
import { Award, CheckCircle2, Send, Star } from "lucide-react";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { api } from "../services/api";
import type { Application } from "../types";

export function StudentDashboard() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>(
    {}
  );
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
      setMessage("Offer & terms accepted! Status updated to Enrolled.");
      load();
    } else {
      setMessage(res.error);
    }
  }

  async function handleSubmitMilestone(applicationId: string) {
    const summary = milestoneInputs[applicationId]?.trim();
    if (!summary) return;

    const res = await api.submitMilestone({ applicationId, summary });
    if (res.success) {
      setMilestoneInputs((prev) => ({ ...prev, [applicationId]: "" }));
      setMessage("Weekly milestone submitted for company verification.");
      load();
    } else {
      setMessage(res.error);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          Student Dashboard
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          My Applications, Milestones &amp; Reviews
        </h1>

        {message && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
            {message}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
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
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase text-indigo-700">
                  {app.status}
                </span>
              </div>

              {app.status === "selected" && (
                <div className="mt-4 flex flex-col gap-2 border-t border-amber-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs font-medium text-amber-900">
                    Selected! Click Accept Offer &amp; Terms to become Enrolled.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleAcceptOffer(app.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Accept Offer &amp; Terms
                  </button>
                </div>
              )}

              {app.milestones && app.milestones.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold text-slate-700">
                    Weekly Milestone Updates
                  </p>
                  {app.milestones.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span>
                        <strong>Week {m.weekNumber}:</strong> {m.summary}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          m.verifiedByCompany
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {m.verifiedByCompany ? "Verified" : "Pending Verification"}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {app.status === "enrolled" && (
                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
                  <input
                    type="text"
                    value={milestoneInputs[app.id] ?? ""}
                    onChange={(e) =>
                      setMilestoneInputs((prev) => ({
                        ...prev,
                        [app.id]: e.target.value,
                      }))
                    }
                    placeholder="Post weekly milestone update..."
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleSubmitMilestone(app.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Post Milestone
                  </button>
                </div>
              )}

              {app.review && (
                <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-900">
                      <Award className="h-4 w-4 text-indigo-600" />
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
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
