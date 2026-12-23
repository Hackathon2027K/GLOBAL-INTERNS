import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Search,
  ShieldCheck,
} from "lucide-react";
import { InternshipCard } from "../../components/internships/InternshipCard";
import { Footer } from "../../components/layout/Footer";
import { Navbar } from "../../components/layout/Navbar";
import { api } from "../../services/api";
import type { Internship } from "../../types";

const CATEGORIES = [
  "All",
  "React",
  "TypeScript",
  "Python",
  "UI/UX",
  "PostgreSQL",
];

const STEPS = [
  {
    step: "01",
    title: "Register & Apply",
    desc: "Create your student profile and apply with your resume link, bio/skills, GitHub, and portfolio.",
    icon: FileText,
  },
  {
    step: "02",
    title: "Company Selection",
    desc: "Admin-approved partner companies review your application and select candidates.",
    icon: ClipboardCheck,
  },
  {
    step: "03",
    title: "Accept Offer & Terms",
    desc: "Once selected, accept the partner offer and terms to become officially Enrolled.",
    icon: ShieldCheck,
  },
  {
    step: "04",
    title: "Complete & Get Reviewed",
    desc: "Finish your virtual internship and receive a verified Company Performance Review.",
    icon: Award,
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.listInternships("", category).then((res) => {
      if (!active) return;
      if (res.success && res.data) setInternships(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [category]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    navigate(
      query.trim()
        ? `/internships?q=${encodeURIComponent(query.trim())}`
        : "/internships"
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Internshala-inspired clean hero */}
        <section className="border-b border-slate-200 bg-gradient-to-b from-sky-50/70 via-white to-white py-14 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Make your dream career a reality with{" "}
              <span className="text-sky-600">Virtual Internships</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600">
              Apply to structured, 100% remote internships from Admin-approved
              companies. Get selected, accept your offer, and earn a verified
              Performance Review.
            </p>

            <form
              onSubmit={handleSearch}
              className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-xl border border-slate-300 bg-white p-2 shadow-sm sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by role, skill (React, Python), or company..."
                  className="w-full rounded-lg py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-sky-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-sky-700"
              >
                Explore Internships
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                100% Verified Companies
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Work from Home / Remote
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Zero Application Fee
              </span>
            </div>
          </div>
        </section>

        {/* Latest Internships (Internshala Category Pills + Grid) */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Latest virtual internships on Global Interns
            </h2>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Popular Skills:
              </span>
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-sky-600 bg-sky-600 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:border-sky-500 hover:text-sky-600"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-60 animate-pulse rounded-xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {internships.map((item) => (
                <InternshipCard key={item.id} internship={item} />
              ))}
            </div>
          )}

          <div className="mt-8 text-center">
            <Link
              to="/internships"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-600 px-5 py-2.5 text-sm font-bold text-sky-600 transition hover:bg-sky-50"
            >
              View all internships
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-t border-slate-200 bg-white py-14"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
                How It Works
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                Simple 4-Step Internship Journey
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.step}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-400">
                        STEP {s.step}
                      </span>
                    </div>
                    <h3 className="mt-4 text-sm font-bold text-slate-900">
                      {s.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {s.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

