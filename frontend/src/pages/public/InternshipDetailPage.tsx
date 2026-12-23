import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Home,
  Send,
  TrendingUp,
} from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { Navbar } from "../../components/layout/Navbar";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import type { Internship } from "../../types";

export function InternshipDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [internship, setInternship] = useState<Internship | null>(null);
  const [resumeUrl, setResumeUrl] = useState("");
  const [bio, setBio] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      api.getInternship(id).then((res) => {
        if (res.success && res.data) setInternship(res.data);
      });
    }
  }, [id]);

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    setSubmitting(true);
    setError(null);
    const res = await api.submitApplication({
      internshipId: id,
      resumeUrl,
      bio,
      skills: internship?.skills ?? [],
      githubUrl: githubUrl || undefined,
      portfolioUrls: portfolioUrl ? [portfolioUrl] : [],
    });
    setSubmitting(false);
    if (res.success) {
      setSubmitted(true);
    } else {
      setError(res.error || "Unable to submit application.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        <Link
          to="/internships"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Internships
        </Link>

        {internship && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
            <span className="inline-flex items-center gap-1 rounded border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
              <TrendingUp className="h-3 w-3" />
              Actively hiring
            </span>

            <div className="mt-3 flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  {internship.title}
                </h1>
                <p className="mt-0.5 text-sm font-semibold text-slate-500">
                  {internship.companyName} · {internship.companySector}
                </p>
              </div>
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${internship.companyAccent}`}
              >
                {internship.companyInitials}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-5 border-y border-slate-100 py-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Home className="h-4 w-4 text-slate-400" />
                Work from home ({internship.mode})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-400" />
                Duration: {internship.duration}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-slate-400" />
                Apply by {internship.deadline}
              </span>
            </div>

            <div className="mt-6 space-y-5 text-sm text-slate-700">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  About the internship
                </h2>
                <p className="mt-1.5 leading-relaxed text-slate-600">
                  {internship.description}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Skill(s) required
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {internship.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Who can apply
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {internship.eligibility}
                </p>
              </div>

              {internship.terms.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Internship Terms
                  </h2>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                    {internship.terms.map((t) => (
                      <li key={t} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <hr className="my-7 border-slate-200" />

            {!user ? (
              <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-6 text-center">
                <p className="text-sm font-bold text-slate-900">
                  Ready to apply for this virtual internship?
                </p>
                <div className="mt-3 flex justify-center gap-3">
                  <Link
                    to="/login"
                    className="rounded-lg bg-sky-600 px-5 py-2 text-xs font-bold text-white hover:bg-sky-700"
                  >
                    Login as Student
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-lg border border-sky-600 bg-white px-5 py-2 text-xs font-bold text-sky-600 hover:bg-sky-50"
                  >
                    Register Now
                  </Link>
                </div>
              </div>
            ) : user.role !== "student" ? (
              <p className="text-xs font-medium text-slate-500">
                Logged in as <strong>{user.role}</strong>. Switch to a Student
                account to submit applications.
              </p>
            ) : submitted ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
                <p className="mt-2 text-sm font-bold text-emerald-900">
                  Application Submitted!
                </p>
                <Link
                  to="/student/dashboard"
                  className="mt-3 inline-flex rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  Track in My Applications
                </Link>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-3.5">
                <h2 className="text-base font-bold text-slate-900">
                  Apply Now
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Resume Link (Google Drive / PDF URL) *
                  </label>
                  <input
                    type="url"
                    required
                    value={resumeUrl}
                    onChange={(e) => setResumeUrl(e.target.value)}
                    placeholder="https://drive.google.com/file/d/..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Short Bio &amp; Relevant Skills *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Why should you be hired for this role?"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      GitHub Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Other Portfolio Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://your-portfolio.com"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
                {error && (
                  <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-700 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? "Submitting..." : "Submit Application"}
                </button>
              </form>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

