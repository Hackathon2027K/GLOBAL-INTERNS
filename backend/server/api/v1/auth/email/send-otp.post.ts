import { defineEventHandler, readBody } from "h3";
import { fail, ok } from "../../../../utils/response";
import {
  createEphemeralSupabaseClient,
  getSupabaseAdmin,
} from "../../../../utils/supabase";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default defineEventHandler(async (event) => {
  const body = (await readBody<{ email?: string }>(event)) ?? {};
  const email = (body.email ?? "").trim().toLowerCase();

  if (!EMAIL_RE.test(email)) {
    return fail(event, 400, "Please enter a valid email address.");
  }

  const supabaseAdmin = getSupabaseAdmin(event);

  // Prevent wasting Supabase's 2 emails/hour quota if this email is already registered
  const [internHit, partnerHit, adminHit] = await Promise.all([
    supabaseAdmin.from("interns").select("id").eq("email", email).maybeSingle(),
    supabaseAdmin.from("partners").select("id").eq("email", email).maybeSingle(),
    supabaseAdmin.from("admins").select("id").eq("email", email).maybeSingle(),
  ]);

  if (internHit.data || partnerHit.data || adminHit.data) {
    return fail(
      event,
      409,
      "An account with this email already exists. Please sign in instead."
    );
  }

  const config = useRuntimeConfig(event);
  const frontendUrl = String(
    config.frontendUrl || process.env.FRONTEND_URL || "http://localhost:5173"
  )
    .trim()
    .replace(/\/$/, "");

  const authClient = createEphemeralSupabaseClient(event);
  const { error } = await authClient.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${frontendUrl}/register?email_verified=1&email=${encodeURIComponent(email)}`,
    },
  });

  if (error) {
    const msg = error.message || "Failed to send verification email.";
    const lower = msg.toLowerCase();
    if (
      lower.includes("rate limit") ||
      lower.includes("too many") ||
      error.status === 429
    ) {
      return fail(
        event,
        429,
        "Email sending limit reached (Supabase free plan allows 2 emails per hour). Please wait and try again."
      );
    }
    return fail(event, 400, msg);
  }

  return ok({
    sent: true,
    email,
    expiresInSeconds: 300,
    sandboxNote:
      "A verification code has been sent to your email address. Please check your inbox and spam folder.",
  });
});
