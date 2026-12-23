import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Building2, GraduationCap } from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { Navbar } from "../../components/layout/Navbar";
import { useAuth } from "../../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<"student" | "company">("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await login(email, password, role);
    setLoading(false);

    if (!res.ok) {
      setError(res.error || "Invalid email or password");
      return;
    }

    navigate(role === "company" ? "/company/dashboard" : "/student/dashboard");
  }

  function fillDemo(target: "student" | "company") {
    setRole(target);
    setError(null);
    if (target === "student") {
      setEmail("student@globalinterns.com");
      setPassword("password123");
    } else {
      setEmail("company@novapay.com");
      setPassword("password123");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          {/* Internshala-style Student / Employer tabs */}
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
              Student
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
              Employer / Company
            </button>
          </div>

          <h1 className="mt-5 text-xl font-extrabold text-slate-900">
            {role === "student" ? "Student Login" : "Company Login"}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Sign in with your {role} credentials.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  role === "student"
                    ? "student@globalinterns.com"
                    : "company@novapay.com"
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Must be at least 6 characters"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-sky-600 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-sky-700 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          {/* Demo credentials helper */}
          <div className="mt-5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
            <p className="font-semibold text-slate-700">Quick Demo Fill:</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo("student")}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-semibold text-sky-700 hover:bg-sky-50"
              >
                Demo Student
              </button>
              <button
                type="button"
                onClick={() => fillDemo("company")}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                Demo Company
              </button>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-slate-600">
            New to Global Interns?{" "}
            <Link
              to={`/register?role=${role}`}
              className="font-bold text-sky-600 hover:underline"
            >
              Register ({role === "student" ? "Student" : "Company"})
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}

