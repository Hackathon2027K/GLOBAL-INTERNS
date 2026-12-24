import worldCountries from "world-countries";
import {
  getCountryCallingCode,
  isSupportedCountry,
  type CountryCode,
} from "libphonenumber-js";

export interface CountryOption {
  name: string;
  code: string; // ISO 3166-1 alpha-2, e.g. "IN", "US"
  dialCode: string; // e.g. "+91", "+1"
  region: string;
  phoneSupported: boolean;
}

function resolveDialCode(c: (typeof worldCountries)[number]): string {
  if (isSupportedCountry(c.cca2)) {
    return `+${getCountryCallingCode(c.cca2 as CountryCode)}`;
  }
  const root = c.idd?.root || "";
  const suffix = c.idd?.suffixes?.length === 1 ? c.idd.suffixes[0] : "";
  return root ? `${root}${suffix}` : "";
}

export const WORLD_COUNTRIES: CountryOption[] = worldCountries
  .filter((c) => Boolean(c.cca2 && c.name?.common))
  .map((c) => ({
    name: c.name.common,
    code: c.cca2.toUpperCase(),
    dialCode: resolveDialCode(c),
    region: c.region || "",
    phoneSupported: isSupportedCountry(c.cca2),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const PHONE_COUNTRIES: CountryOption[] = WORLD_COUNTRIES.filter(
  (c) => c.phoneSupported && Boolean(c.dialCode)
);

export const COUNTRIES: string[] = WORLD_COUNTRIES.map((c) => c.name);

export function findCountryByName(name?: string): CountryOption | undefined {
  if (!name) return undefined;
  const lower = name.trim().toLowerCase();
  return WORLD_COUNTRIES.find((c) => c.name.toLowerCase() === lower);
}

export function findCountryByCode(code?: string): CountryOption | undefined {
  if (!code) return undefined;
  const upper = code.trim().toUpperCase();
  return WORLD_COUNTRIES.find((c) => c.code === upper);
}

export const COMPANY_SIZES = [
  "1–10 employees",
  "11–50 employees",
  "51–200 employees",
  "201–500 employees",
  "500+ employees",
] as const;

export const COMMON_LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "German",
  "Hindi",
  "Tamil",
  "Mandarin",
  "Arabic",
  "Portuguese",
  "Japanese",
  "Korean",
  "Indonesian",
  "Other",
] as const;
