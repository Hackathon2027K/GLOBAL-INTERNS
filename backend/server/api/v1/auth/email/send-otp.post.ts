import { defineEventHandler, readBody } from "h3";
import { fail, ok } from "../../../../utils/response";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default defineEventHandler(async (event) => {
  const body = (await readBody<{ email?: string }>(event)) ?? {};
  const email = (body.email ?? "").trim().toLowerCase();

  if (!EMAIL_RE.test(email)) {
    return fail(event, 400, "Please enter a valid email address.");
  }

  return ok({
    sent: true,
    email,
    expiresInSeconds: 300,
    sandboxNote: "Verification code sent (sandbox code: 123456).",
  });
});

