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
import { AlertBanner } from "../../components/ui/AlertBanner";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import type { Application, Internship } from "../../types";

export function InternshipDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [internship, setInternship] = useState<Internship | null>(null);
  const [existingApp, setExistingApp] = useState<Application | null>(null);
  const [uploadedResumeRef, setUploadedResumeRef] = useState<string | null>(
    null
  );
  const [useUploadedPdf, setUseUploadedPdf] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [resumeUrl, setResumeUrl] = useState("");
  const [bio, setBio] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setLoadError(null);

    Promise.all([
      api.getInternship(id),
      user?.role === "intern" ? api.listApplications() : Promise.resolve(null),
      user?.role === "intern" ? api.getInternProfile() : Promise.resolve(null),
    ]).then(([intRes, appsRes, profRes]) => {
      if (!active) return;
      if (intRes.success && intRes.data) {
        setInternship(intRes.data);
      } else {
        setLoadError(
          intRes.error || "This internship opportunity is not available."
        );
      }
      if (appsRes && appsRes.success && appsRes.data) {
        const found = appsRes.data.find((a) => a.internshipId === id) ?? null;
        setExistingApp(found);
      }
      if (profRes && profRes.success && profRes.data) {
        const p = profRes.data;
        if (p.resumePath) {
          const ref = `storage://resumes/${p.resumePath}`;
          setUploadedResumeRef(ref);
          setUseUploadedPdf(true);
        } else if (p.resumeUrl) {
          setResumeUrl(p.resumeUrl);
        }
        if (p.githubUrl) setGithubUrl(p.githubUrl);
        if (p.portfolioUrl) setPortfolioUrl(p.portfolioUrl);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [id, user?.role]);

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    const finalResume =
      useUploadedPdf && uploadedResumeRef ? uploadedResumeRef : resumeUrl.trim();
    if (!finalResume) {
      setError("Please upload a PDF resume in your Profile or enter a Resume URL.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await api.submitApplication({
      internshipId: id,
      resumeUrl: finalResume,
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
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        <Link
          to="/internships"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Internships
        </Link>

        {loading && (
          <div className="mt-4 h-72 animate-pulse rounded-xl border border-zinc-200 bg-white" />
        )}

        {!loading && loadError && (
          <AlertBanner
            className="mt-4"
            alert={{
              variant: "danger",
              title: "Internship Unavailable",
              message: loadError,
            }}
          />
        )}

        {!loading && internship && (
          <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-2xs sm:p-8">
            <span className="inline-flex items-center gap-1 rounded border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
              <TrendingUp className="h-3 w-3" />
              Actively hiring
            </span>

            <div className="mt-3 flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-zinc-900">
                  {internship.title}
                </h1>
                <p className="mt-0.5 text-sm font-semibold text-zinc-500">
                  {internship.partnerName} · {internship.partnerSector}
                </p>
              </div>
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${internship.partnerAccent}`}
              >
                {internship.partnerInitials}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-5 border-y border-zinc-100 py-4 text-xs text-zinc-600">
              <span className="inline-flex items-center gap-1.5">
                <Home className="h-4 w-4 text-zinc-400" />
                Work from home ({internship.mode})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-zinc-400" />
                Duration: {internship.duration}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-zinc-400" />
                Apply by {internship.deadline}
              </span>
            </div>

            <div className="mt-6 space-y-5 text-sm text-zinc-700">
              <div>
                <h2 className="text-sm font-bold text-zinc-900">
                  About the internship
                </h2>
                <p className="mt-1.5 leading-relaxed text-zinc-600">
                  {internship.description}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-bold text-zinc-900">
                  Skill(s) required
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {internship.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-bold text-zinc-900">
                  Who can apply
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  {internship.eligibility}
                </p>
              </div>

              {internship.terms.length > 0 && (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Partner Terms
                  </h2>
                  <ul className="mt-2 space-y-1.5 text-xs text-zinc-600">
                    {internship.terms.map((t) => (
                      <li key={t} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <hr className="my-7 border-zinc-200" />

            {!user ? (
              <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-6 text-center">
                <p className="text-sm font-bold text-zinc-900">
                  Ready to apply for this virtual internship?
                </p>
                <div className="mt-3 flex justify-center gap-3">
                  <Link
                    to="/login"
                    className="rounded-lg bg-teal-700 px-5 py-2 text-xs font-bold text-white hover:bg-teal-800"
                  >
                    Login as Intern
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-lg border border-teal-700 bg-white px-5 py-2 text-xs font-bold text-teal-700 hover:bg-teal-50"
                  >
                    Register Now
                  </Link>
                </div>
              </div>
            ) : user.role !== "intern" ? (
              <AlertBanner
                alert={{
                  variant: "warning",
                  title: `Signed in as ${user.role}`,
                  message:
                    "Switch to an Intern account to submit applications for virtual internships.",
                }}
              />
            ) : existingApp ? (
              <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-5">
                <p className="text-sm font-bold text-teal-950">
                  You have already applied to this internship
                </p>
                <p className="mt-1 text-xs text-teal-900">
                  Current application status:{" "}
                  <strong className="uppercase">{existingApp.status}</strong>{" "}
                  (submitted {existingApp.submittedAt}).
                </p>
                <Link
                  to="/intern/dashboard"
                  className="mt-3 inline-flex rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
                >
                  Open Intern Workspace
                </Link>
              </div>
            ) : submitted ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
                <p className="mt-2 text-sm font-bold text-emerald-900">
                  Application Submitted!
                </p>
                <Link
                  to="/intern/dashboard"
                  className="mt-3 inline-flex rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  Track in My Applications
                </Link>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-3.5">
                <h2 className="text-base font-bold text-zinc-900">
                  Apply Now
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Resume *
                  </label>
                  {uploadedResumeRef && useUploadedPdf ? (
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        Using your uploaded private PDF resume from Profile
                      </span>
                      <button
                        type="button"
                        onClick={() => setUseUploadedPdf(false)}
                        className="font-bold text-teal-800 underline"
                      >
                        Use external URL instead
                      </button>
                    </div>
                  ) : (
                    <>
                      <input
                        type="url"
                        required
                        value={resumeUrl}
                        onChange={(e) => setResumeUrl(e.target.value)}
                        placeholder="https://drive.google.com/file/d/..."
                        className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                      />
                      {uploadedResumeRef && (
                        <button
                          type="button"
                          onClick={() => setUseUploadedPdf(true)}
                          className="mt-1 text-xs font-semibold text-teal-700 hover:underline"
                        >
                          Switch back to uploaded private PDF resume
                        </button>
                      )}
                    </>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Short Bio &amp; Relevant Skills *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Why should you be hired for this role?"
                    className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      GitHub Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Other Portfolio Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://your-portfolio.com"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>
                {error && (
                  <AlertBanner
                    alert={{
                      variant: "danger",
                      title: "Application Error",
                      message: error,
                    }}
                  />
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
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
