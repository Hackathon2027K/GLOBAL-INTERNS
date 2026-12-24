import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createError, getHeader, type H3Event } from "h3";

export type UserRole = "intern" | "partner" | "admin";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  approvalStatus?: ApprovalStatus;
  rejectionReason?: string;
  university?: string;
}

let cachedAdminClient: SupabaseClient | null = null;
let cachedConfigKey = "";

function readSupabaseConfig(event: H3Event) {
  const config = useRuntimeConfig(event);
  const url = String(config.supabaseUrl || process.env.SUPABASE_URL || "").trim();
  const serviceRoleKey = String(
    config.supabaseServiceRoleKey || process.env.SUPABASE_SERVICE_ROLE_KEY || ""
  ).trim();

  if (!url || !serviceRoleKey || url.includes("your-project-id")) {
    throw createError({
      statusCode: 500,
      statusMessage:
        "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    });
  }

  return { url, serviceRoleKey };
}

export function getSupabaseAdmin(event: H3Event): SupabaseClient {
  const { url, serviceRoleKey } = readSupabaseConfig(event);
  const key = `${url}::${serviceRoleKey.slice(0, 8)}`;

  if (!cachedAdminClient || cachedConfigKey !== key) {
    cachedAdminClient = createClient(url, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
    cachedConfigKey = key;
  }

  return cachedAdminClient;
}

export function createEphemeralSupabaseClient(event: H3Event): SupabaseClient {
  const { url, serviceRoleKey } = readSupabaseConfig(event);
  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function loadUserProfile(
  supabase: SupabaseClient,
  id: string,
  role: UserRole
): Promise<AuthUser | null> {
  if (role === "intern") {
    const { data, error } = await supabase
      .from("interns")
      .select("id, full_name, email, university")
      .eq("id", id)
      .maybeSingle();

    if (error || !data) return null;
    return {
      id: data.id,
      email: data.email,
      name: data.full_name,
      role: "intern",
      university: data.university,
    };
  }

  if (role === "partner") {
    const { data, error } = await supabase
      .from("partners")
      .select("id, partner_name, email, approval_status, rejection_reason")
      .eq("id", id)
      .maybeSingle();

    if (error || !data) return null;
    return {
      id: data.id,
      email: data.email,
      name: data.partner_name,
      role: "partner",
      approvalStatus: data.approval_status as ApprovalStatus,
      rejectionReason: (data.rejection_reason as string | null) ?? undefined,
    };
  }

  const { data, error } = await supabase
    .from("admins")
    .select("id, full_name, email")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return {
    id: data.id,
    email: data.email,
    name: data.full_name,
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
  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: "Missing Authorization Bearer token.",
    });
  }

  const supabase = getSupabaseAdmin(event);
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    throw createError({
      statusCode: 401,
      statusMessage: "Invalid or expired session token.",
    });
  }

  const roleMeta = data.user.app_metadata?.role;
  const role: UserRole | null =
    roleMeta === "intern" || roleMeta === "partner" || roleMeta === "admin"
      ? roleMeta
      : null;

  if (!role) {
    throw createError({
      statusCode: 403,
      statusMessage: "Account role is not assigned.",
    });
  }

  const profile = await loadUserProfile(supabase, data.user.id, role);
  if (!profile) {
    throw createError({
      statusCode: 401,
      statusMessage: "Account profile not found.",
    });
  }

  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    throw createError({
      statusCode: 403,
      statusMessage: `Forbidden: requires role (${allowedRoles.join(" or ")}).`,
    });
  }

  return profile;
}
