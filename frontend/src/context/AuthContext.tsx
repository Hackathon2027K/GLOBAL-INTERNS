import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api } from "../services/api";
import type { AuthUser, UserRole } from "../types";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  login: (
    email: string,
    password: string,
    expectedRole: UserRole
  ) => Promise<{ ok: boolean; error?: string; user?: AuthUser }>;
  register: (
    payload: Parameters<typeof api.register>[0]
  ) => Promise<{ ok: boolean; error?: string; user?: AuthUser }>;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("gi_token")
  );
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem("gi_user");
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  });

  function persist(nextToken: string, nextUser: AuthUser) {
    localStorage.setItem("gi_token", nextToken);
    localStorage.setItem("gi_user", JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem("gi_token")) return;
    const res = await api.me();
    if (res.success && res.data) {
      localStorage.setItem("gi_user", JSON.stringify(res.data));
      setUser(res.data);
    }
  }, []);

  // Automatically sync live profile & approvalStatus from Supabase on page load / hard refresh
  useEffect(() => {
    if (token) {
      void refreshUser();
    }
  }, [token, refreshUser]);

  async function login(
    email: string,
    password: string,
    expectedRole: UserRole
  ) {
    const res = await api.login({ email, password, expectedRole });
    if (res.success && res.data) {
      persist(res.data.token, res.data.user);
      return { ok: true, user: res.data.user };
    }
    return { ok: false, error: res.error || "Invalid email or password" };
  }

  async function register(payload: Parameters<typeof api.register>[0]) {
    const res = await api.register(payload);
    if (res.success && res.data) {
      persist(res.data.token, res.data.user);
      return { ok: true, user: res.data.user };
    }
    return { ok: false, error: res.error || "Registration failed." };
  }

  function logout() {
    localStorage.removeItem("gi_token");
    localStorage.removeItem("gi_user");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, token, login, register, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
