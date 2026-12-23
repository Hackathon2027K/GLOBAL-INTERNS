import { useEffect, useState } from "react";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { Navbar } from "../../components/layout/Navbar";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import type { Application } from "../../types";

export function CompanyDashboardPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("8 Weeks");
  const [skillsText, setSkillsText] = useState("React, TypeScript");
  const [description, setDescription] = useState("");
  const [termsText, setTermsText] = useState(
    "Commit 12 hours per week across the virtual internship."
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

  const isApproved = user?.approvalStatus === "approved";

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
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Employer Dashboard
        </h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Post virtual internships, select interns, and submit performance
          reviews.
        </p>

        {!isApproved && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">
                Account Status:{" "}
                <span className="uppercase">
                  {user?.approvalStatus || "pending"}
                </span>
              </p>
              <p className="mt-0.5">
                An Admin must approve your company account before you can post
                new virtual internships.
              </p>
            </div>
          </div>
        )}

        {message && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
            {message}
          </div>
        )}

        <form
          onSubmit={handlePostInternship}
          className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
        >
          <h2 className="text-sm font-bold text-slate-900">
            Post New Virtual Internship
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              disabled={!isApproved}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Internship Title"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-100"
            />
            <input
              type="text"
              required
              disabled={!isApproved}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Duration (e.g., 8 Weeks)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-100"
            />
            <input
              type="text"
              disabled={!isApproved}
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Skills (comma-separated)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-100"
            />
          </div>
          <textarea
            required
            disabled={!isApproved}
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Role description..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-100"
          />
          <textarea
            disabled={!isApproved}
            rows={2}
            value={termsText}
            onChange={(e) => setTermsText(e.target.value)}
            placeholder="Internship terms..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-100"
          />
          <button
            type="submit"
            disabled={!isApproved}
            className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-50"
          >
            Post Virtual Internship
          </button>
        </form>

        <div className="mt-8 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">
            Applicants ({applications.length})
          </h2>
          {applications.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
              No student applications received yet.
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {app.studentName} — {app.internshipTitle}
                    </p>
                    <p className="text-xs text-slate-500">
                      {app.studentEmail} · Status:{" "}
                      <strong className="uppercase text-sky-700">
                        {app.status}
                      </strong>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs">
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-sky-600 hover:underline"
                      >
                        Resume <ExternalLink className="h-3 w-3" />
                      </a>
                      {app.githubUrl && (
                        <a
                          href={app.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:underline"
                        >
                          GitHub <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDecision(app.id, "selected")}
                      className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Select
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision(app.id, "rejected")}
                      className="rounded-lg border border-rose-200 px-3.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                    >
                      Reject
                    </button>
                  </div>
                </div>

                {app.status === "enrolled" && !app.review && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    <p className="text-xs font-bold text-slate-700">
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
                        className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-sky-600"
                      >
                        Submit Review
                      </button>
                    </div>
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

