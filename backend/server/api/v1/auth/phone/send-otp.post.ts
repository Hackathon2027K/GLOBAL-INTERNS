import { defineEventHandler, readBody } from "h3";
import { validateInternationalPhone } from "../../../../utils/phone";
import { fail, ok } from "../../../../utils/response";

export default defineEventHandler(async (event) => {
  const body =
    (await readBody<{ phone?: string; countryCode?: string }>(event)) ?? {};

  const check = validateInternationalPhone(body.phone ?? "", body.countryCode);
  if (!check.valid) {
    return fail(event, 400, check.error);
  }

  return ok({
    sent: true,
    phoneE164: check.e164,
    formatted: check.international,
    expiresInSeconds: 300,
    sandboxNote: "Sandbox verification mode: enter OTP 123456.",
  });
});

