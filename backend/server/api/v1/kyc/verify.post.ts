import { defineEventHandler, readBody } from "h3";
import { verifyKycWithIdfy, type KycType } from "../../../utils/idfy";
import { fail, ok } from "../../../utils/response";

export default defineEventHandler(async (event) => {
  const body =
    (await readBody<{
      kycType?: KycType;
      fullName?: string;
      aadhaarInput?: string;
      digilockerOtp?: string;
      passportNumber?: string;
      issuingCountry?: string;
      expiryDate?: string;
      consent?: boolean;
    }>(event)) ?? {};

  if (body.kycType !== "aadhaar_digilocker" && body.kycType !== "passport") {
    return fail(
      event,
      400,
      "Invalid KYC type. Use 'aadhaar_digilocker' (India) or 'passport' (International)."
    );
  }

  const result = await verifyKycWithIdfy(event, {
    kycType: body.kycType,
    fullName: body.fullName,
    aadhaarInput: body.aadhaarInput,
    digilockerOtp: body.digilockerOtp,
    passportNumber: body.passportNumber,
    issuingCountry: body.issuingCountry,
    expiryDate: body.expiryDate,
    consent: Boolean(body.consent),
  });

  if (!result.ok) {
    return fail(event, 400, result.error);
  }

  return ok(result.data);
});

