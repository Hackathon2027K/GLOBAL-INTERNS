import { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Filter,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Footer } from "../components/Footer";
import { InternshipCard } from "../components/InternshipCard";
import { Navbar } from "../components/Navbar";
import { api } from "../services/api";
import type { Internship } from "../types";

const STEPS = [
  {
    number: "01",
    title: "1. Apply",
    description:
      "Submit your resume link, short bio/skills, GitHub link, and portfolio links to open virtual internships.",
    icon: FileText,
    badgeClass: "bg-indigo-50 text-indigo-600 ring-indigo-100",
  },
  {
    number: "02",
    title: "2. Company Selection",
    description:
      "Admin-approved companies review your application and mark candidates Selected or Rejected.",
    icon: ClipboardCheck,
    badgeClass: "bg-sky-50 text-sky-600 ring-sky-100",
  },
  {
    number: "03",
    title: "3. Accept Offer & Terms",
    description:
      "Selected students click Accept Offer & Terms to confirm enrolment and begin weekly milestones.",
    icon: ShieldCheck,
    badgeClass: "bg-amber-50 text-amber-600 ring-amber-100",
  },
  {
    number: "04",
    title: "4. Milestones & Final Review",
    description:
      "Submit weekly milestone updates for company verification and receive your Final Performance Review.",
    icon: Award,
    badgeClass: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  },
];

const POPULAR_SKILLS = [
  "All",
  "React",
  "TypeScript",
  "Python",
  "UI/UX",
  "PostgreSQL",
];

export function HomePage() {
  const [query, setQuery] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("All");
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.listInternships(query, selectedSkill).then((res) => {
      if (!active) return;
      if (res.success && res.data) {
        setInternships(res.data);
        setError(null);
      } else {
        setError(res.error || "Failed to load internships.");
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [query, selectedSkill]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const el = document.getElementById("browse-internships");
    el?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-white via-indigo-50/35 to-slate-50 py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3.5 py-1 text-xs font-semibold text-indigo-700 shadow-2xs">
                <Sparkles className="h-3.5 w-3.5" />
                100% Virtual · Admin-Approved Companies · Weekly Milestones
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Find &amp; Apply for Structured Virtual Internships
              </h1>

              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Apply to mentor-guided remote cohorts hosted by admin-approved
                companies. Accept your offer and terms once selected, submit
                weekly milestones, and earn a verified Performance Review.
              </p>

              <form
                onSubmit={handleSearchSubmit}
                className="mx-auto mt-8 flex max-w-2xl flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-md sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Role, skill, or partner name"
                    aria-label="Search internships by role, skill, or partner name"
                    className="w-full rounded-xl bg-transparent py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                >
                  Explore Internships
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Admin-approved companies
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Weekly verified milestones
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Company Performance Review
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-slate-200/80 bg-white py-14 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                How It Works
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                From application to Final Performance Review in 4 clear steps
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="flex flex-col rounded-2xl border border-slate-200/90 bg-slate-50/50 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ring-4 ${step.badgeClass}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-400">
                        STEP {step.number}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Open Internships Grid */}
        <section id="browse-internships" className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  Open Virtual Opportunities
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Featured Virtual Internships
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <Filter className="h-3.5 w-3.5" />
                  Skill:
                </span>
                {POPULAR_SKILLS.map((skill) => {
                  const active = selectedSkill === skill;
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => setSelectedSkill(skill)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        active
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900">
                {error} Make sure the Nuxt 3 backend is running on{" "}
                <code className="font-mono">http://localhost:3000</code>.
              </div>
            )}

            {loading ? (
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
                  />
                ))}
              </div>
            ) : internships.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <p className="text-sm text-slate-600">
                  No open virtual internships match your search.
                </p>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {internships.map((internship) => (
                  <InternshipCard key={internship.id} internship={internship} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
