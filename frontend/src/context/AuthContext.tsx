import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  api,
  clearStoredAuth,
  isJwtExpired,
  refreshSessionSingleFlight,
  setAuthEventHandlers,
  type AuthSessionPayload,
} from "../services/api";
import type { AuthUser, UserRole } from "../types";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isRestoring: boolean;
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

function readInitialToken(): string | null {
  return localStorage.getItem("gi_token");
}

function readInitialUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem("gi_user");
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(readInitialToken);
  const [user, setUser] = useState<AuthUser | null>(readInitialUser);
  const [isRestoring, setIsRestoring] = useState<boolean>(() => {
    const existing = readInitialToken();
    return Boolean(existing && isJwtExpired(existing, 60));
  });

  const persist = useCallback((session: AuthSessionPayload) => {
    sessionStorage.removeItem("gi_session_expired");
    sessionStorage.removeItem("gi_expired_role");
    localStorage.setItem("gi_token", session.token);
    if (session.refreshToken) {
      localStorage.setItem("gi_refresh_token", session.refreshToken);
    }
    if (session.expiresAt) {
      localStorage.setItem("gi_expires_at", String(session.expiresAt));
    }
    localStorage.setItem("gi_user", JSON.stringify(session.user));
    setToken(session.token);
    setUser(session.user);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem("gi_session_expired");
    sessionStorage.removeItem("gi_expired_role");
    clearStoredAuth(false);
    setToken(null);
    setUser(null);
  }, []);

  // Keep React auth state in sync with automatic token refresh / expiry in api.ts
  useEffect(() => {
    setAuthEventHandlers({
      onSessionRefreshed: (session) => {
        setToken(session.token);
        if (session.user) setUser(session.user);
      },
      onSessionExpired: () => {
        setToken(null);
        setUser(null);
      },
    });
    return () => setAuthEventHandlers({});
  }, []);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem("gi_token")) return;
    const res = await api.me();
    if (res.success && res.data) {
      localStorage.setItem("gi_user", JSON.stringify(res.data));
      setUser(res.data);
    }
  }, []);

  // On initial page boot: if stored JWT is expired, refresh silently before rendering protected pages.
  // If valid, sync live profile & approvalStatus in the background.
  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const currentToken = localStorage.getItem("gi_token");
      if (!currentToken) {
        if (active) setIsRestoring(false);
        return;
      }

      if (isJwtExpired(currentToken, 60)) {
        if (active) setIsRestoring(true);
        await refreshSessionSingleFlight();
        if (active) setIsRestoring(false);
        return;
      }

      if (active) setIsRestoring(false);
      await refreshUser();
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, [refreshUser]);

  async function login(
    email: string,
    password: string,
    expectedRole: UserRole
  ) {
    const res = await api.login({ email, password, expectedRole });
    if (res.success && res.data) {
      persist(res.data);
      return { ok: true, user: res.data.user };
    }
    return { ok: false, error: res.error || "Invalid email or password" };
  }

  async function register(payload: Parameters<typeof api.register>[0]) {
    const res = await api.register(payload);
    if (res.success && res.data) {
      persist(res.data);
      return { ok: true, user: res.data.user };
    }
    return { ok: false, error: res.error || "Registration failed." };
  }

  return (
    <AuthContext.Provider
      value={{ user, token, isRestoring, login, register, refreshUser, logout }}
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
