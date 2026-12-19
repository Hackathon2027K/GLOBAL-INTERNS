import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Send } from "lucide-react";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import type { Internship } from "../types";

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
    setError(null);
    const res = await api.submitApplication({
      internshipId: id,
      resumeUrl,
      bio,
      skills: internship?.skills ?? [],
      githubUrl: githubUrl || undefined,
      portfolioUrls: portfolioUrl ? [portfolioUrl] : [],
    });
    if (res.success) {
      setSubmitted(true);
    } else {
      setError(res.error || "Unable to submit application.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>

        {internship && (
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <p className="text-xs font-semibold text-indigo-600">
              {internship.companyName} · {internship.duration} ·{" "}
              {internship.mode}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {internship.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {internship.description}
            </p>

            {internship.terms.length > 0 && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Internship Terms
                </h2>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                  {internship.terms.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <hr className="my-6 border-slate-200" />

            {!user || user.role !== "student" ? (
              <Link
                to="/login"
                className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Sign in as Student to Apply
              </Link>
            ) : submitted ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
                Application submitted! Track it in your{" "}
                <Link to="/student/dashboard" className="underline">
                  Student Dashboard
                </Link>
                .
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-3">
                <h2 className="text-sm font-bold text-slate-900">
                  Apply for this Virtual Internship
                </h2>
                <input
                  type="url"
                  required
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                  placeholder="Resume Link (Google Drive / PDF URL) *"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <textarea
                  required
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Short bio & relevant skills *"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="GitHub Link (Optional)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="Other Portfolio Link (Optional)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                {error && (
                  <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  Submit Application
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
