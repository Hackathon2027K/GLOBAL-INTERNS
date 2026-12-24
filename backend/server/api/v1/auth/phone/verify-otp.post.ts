import { defineEventHandler, readBody } from "h3";
import {
  SANDBOX_PHONE_OTP,
  validateInternationalPhone,
} from "../../../../utils/phone";
import { fail, ok } from "../../../../utils/response";

export default defineEventHandler(async (event) => {
  const body =
    (await readBody<{ phone?: string; countryCode?: string; otp?: string }>(
      event
    )) ?? {};

  const check = validateInternationalPhone(body.phone ?? "", body.countryCode);
  if (!check.valid) {
    return fail(event, 400, check.error);
  }

  const otp = (body.otp ?? "").trim();
  if (!/^\d{6}$/.test(otp)) {
    return fail(event, 400, "Please enter the 6-digit OTP code.");
  }

  if (otp !== SANDBOX_PHONE_OTP) {
    return fail(
      event,
      400,
      "Invalid OTP code. For sandbox verification, use 123456."
    );
  }

  return ok({
    verified: true,
    phoneE164: check.e164,
    formatted: check.international,
  });
});

