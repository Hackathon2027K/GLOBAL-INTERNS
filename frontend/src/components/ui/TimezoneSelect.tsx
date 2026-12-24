import { useMemo } from "react";
import * as ct from "countries-and-timezones";

const DEPRECATED_TZ_MAP: Record<string, string> = {
  "Asia/Calcutta": "Asia/Kolkata",
  "Asia/Saigon": "Asia/Ho_Chi_Minh",
  "Asia/Katmandu": "Asia/Kathmandu",
  "Asia/Rangoon": "Asia/Yangon",
  "Europe/Kiev": "Europe/Kyiv",
};

export function normalizeTimezone(tz?: string): string {
  if (!tz) return "UTC";
  return DEPRECATED_TZ_MAP[tz] || tz;
}

export function getBrowserTimezone(): string {
  try {
    const raw = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return normalizeTimezone(raw || "UTC");
  } catch {
    return "UTC";
  }
}

export function getDefaultTimezoneForCountry(countryCode?: string): string {
  const browserTz = getBrowserTimezone();
  if (!countryCode) return browserTz;

  const zones = ct.getTimezonesForCountry(countryCode.toUpperCase()) ?? [];
  if (zones.length === 0) return browserTz;

  // Prefer the user's browser timezone if it belongs to the selected country
  const matchingBrowser = zones.find(
    (z) => normalizeTimezone(z.name) === browserTz
  );
  if (matchingBrowser) return normalizeTimezone(matchingBrowser.name);

  // Prefer canonical (non-alias) primary timezone
  const canonical = zones.find((z) => !z.aliasOf) || zones[0];
  return normalizeTimezone(canonical.name);
}

interface TimezoneSelectProps {
  countryCode?: string;
  value: string;
  onChange: (timezone: string) => void;
  className?: string;
}

export function TimezoneSelect({
  countryCode,
  value,
  onChange,
  className = "",
}: TimezoneSelectProps) {
  const normalizedValue = normalizeTimezone(value);

  const options = useMemo(() => {
    const countryZones = countryCode
      ? (ct.getTimezonesForCountry(countryCode.toUpperCase()) ?? [])
      : [];

    const dedup = new Map<string, { name: string; label: string }>();

    const source =
      countryZones.length > 0
        ? countryZones
        : Object.values(ct.getAllTimezones());

    for (const z of source) {
      const canonical = normalizeTimezone(z.aliasOf || z.name);
      if (dedup.has(canonical)) continue;
      const resolved = ct.getTimezone(canonical) || z;
      const offset = resolved.utcOffsetStr || "+00:00";
      dedup.set(canonical, {
        name: canonical,
        label: `UTC${offset} · ${canonical.replace(/_/g, " ")}`,
      });
    }

    // Ensure current value is always selectable
    if (normalizedValue && !dedup.has(normalizedValue)) {
      const info = ct.getTimezone(normalizedValue);
      const offset = info?.utcOffsetStr || "+00:00";
      dedup.set(normalizedValue, {
        name: normalizedValue,
        label: `UTC${offset} · ${normalizedValue.replace(/_/g, " ")}`,
      });
    }

    return Array.from(dedup.values()).sort((a, b) =>
      a.label.localeCompare(b.label)
    );
  }, [countryCode, normalizedValue]);

  return (
    <select
      value={normalizedValue}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-teal-600 focus:outline-none ${className}`}
    >
      {options.map((opt) => (
        <option key={opt.name} value={opt.name}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

