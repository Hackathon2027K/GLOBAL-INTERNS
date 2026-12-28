import { defineEventHandler, readBody } from "h3";
import { SANDBOX_OTP } from "../../../../utils/idfy";
import { fail, ok } from "../../../../utils/response";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default defineEventHandler(async (event) => {
  const body = (await readBody<{ email?: string; otp?: string }>(event)) ?? {};
  const email = (body.email ?? "").trim().toLowerCase();
  const otp = (body.otp ?? "").trim();

  if (!EMAIL_RE.test(email)) {
    return fail(event, 400, "Please enter a valid email address.");
  }
  if (!/^\d{6}$/.test(otp)) {
    return fail(event, 400, "Please enter the 6-digit email OTP code.");
  }
  if (otp !== SANDBOX_OTP) {
    return fail(event, 400, "Invalid email OTP code. Please try again.");
  }

  return ok({
    verified: true,
    email,
  });
});

