import { defineEventHandler, readBody } from "h3";
import { fail, ok } from "../../../utils/response";
import {
  createEphemeralSupabaseClient,
  getSupabaseAdmin,
  loadUserProfile,
  type UserRole,
} from "../../../utils/supabase";

const INVALID_CREDENTIALS = "Invalid email or password";

export default defineEventHandler(async (event) => {
  const body =
    (await readBody<{
      email?: string;
      password?: string;
      expectedRole?: UserRole;
    }>(event)) ?? {};

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const expectedRole = body.expectedRole;

  if (!email || !password || !expectedRole) {
    return fail(event, 400, "Email, password, and role are required.");
  }

  if (
    expectedRole !== "intern" &&
    expectedRole !== "partner" &&
    expectedRole !== "admin"
  ) {
    return fail(event, 401, INVALID_CREDENTIALS);
  }

  const authClient = createEphemeralSupabaseClient(event);
  const { data, error } = await authClient.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user || !data.session) {
    console.warn("[auth/login] signInWithPassword failed:", error?.message);
    return fail(event, 401, INVALID_CREDENTIALS);
  }

  // Strict role check: if an Admin tries to log in on Intern/Partner login (or vice versa),
  // return the generic "Invalid email or password" message.
  const actualRole = data.user.app_metadata?.role as UserRole | undefined;
  if (actualRole !== expectedRole) {
    console.warn(
      `[auth/login] role mismatch for ${email}: expected=${expectedRole}, actual=${String(actualRole)}`
    );
    return fail(event, 401, INVALID_CREDENTIALS);
  }

  const supabase = getSupabaseAdmin(event);
  const profile = await loadUserProfile(supabase, data.user.id, expectedRole);
  if (!profile) {
    console.warn(
      `[auth/login] profile row missing in table for role=${expectedRole}, userId=${data.user.id}`
    );
    return fail(event, 401, INVALID_CREDENTIALS);
  }

  return ok({
    token: data.session.access_token,
    refreshToken: data.session.refresh_token,
    expiresAt: data.session.expires_at,
    user: profile,
  });
});
