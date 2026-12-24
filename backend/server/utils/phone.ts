import {
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/max";

export const SANDBOX_PHONE_OTP = "123456";

export function validateInternationalPhone(
  rawPhone: string,
  countryCode?: string
):
  | {
      valid: true;
      e164: string;
      international: string;
      country: string | undefined;
    }
  | { valid: false; error: string } {
  const trimmed = rawPhone.trim();
  if (!trimmed) {
    return { valid: false, error: "Mobile number is required." };
  }

  const normalizedCountry =
    countryCode && /^[A-Z]{2}$/i.test(countryCode.trim())
      ? (countryCode.trim().toUpperCase() as CountryCode)
      : undefined;

  const parsed = parsePhoneNumberFromString(trimmed, normalizedCountry);
  if (!parsed || !parsed.isValid()) {
    return {
      valid: false,
      error:
        "Please enter a valid mobile number for the selected country code.",
    };
  }

  const numberType = parsed.getType();
  if (numberType !== "MOBILE" && numberType !== "FIXED_LINE_OR_MOBILE") {
    return {
      valid: false,
      error:
        "Only mobile numbers are accepted (landline, fixed-line, or toll-free numbers are not allowed).",
    };
  }

  return {
    valid: true,
    e164: parsed.number,
    international: parsed.formatInternational(),
    country: parsed.country,
  };
}
