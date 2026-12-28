import { defineEventHandler, readBody } from "h3";
import { fail, ok } from "../../../../utils/response";
import { getSupabaseAdmin } from "../../../../utils/supabase";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Checks whether the user clicked Supabase's default email verification link.
 * Works with Supabase's built-in default template (no custom SMTP required).
 */
export default defineEventHandler(async (event) => {
  const body = (await readBody<{ email?: string }>(event)) ?? {};
  const email = (body.email ?? "").trim().toLowerCase();

  if (!EMAIL_RE.test(email)) {
    return fail(event, 400, "Please enter a valid email address.");
  }

  const supabase = getSupabaseAdmin(event);
  const { data: listed } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });

  const user = (listed?.users ?? []).find(
    (u) => u.email?.toLowerCase() === email
  );

  const confirmed = Boolean(
    user &&
      (user.email_confirmed_at ||
        user.confirmed_at ||
        user.user_metadata?.email_otp_verified === true)
  );

  if (!confirmed) {
    return fail(
      event,
      400,
      "Email not verified yet. Please click the verification link in your inbox (check Spam too) and try again."
    );
  }

  if (user && user.user_metadata?.email_otp_verified !== true) {
    await supabase.auth.admin.updateUserById(user.id, {
      user_metadata: {
        ...(user.user_metadata ?? {}),
        email_otp_verified: true,
        email_otp_verified_at: new Date().toISOString(),
      },
    });
  }

  return ok({
    verified: true,
    email,
  });
});

