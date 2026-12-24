import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, RotateCcw, Search } from "lucide-react";
import { InternshipCard } from "../../components/internships/InternshipCard";
import { Footer } from "../../components/layout/Footer";
import { Navbar } from "../../components/layout/Navbar";
import { AlertBanner } from "../../components/ui/AlertBanner";
import { api } from "../../services/api";
import type { Internship } from "../../types";

const SKILLS = ["All", "React", "TypeScript", "Python", "SQL", "UI/UX", "PostgreSQL"];

export function BrowseInternshipsPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [skill, setSkill] = useState("All");
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api.listInternships(query, skill).then((res) => {
      if (!active) return;
      if (res.success && res.data) {
        setInternships(res.data);
      } else if (res.error) {
        setError(res.error);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [query, skill]);

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Virtual Internships ({internships.length})
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Work from home opportunities from Admin-approved partners.
          </p>
        </div>

        {/* Internshala-style Sidebar Filter + Listings */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          <aside className="h-fit rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-zinc-900">
                <Filter className="h-4 w-4 text-teal-700" />
                Filters
              </span>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSkill("All");
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Clear all
              </button>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-zinc-700">
                Search Profile / Partner
              </label>
              <div className="relative mt-1.5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. Frontend, NovaPay"
                  className="w-full rounded-lg border border-zinc-300 py-2 pl-8 pr-3 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold text-zinc-700">Skill</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SKILLS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSkill(s)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                      skill === s
                        ? "border-teal-700 bg-teal-700 text-white"
                        : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-teal-500"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div className="lg:col-span-3">
            {error && (
              <AlertBanner
                className="mb-4"
                alert={{
                  variant: "danger",
                  title: "Failed to load internships",
                  message: error,
                }}
              />
            )}
            {loading ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-56 animate-pulse rounded-xl border border-zinc-200 bg-white"
                  />
                ))}
              </div>
            ) : internships.length === 0 ? (
              <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center text-sm text-zinc-600">
                No internships match your filters.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {internships.map((item) => (
                  <InternshipCard key={item.id} internship={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

