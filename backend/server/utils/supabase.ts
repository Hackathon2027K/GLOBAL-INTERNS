import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createError, getHeader, type H3Event } from "h3";

export type UserRole = "student" | "company" | "admin";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  companyApproved?: boolean;
  university?: string;
}

const DEMO_USERS_BY_TOKEN: Record<string, AuthUser> = {
  "demo-student-token": {
    id: "stu-01",
    email: "aisha.patel@university.edu",
    name: "Aisha Patel",
    role: "student",
    university: "B.Sc. Computer Science — Year 3",
  },
  "demo-company-token": {
    id: "comp-01",
    email: "hiring@novapay.example",
    name: "NovaPay Digital",
    role: "company",
    companyApproved: true,
  },
  "demo-admin-token": {
    id: "admin-01",
    email: "admin@globalinterns.example",
    name: "Platform Admin",
    role: "admin",
  },
};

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

  let user: AuthUser | null = DEMO_USERS_BY_TOKEN[token] ?? null;

  if (!user) {
    const supabase = getSupabaseServerClient(event);
    if (!supabase) {
      throw createError({
        statusCode: 401,
        statusMessage:
          "Invalid token. Configure SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY or use a demo token.",
      });
    }

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      throw createError({
        statusCode: 401,
        statusMessage: "Invalid or expired Supabase JWT token.",
      });
    }

    const roleMeta = data.user.user_metadata?.role;
    const role: UserRole =
      roleMeta === "company" || roleMeta === "admin" ? roleMeta : "student";

    user = {
      id: data.user.id,
      email: data.user.email ?? "",
      name: (data.user.user_metadata?.full_name as string) || "Learner",
      role,
      university: data.user.user_metadata?.university as string | undefined,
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

