import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, Building2, GraduationCap } from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { Navbar } from "../../components/layout/Navbar";
import { useAuth } from "../../context/AuthContext";

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole =
    searchParams.get("role") === "company" ? "company" : "student";

  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<"student" | "company">(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Student fields
  const [fullName, setFullName] = useState("");
  const [university, setUniversity] = useState("");
  const [degreeProgram, setDegreeProgram] = useState("");
  const [skillsText, setSkillsText] = useState("");

  // Company fields
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [sector, setSector] = useState("Technology");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res =
      role === "student"
        ? await register({
            role: "student",
            email,
            password,
            fullName,
            university,
            degreeProgram,
            skills: skillsText
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
          })
        : await register({
            role: "company",
            email,
            password,
            companyName,
            contactName,
            sector,
            websiteUrl,
            description,
          });

    setLoading(false);

    if (!res.ok) {
      setError(res.error || "Unable to complete registration.");
      return;
    }

    navigate(role === "company" ? "/company/dashboard" : "/student/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          {/* Role Tabs */}
          <div className="grid grid-cols-2 border-b border-slate-200">
            <button
              type="button"
              onClick={() => {
                setRole("student");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 border-b-2 pb-3 text-sm font-bold transition ${
                role === "student"
                  ? "border-sky-600 text-sky-600"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              Register as Student
            </button>
            <button
              type="button"
              onClick={() => {
                setRole("company");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 border-b-2 pb-3 text-sm font-bold transition ${
                role === "company"
                  ? "border-sky-600 text-sky-600"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              <Building2 className="h-4 w-4" />
              Register as Company
            </button>
          </div>

          <h1 className="mt-5 text-xl font-extrabold text-slate-900">
            {role === "student"
              ? "Create your Student account"
              : "Register your Company account"}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {role === "student"
              ? "Apply to verified virtual internships for free."
              : "New companies require Admin approval before posting internships."}
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {role === "student" ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aisha Patel"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      University / College *
                    </label>
                    <input
                      type="text"
                      required
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      placeholder="e.g. Anna University"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Degree / Year
                    </label>
                    <input
                      type="text"
                      value={degreeProgram}
                      onChange={(e) => setDegreeProgram(e.target.value)}
                      placeholder="B.Tech CS — Year 3"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Key Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    placeholder="React, Python, SQL"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. CloudSpark Labs"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Contact Person *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="e.g. Priya Sharma"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Industry / Sector *
                    </label>
                    <input
                      type="text"
                      required
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      placeholder="FinTech, EdTech, AI..."
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Company Website
                    </label>
                    <input
                      type="url"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://company.com"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Short Description
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Briefly describe what your company builds..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-sky-600 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-sky-700 disabled:opacity-60"
            >
              {loading
                ? "Creating account..."
                : role === "student"
                  ? "Sign up as Student"
                  : "Register Company (Pending Approval)"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            Already registered?{" "}
            <Link to="/login" className="font-bold text-sky-600 hover:underline">
              Login
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}

