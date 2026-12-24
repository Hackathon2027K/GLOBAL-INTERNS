import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, ShieldCheck } from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { Navbar } from "../../components/layout/Navbar";
import { AlertBanner } from "../../components/ui/AlertBanner";
import { useAuth } from "../../context/AuthContext";

export function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [sessionExpired, setSessionExpired] = useState(
    () =>
      searchParams.get("expired") === "1" ||
      sessionStorage.getItem("gi_session_expired") === "1"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSessionExpired(false);
    setLoading(true);
    const res = await login(email, password, "admin");
    setLoading(false);

    if (!res.ok) {
      setError(res.error || "Invalid email or password");
      return;
    }

    navigate("/admin/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-7 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 text-white">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-zinc-900">
                Admin Portal Login
              </h1>
              <p className="text-xs text-zinc-500">
                Restricted to authorized Global Interns administrators
              </p>
            </div>
          </div>

          {sessionExpired && (
            <div className="mt-4">
              <AlertBanner
                alert={{
                  variant: "warning",
                  title: "Session Expired",
                  message:
                    "Your admin session has expired. Please sign in again.",
                }}
                onDismiss={() => {
                  sessionStorage.removeItem("gi_session_expired");
                  setSessionExpired(false);
                }}
              />
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@globalinterns.com"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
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
              className="w-full rounded-lg bg-zinc-900 py-2.5 text-sm font-bold text-white transition hover:bg-zinc-800 disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Sign In as Admin"}
            </button>
          </form>

        </div>
      </main>

      <Footer />
    </div>
  );
}

