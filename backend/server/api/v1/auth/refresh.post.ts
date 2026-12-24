import { defineEventHandler, readBody } from "h3";
import { fail, ok } from "../../../utils/response";
import {
  createEphemeralSupabaseClient,
  getSupabaseAdmin,
  loadUserProfile,
  type UserRole,
} from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const body =
    (await readBody<{ refreshToken?: string }>(event)) ?? {};

  const refreshToken = body.refreshToken?.trim();
  if (!refreshToken) {
    return fail(event, 400, "Refresh token is required.");
  }

  const authClient = createEphemeralSupabaseClient(event);
  const { data, error } = await authClient.auth.refreshSession({
    refresh_token: refreshToken,
  });

  if (error || !data.session || !data.user) {
    return fail(event, 401, "Invalid or expired refresh token.");
  }

  const roleMeta = data.user.app_metadata?.role;
  const role: UserRole | null =
    roleMeta === "intern" || roleMeta === "partner" || roleMeta === "admin"
      ? roleMeta
      : null;

  if (!role) {
    return fail(event, 403, "Account role is not assigned.");
  }

  const supabase = getSupabaseAdmin(event);
  const profile = await loadUserProfile(supabase, data.user.id, role);
  if (!profile) {
    return fail(event, 401, "Account profile not found.");
  }

  return ok({
    token: data.session.access_token,
    refreshToken: data.session.refresh_token,
    expiresAt: data.session.expires_at,
    user: profile,
  });
});

