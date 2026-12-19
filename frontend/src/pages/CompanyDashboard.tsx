import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { api } from "../services/api";
import type { Application } from "../types";

export function CompanyDashboard() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("8 Weeks");
  const [skillsText, setSkillsText] = useState("React, TypeScript");
  const [description, setDescription] = useState("");
  const [termsText, setTermsText] = useState(
    "Commit 12 hours per week and submit weekly milestone updates."
  );
  const [reviewComments, setReviewComments] = useState<Record<string, string>>(
    {}
  );
  const [reviewRatings, setReviewRatings] = useState<Record<string, number>>(
    {}
  );
  const [reviewStatuses, setReviewStatuses] = useState<
    Record<string, "Completed" | "Not Completed">
  >({});
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const res = await api.listApplications();
    if (res.success && res.data) setApplications(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handlePostInternship(e: React.FormEvent) {
    e.preventDefault();
    const res = await api.createInternship({
      title,
      duration,
      skills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      eligibility: "Open to qualified learners.",
      description,
      terms: termsText
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    if (res.success) {
      setTitle("");
      setDescription("");
      setMessage("Virtual internship posted successfully!");
    } else {
      setMessage(res.error);
    }
  }

  async function handleDecision(id: string, decision: "selected" | "rejected") {
    const res = await api.decideApplication(id, decision);
    if (res.success) {
      setMessage(`Applicant marked as ${decision}.`);
      load();
    }
  }

  async function handleVerifyMilestone(milestoneId: string) {
    const res = await api.verifyMilestone(milestoneId);
    if (res.success) {
      setMessage("Milestone verified.");
      load();
    }
  }

  async function handleSubmitReview(applicationId: string) {
    const comment = reviewComments[applicationId]?.trim();
    if (!comment) return;
    const res = await api.submitReview({
      applicationId,
      rating: reviewRatings[applicationId] ?? 5,
      comment,
      completionStatus: reviewStatuses[applicationId] ?? "Completed",
    });
    if (res.success) {
      setMessage("Final Performance Review submitted!");
      load();
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          Company Dashboard
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Post Internships, Review Applicants &amp; Verify Milestones
        </h1>

        {message && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
            {message}
          </div>
        )}

        <form
          onSubmit={handlePostInternship}
          className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-sm font-bold text-slate-900">
            Post New Virtual Internship
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Internship Title"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Duration (e.g., 8 Weeks)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Skills (comma-separated)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <textarea
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Role description..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <textarea
            rows={2}
            value={termsText}
            onChange={(e) => setTermsText(e.target.value)}
            placeholder="Internship terms..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Post Virtual Internship
          </button>
        </form>

        <div className="mt-8 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">
            Applicants &amp; Enrolled Interns
          </h2>
          {applications.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {app.studentName} — {app.internshipTitle}
                  </p>
                  <p className="text-xs text-slate-500">
                    {app.studentEmail} · Status:{" "}
                    <strong className="uppercase">{app.status}</strong>
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleDecision(app.id, "selected")}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Select
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision(app.id, "rejected")}
                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    Reject
                  </button>
                </div>
              </div>

              {app.milestones && app.milestones.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Submitted Weekly Milestones
                  </p>
                  {app.milestones.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span>
                        <strong>Week {m.weekNumber}:</strong> {m.summary}
                      </span>
                      {m.verifiedByCompany ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleVerifyMilestone(m.id)}
                          className="rounded bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-700"
                        >
                          Verify Milestone
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {app.status === "enrolled" && !app.review && (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Submit Final Performance Review
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={reviewRatings[app.id] ?? 5}
                      onChange={(e) =>
                        setReviewRatings((p) => ({
                          ...p,
                          [app.id]: Number(e.target.value),
                        }))
                      }
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r} Stars
                        </option>
                      ))}
                    </select>
                    <select
                      value={reviewStatuses[app.id] ?? "Completed"}
                      onChange={(e) =>
                        setReviewStatuses((p) => ({
                          ...p,
                          [app.id]: e.target.value as
                            | "Completed"
                            | "Not Completed",
                        }))
                      }
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    >
                      <option value="Completed">Completed</option>
                      <option value="Not Completed">Not Completed</option>
                    </select>
                    <input
                      type="text"
                      value={reviewComments[app.id] ?? ""}
                      onChange={(e) =>
                        setReviewComments((p) => ({
                          ...p,
                          [app.id]: e.target.value,
                        }))
                      }
                      placeholder="Short feedback comment..."
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleSubmitReview(app.id)}
                      className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600"
                    >
                      Submit Review
                    </button>
                  </div>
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
