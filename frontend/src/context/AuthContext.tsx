import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { api } from "../services/api";
import type { AuthUser, UserRole } from "../types";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loginAs: (role: UserRole, email?: string) => Promise<void>;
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

  async function loginAs(role: UserRole, email?: string) {
    const res = await api.login(role, email);
    if (res.success && res.data) {
      localStorage.setItem("gi_token", res.data.token);
      localStorage.setItem("gi_user", JSON.stringify(res.data.user));
      setToken(res.data.token);
      setUser(res.data.user);
    }
  }

  function logout() {
    localStorage.removeItem("gi_token");
    localStorage.removeItem("gi_user");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, loginAs, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

