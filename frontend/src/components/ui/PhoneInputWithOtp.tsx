import { useEffect, useMemo, useRef, useState } from "react";
import {
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/max";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  PHONE_COUNTRIES,
  findCountryByCode,
  type CountryOption,
} from "../../data/countries";
import { api } from "../../services/api";
import { CountryFlag } from "./CountryFlag";

interface PhoneInputWithOtpProps {
  countryCode: string; // ISO alpha-2 e.g. "IN"
  nationalNumber: string;
  onCountryCodeChange: (code: string) => void;
  onNationalNumberChange: (val: string) => void;
  verified: boolean;
  onVerifiedChange: (verified: boolean, e164Phone: string, otpCode: string) => void;
  label?: string;
}

export function PhoneInputWithOtp({
  countryCode,
  nationalNumber,
  onCountryCodeChange,
  onNationalNumberChange,
  verified,
  onVerifiedChange,
  label = "Mobile Number *",
}: PhoneInputWithOtpProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpFeedback, setOtpFeedback] = useState<{
    type: "info" | "danger" | "success";
    text: string;
  } | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selectedCountry: CountryOption = useMemo(
    () =>
      findCountryByCode(countryCode) ||
      findCountryByCode("IN") ||
      PHONE_COUNTRIES[0],
    [countryCode]
  );

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PHONE_COUNTRIES;
    return PHONE_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dialCode.includes(q)
    );
  }, [query]);

  // Real-time international MOBILE-ONLY validation via libphonenumber-js/max
  const validation = useMemo(() => {
    const raw = nationalNumber.trim();
    if (!raw) {
      return {
        valid: false,
        e164: "",
        formatted: "",
        touched: false,
        reason: "",
      };
    }
    const candidate = raw.startsWith("+")
      ? raw
      : `${selectedCountry.dialCode}${raw.replace(/[^\d]/g, "")}`;
    const parsed = parsePhoneNumberFromString(
      candidate,
      selectedCountry.code as CountryCode
    );
    if (!parsed || !parsed.isValid()) {
      return {
        valid: false,
        e164: "",
        formatted: "",
        touched: true,
        reason: `Invalid mobile number for ${selectedCountry.name} (${selectedCountry.dialCode}).`,
      };
    }

    const numType = parsed.getType();
    if (numType !== "MOBILE" && numType !== "FIXED_LINE_OR_MOBILE") {
      return {
        valid: false,
        e164: "",
        formatted: "",
        touched: true,
        reason:
          "Only mobile numbers are allowed (landline, fixed-line, or toll-free numbers are not accepted).",
      };
    }

    return {
      valid: true,
      e164: parsed.number,
      formatted: parsed.formatInternational(),
      touched: true,
      reason: "",
    };
  }, [nationalNumber, selectedCountry]);

  useEffect(() => {
    if (!dropdownOpen) return;
    function handleOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    const timer = window.setTimeout(() => searchRef.current?.focus(), 20);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.clearTimeout(timer);
    };
  }, [dropdownOpen]);

  function resetVerification() {
    if (verified || otpSent) {
      setOtpSent(false);
      setOtpInput("");
      setOtpFeedback(null);
      onVerifiedChange(false, "", "");
    }
  }

  async function handleSendOtp() {
    if (!validation.valid) {
      setOtpFeedback({
        type: "danger",
        text:
          validation.reason ||
          `Enter a valid ${selectedCountry.name} mobile number first.`,
      });
      return;
    }
    setSendingOtp(true);
    setOtpFeedback(null);
    const res = await api.sendPhoneOtp({
      phone: validation.e164,
      countryCode: selectedCountry.code,
    });
    setSendingOtp(false);

    if (!res.success) {
      setOtpFeedback({
        type: "danger",
        text: res.error || "Failed to send OTP.",
      });
      return;
    }

    setOtpSent(true);
    setOtpFeedback({
      type: "info",
      text: `OTP sent to ${validation.formatted}. Sandbox test code: 123456`,
    });
  }

  async function handleVerifyOtp() {
    if (!validation.valid) return;
    setVerifyingOtp(true);
    setOtpFeedback(null);

    const res = await api.verifyPhoneOtp({
      phone: validation.e164,
      countryCode: selectedCountry.code,
      otp: otpInput.trim(),
    });
    setVerifyingOtp(false);

    if (!res.success || !res.data?.verified) {
      setOtpFeedback({
        type: "danger",
        text: res.error || "Invalid OTP. Enter 123456.",
      });
      return;
    }

    setOtpFeedback({
      type: "success",
      text: `Phone verified (${res.data.formatted})`,
    });
    onVerifiedChange(true, res.data.phoneE164, otpInput.trim());
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-zinc-700">
          {label}
        </label>
        {verified && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-3 w-3" /> OTP Verified
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        {/* Flag + Country Dial Code Selector + Number Input */}
        <div ref={dropdownRef} className="relative flex flex-1">
          <button
            type="button"
            disabled={verified}
            onClick={() => {
              setDropdownOpen((prev) => !prev);
              setQuery("");
            }}
            className="flex shrink-0 items-center gap-1.5 rounded-l-lg border border-r-0 border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100 focus:border-teal-600 focus:outline-none disabled:opacity-70"
            title={`${selectedCountry.name} (${selectedCountry.dialCode})`}
          >
            <CountryFlag code={selectedCountry.code} />
            <span>{selectedCountry.dialCode}</span>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
          </button>

          <input
            type="tel"
            required
            disabled={verified}
            value={nationalNumber}
            onChange={(e) => {
              resetVerification();
              onNationalNumberChange(e.target.value);
            }}
            placeholder="98765 43210"
            className="w-full rounded-r-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-teal-600 focus:outline-none disabled:bg-zinc-50 disabled:text-zinc-600"
          />

          {dropdownOpen && (
            <div className="absolute left-0 top-full z-50 mt-1.5 w-72 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg">
              <div className="flex items-center gap-2 border-b border-zinc-100 px-3 py-2">
                <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search country or +code..."
                  className="w-full text-xs text-zinc-800 placeholder:text-zinc-400 focus:outline-none"
                />
              </div>
              <ul className="max-h-56 overflow-y-auto py-1">
                {filteredCountries.length === 0 ? (
                  <li className="px-3 py-2 text-xs text-zinc-400">
                    No matching dial code
                  </li>
                ) : (
                  filteredCountries.map((c) => (
                    <li key={c.code}>
                      <button
                        type="button"
                        onClick={() => {
                          resetVerification();
                          onCountryCodeChange(c.code);
                          setDropdownOpen(false);
                          setQuery("");
                        }}
                        className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition ${
                          c.code === selectedCountry.code
                            ? "bg-teal-50 font-semibold text-teal-900"
                            : "text-zinc-700 hover:bg-zinc-50"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <CountryFlag code={c.code} />
                          <span className="truncate">{c.name}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-zinc-500">
                          {c.dialCode}
                        </span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Send OTP / Change button */}
        {verified ? (
          <button
            type="button"
            onClick={resetVerification}
            className="shrink-0 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50"
          >
            Change
          </button>
        ) : (
          <button
            type="button"
            disabled={!validation.valid || sendingOtp}
            onClick={() => void handleSendOtp()}
            className="shrink-0 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sendingOtp
              ? "Sending..."
              : otpSent
                ? "Resend OTP"
                : "Send OTP"}
          </button>
        )}
      </div>

      {/* Live mobile validation status */}
      {!verified && validation.touched && (
        <p
          className={`flex items-center gap-1.5 text-[11px] font-medium ${
            validation.valid ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {validation.valid ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              Valid mobile number: {validation.formatted}
            </>
          ) : (
            <>
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {validation.reason}
            </>
          )}
        </p>
      )}

      {/* OTP Input Box */}
      {otpSent && !verified && (
        <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-teal-700" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpInput}
                onChange={(e) =>
                  setOtpInput(e.target.value.replace(/[^\d]/g, "").slice(0, 6))
                }
                placeholder="Enter 6-digit OTP (123456)"
                className="w-full rounded-lg border border-teal-300 bg-white px-3 py-1.5 font-mono text-sm tracking-widest text-zinc-900 focus:border-teal-600 focus:outline-none"
              />
            </div>
            <button
              type="button"
              disabled={otpInput.length !== 6 || verifyingOtp}
              onClick={() => void handleVerifyOtp()}
              className="shrink-0 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {verifyingOtp ? "Verifying..." : "Verify OTP"}
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-teal-800">
            Sandbox mode: enter <span className="font-mono font-bold">123456</span>{" "}
            to verify your phone number.
          </p>
        </div>
      )}

      {/* Feedback Banner */}
      {otpFeedback && (
        <p
          className={`text-[11px] font-semibold ${
            otpFeedback.type === "danger"
              ? "text-rose-600"
              : otpFeedback.type === "success"
                ? "text-emerald-700"
                : "text-teal-700"
          }`}
        >
          {otpFeedback.text}
        </p>
      )}
    </div>
  );
}

