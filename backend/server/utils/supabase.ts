import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createError, getHeader, type H3Event } from "h3";
import { getStore, type ApprovalStatus } from "./store";

export type UserRole = "student" | "company" | "admin";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  approvalStatus?: ApprovalStatus;
  university?: string;
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseServerClient(event: H3Event): SupabaseClient | null {
  const config = useRuntimeConfig(event);
  const url = String(config.supabaseUrl || "");
  const key = String(config.supabaseServiceRoleKey || "");

  if (!url || !key || url.includes("your-project-id")) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return cachedClient;
}

export function resolveStoreUser(
  id: string,
  role: UserRole
): AuthUser | null {
  const store = getStore();
  if (role === "student") {
    const s = store.students.find((u) => u.id === id);
    if (!s) return null;
    return {
      id: s.id,
      email: s.email,
      name: s.fullName,
      role: "student",
      university: s.university,
    };
  }
  if (role === "company") {
    const c = store.companies.find((u) => u.id === id);
    if (!c) return null;
    return {
      id: c.id,
      email: c.email,
      name: c.companyName,
      role: "company",
      approvalStatus: c.approvalStatus,
    };
  }
  const a = store.admins.find((u) => u.id === id);
  if (!a) return null;
  return {
    id: a.id,
    email: a.email,
    name: a.fullName,
    role: "admin",
  };
}

export async function requireAuth(
  event: H3Event,
  allowedRoles?: UserRole[]
): Promise<AuthUser> {
  const authHeader = getHeader(event, "authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw createError({
      statusCode: 401,
      statusMessage: "Missing or invalid Authorization Bearer token.",
    });
  }

  const token = authHeader.slice("Bearer ".length).trim();
  const store = getStore();

  let user: AuthUser | null = null;

  const session = store.tokens[token];
  if (session) {
    user = resolveStoreUser(session.id, session.role);
  }

  if (!user) {
    const supabase = getSupabaseServerClient(event);
    if (!supabase) {
      throw createError({
        statusCode: 401,
        statusMessage: "Invalid or expired session token.",
      });
    }

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      throw createError({
        statusCode: 401,
        statusMessage: "Invalid or expired Supabase JWT token.",
      });
    }

    // Prefer secure server-only app_metadata.role
    const roleMeta =
      data.user.app_metadata?.role ?? data.user.user_metadata?.role;
    const role: UserRole =
      roleMeta === "company" || roleMeta === "admin" ? roleMeta : "student";

    user = {
      id: data.user.id,
      email: data.user.email ?? "",
      name: (data.user.user_metadata?.full_name as string) || "User",
      role,
    };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw createError({
      statusCode: 403,
      statusMessage: `Forbidden: requires role (${allowedRoles.join(" or ")}).`,
    });
  }

  return user;
}
