import { defineEventHandler, readBody } from "h3";
import { fail, ok } from "../../../../utils/response";
import {
  createEphemeralSupabaseClient,
  getSupabaseAdmin,
} from "../../../../utils/supabase";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default defineEventHandler(async (event) => {
  const body = (await readBody<{ email?: string; otp?: string }>(event)) ?? {};
  const email = (body.email ?? "").trim().toLowerCase();
  const otp = (body.otp ?? "").trim();

  if (!EMAIL_RE.test(email)) {
    return fail(event, 400, "Please enter a valid email address.");
  }
  if (!/^\d{6,8}$/.test(otp)) {
    return fail(event, 400, "Please enter the verification code from your email.");
  }

  const authClient = createEphemeralSupabaseClient(event);

  // Try 'email' OTP type first (standard for signInWithOtp), then fallback to 'signup'
  let verifiedUser = null as { id: string; user_metadata?: Record<string, unknown> } | null;
  let lastErrorMsg = "Invalid or expired email verification code.";

  const emailCheck = await authClient.auth.verifyOtp({
    email,
    token: otp,
    type: "email",
  });

  if (!emailCheck.error && emailCheck.data?.user) {
    verifiedUser = emailCheck.data.user;
  } else {
    lastErrorMsg = emailCheck.error?.message || lastErrorMsg;
    const signupCheck = await authClient.auth.verifyOtp({
      email,
      token: otp,
      type: "signup",
    });
    if (!signupCheck.error && signupCheck.data?.user) {
      verifiedUser = signupCheck.data.user;
    } else if (signupCheck.error?.message) {
      lastErrorMsg = signupCheck.error.message;
    }
  }

  if (!verifiedUser) {
    return fail(event, 400, lastErrorMsg);
  }

  // Mark this pending auth user as email-OTP verified so POST /auth/register can complete signup
  const supabaseAdmin = getSupabaseAdmin(event);
  await supabaseAdmin.auth.admin.updateUserById(verifiedUser.id, {
    email_confirm: true,
    user_metadata: {
      ...(verifiedUser.user_metadata ?? {}),
      email_otp_verified: true,
      email_otp_verified_at: new Date().toISOString(),
    },
  });

  return ok({
    verified: true,
    email,
  });
});
