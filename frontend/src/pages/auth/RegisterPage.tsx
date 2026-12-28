import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  Globe,
  GraduationCap,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { Navbar } from "../../components/layout/Navbar";
import { AlertBanner } from "../../components/ui/AlertBanner";
import { LocationSelector } from "../../components/ui/LocationSelector";
import {
  PasswordStrengthInput,
  evaluatePasswordRules,
} from "../../components/ui/PasswordStrengthInput";
import { PhoneInputWithOtp } from "../../components/ui/PhoneInputWithOtp";
import { getDefaultTimezoneForCountry } from "../../components/ui/TimezoneSelect";
import { useAuth } from "../../context/AuthContext";
import { COMPANY_SIZES } from "../../data/countries";
import { api } from "../../services/api";

const MAX_DOC_BYTES = 5 * 1024 * 1024;

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const idx = result.indexOf(",");
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Could not read selected file."));
    reader.readAsDataURL(file);
  });
}

function isAllowedDocFile(file: File): boolean {
  const name = file.name.toLowerCase();
  return (
    file.type === "application/pdf" ||
    file.type === "image/jpeg" ||
    file.type === "image/png" ||
    name.endsWith(".pdf") ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg") ||
    name.endsWith(".png")
  );
}

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole =
    searchParams.get("role") === "partner" ? "partner" : "intern";

  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<"intern" | "partner">(initialRole);
  const [internStep, setInternStep] = useState<1 | 2>(1);

  // Step 1: Account & Contact Verification (Shared)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("IN");
  const [phoneNational, setPhoneNational] = useState("");
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [verifiedE164, setVerifiedE164] = useState("");
  const [verifiedPhoneOtp, setVerifiedPhoneOtp] = useState("");
  const [password, setPassword] = useState("");

  // Step 2: Location (Country -> State -> City)
  const [country, setCountry] = useState("India");
  const [countryCode, setCountryCode] = useState("IN");
  const [stateName, setStateName] = useState("");
  const [city, setCity] = useState("");
  const [timezone, setTimezone] = useState(() =>
    getDefaultTimezoneForCountry("IN")
  );

  // Step 2: Intern IDfy KYC (India Aadhaar DigiLocker / International Passport)
  const isIndia = countryCode.toUpperCase() === "IN";
  const [aadhaarInput, setAadhaarInput] = useState("");
  const [digilockerOtp, setDigilockerOtp] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [passportExpiry, setPassportExpiry] = useState("");
  const [passportFileName, setPassportFileName] = useState("");
  const [passportBase64, setPassportBase64] = useState("");
  const [kycConsent, setKycConsent] = useState(false);
  const [verifyingKyc, setVerifyingKyc] = useState(false);
  const [kycResult, setKycResult] = useState<{
    provider: "idfy_sandbox" | "idfy_live";
    kycType: "aadhaar_digilocker" | "passport";
    referenceId: string;
    maskedNumber: string;
    issuingCountry?: string;
    expiryDate?: string;
    message: string;
  } | null>(null);

  // Step 2: Required College ID / Bonafide Certificate
  const [collegeProofType, setCollegeProofType] = useState<
    "college_id" | "bonafide_certificate"
  >("college_id");
  const [collegeProofFileName, setCollegeProofFileName] = useState("");
  const [collegeProofBase64, setCollegeProofBase64] = useState("");

  // Partner fields
  const [partnerName, setPartnerName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactRole, setContactRole] = useState("");
  const [sector, setSector] = useState("Technology");
  const [companySize, setCompanySize] = useState<string>(COMPANY_SIZES[1]);
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const passwordStatus = evaluatePasswordRules(password);

  function handleNextInternStep() {
    setError(null);
    if (!firstName.trim() || !lastName.trim()) {
      setError("Please enter both your First Name and Last Name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Please enter a valid email address before continuing.");
      return;
    }
    if (!phoneVerified || !verifiedE164 || !verifiedPhoneOtp) {
      setError("Please verify your mobile number with OTP before continuing.");
      return;
    }
    if (!passwordStatus.isValid) {
      setError("Please create a password that meets all 5 security requirements.");
      return;
    }
    setInternStep(2);
  }

  async function handleCollegeProofChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!isAllowedDocFile(file)) {
      setError("College ID / Bonafide must be a PDF, JPG, or PNG file.");
      return;
    }
    if (file.size > MAX_DOC_BYTES) {
      setError("College ID / Bonafide file must be 5 MB or smaller.");
      return;
    }
    try {
      const b64 = await readFileAsBase64(file);
      setCollegeProofBase64(b64);
      setCollegeProofFileName(file.name);
      setError(null);
    } catch {
      setError("Could not read the selected College ID / Bonafide file.");
    }
  }

  async function handlePassportFileChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!isAllowedDocFile(file)) {
      setError("Passport document must be a PDF, JPG, or PNG file.");
      return;
    }
    if (file.size > MAX_DOC_BYTES) {
      setError("Passport document must be 5 MB or smaller.");
      return;
    }
    try {
      const b64 = await readFileAsBase64(file);
      setPassportBase64(b64);
      setPassportFileName(file.name);
      setError(null);
    } catch {
      setError("Could not read the selected passport file.");
    }
  }

  async function handleRunIdfyKyc() {
    setError(null);
    if (!kycConsent) {
      setError("Please tick the KYC verification consent checkbox first.");
      return;
    }
    if (!isIndia && !passportBase64) {
      setError("Please upload your Passport bio-page (PDF/JPG/PNG) for verification.");
      return;
    }

    setVerifyingKyc(true);
    const res = await api.verifyKyc(
      isIndia
        ? {
            kycType: "aadhaar_digilocker",
            fullName: `${firstName.trim()} ${lastName.trim()}`,
            aadhaarInput,
            digilockerOtp,
            consent: kycConsent,
          }
        : {
            kycType: "passport",
            fullName: `${firstName.trim()} ${lastName.trim()}`,
            passportNumber,
            issuingCountry: country,
            expiryDate: passportExpiry,
            consent: kycConsent,
          }
    );
    setVerifyingKyc(false);

    if (!res.success || !res.data?.verified) {
      setError(res.error || "Identity verification failed. Please check your details.");
      return;
    }

    setKycResult(res.data);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!phoneVerified || !verifiedE164 || !verifiedPhoneOtp) {
      setError("Please verify your mobile number with OTP.");
      return;
    }
    if (!passwordStatus.isValid) {
      setError("Password must meet all 5 security requirements.");
      return;
    }

    if (role === "intern") {
      if (!stateName.trim() || !city.trim()) {
        setError("Please select your Country, State, and City.");
        return;
      }
      if (!kycResult) {
        setError("Please complete identity verification (KYC) before submitting.");
        return;
      }
      if (!collegeProofBase64) {
        setError("Please upload your College ID Card or Bonafide Certificate.");
        return;
      }
    }

    setLoading(true);
    const res =
      role === "intern"
        ? await register({
            role: "intern",
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim().toLowerCase(),
            password,
            country,
            countryCode,
            state: stateName,
            city,
            phone: verifiedE164,
            phoneCountryCode,
            phoneOtp: verifiedPhoneOtp,
            timezone,
            kycProvider: kycResult!.provider,
            kycType: kycResult!.kycType,
            kycReferenceId: kycResult!.referenceId,
            kycNumberMasked: kycResult!.maskedNumber,
            kycIssuingCountry: kycResult!.issuingCountry || country,
            kycExpiryDate: kycResult!.expiryDate,
            kycConsent,
            passportDocBase64: !isIndia ? passportBase64 || undefined : undefined,
            passportDocFileName: !isIndia
              ? passportFileName || undefined
              : undefined,
            collegeProofType,
            collegeProofBase64,
            collegeProofFileName,
          })
        : await register({
            role: "partner",
            email: email.trim().toLowerCase(),
            password,
            country,
            countryCode,
            state: stateName,
            city,
            phone: verifiedE164,
            phoneCountryCode,
            phoneOtp: verifiedPhoneOtp,
            timezone,
            partnerName,
            contactName,
            contactRole: contactRole || undefined,
            sector,
            companySize,
            registrationNumber: registrationNumber || undefined,
            websiteUrl: websiteUrl || undefined,
            description: description || undefined,
          });

    setLoading(false);

    if (!res.ok) {
      setError(res.error || "Unable to complete registration.");
      return;
    }

    navigate(role === "partner" ? "/partner/dashboard" : "/intern/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-7 shadow-sm">
          {/* Role Tabs */}
          <div className="grid grid-cols-2 border-b border-zinc-200">
            <button
              type="button"
              onClick={() => {
                setRole("intern");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 border-b-2 pb-3 text-sm font-bold transition ${
                role === "intern"
                  ? "border-teal-700 text-teal-700"
                  : "border-transparent text-zinc-500 hover:text-zinc-700"
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              Register as Intern
            </button>
            <button
              type="button"
              onClick={() => {
                setRole("partner");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 border-b-2 pb-3 text-sm font-bold transition ${
                role === "partner"
                  ? "border-teal-700 text-teal-700"
                  : "border-transparent text-zinc-500 hover:text-zinc-700"
              }`}
            >
              <Building2 className="h-4 w-4" />
              Register as Partner
            </button>
          </div>

          <div className="mt-5 flex items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold text-zinc-900">
                {role === "intern"
                  ? "Global Intern Registration"
                  : "Global Partner Registration"}
              </h1>
              <p className="mt-1 text-xs text-zinc-500">
                {role === "intern"
                  ? "Create your verified Global Interns account in 2 quick steps. Add academics & skills anytime in your Profile."
                  : "Register your organization globally. New partners require Admin approval before posting."}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-800">
              <Globe className="h-3.5 w-3.5" /> Worldwide
            </span>
          </div>

          {/* Intern 2-Step Indicator */}
          {role === "intern" && (
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setInternStep(1)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                  internStep === 1
                    ? "border-teal-600 bg-teal-50 text-teal-900"
                    : "border-emerald-200 bg-emerald-50/50 text-emerald-800"
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-700 text-[11px] font-bold text-white">
                  1
                </span>
                <span>Account &amp; OTP Verification</span>
              </button>
              <div
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                  internStep === 2
                    ? "border-teal-600 bg-teal-50 text-teal-900"
                    : "border-zinc-200 bg-zinc-50 text-zinc-500"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    internStep === 2
                      ? "bg-teal-700 text-white"
                      : "bg-zinc-200 text-zinc-600"
                  }`}
                >
                  2
                </span>
                <span>Location, KYC &amp; College Proof</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {role === "intern" ? (
              internStep === 1 ? (
                /* ================= INTERN STEP 1 ================= */
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700">
                        First Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="e.g. Aisha"
                        className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="e.g. Patel"
                        className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>

                  <PhoneInputWithOtp
                    label="Mobile Number (OTP Verification Required) *"
                    countryCode={phoneCountryCode}
                    nationalNumber={phoneNational}
                    onCountryCodeChange={setPhoneCountryCode}
                    onNationalNumberChange={setPhoneNational}
                    verified={phoneVerified}
                    onVerifiedChange={(ok, e164, otp) => {
                      setPhoneVerified(ok);
                      setVerifiedE164(e164);
                      setVerifiedPhoneOtp(otp);
                    }}
                  />

                  <PasswordStrengthInput
                    value={password}
                    onChange={setPassword}
                  />

                  {error && (
                    <AlertBanner
                      alert={{
                        variant: "danger",
                        title: "Please Check Step 1",
                        message: error,
                      }}
                    />
                  )}

                  <button
                    type="button"
                    onClick={handleNextInternStep}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-teal-800"
                  >
                    Continue to Location, KYC &amp; College Proof
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              ) : (
                /* ================= INTERN STEP 2 ================= */
                <>
                  <LocationSelector
                    country={country}
                    countryCode={countryCode}
                    state={stateName}
                    city={city}
                    onChange={(next) => {
                      if (next.countryCode !== countryCode) {
                        setKycResult(null);
                      }
                      setCountry(next.country);
                      setCountryCode(next.countryCode);
                      setStateName(next.state);
                      setCity(next.city);
                      setTimezone(getDefaultTimezoneForCountry(next.countryCode));
                    }}
                  />

                  {/* Identity Verification (IDfy KYC) */}
                  <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-teal-700" />
                        <h2 className="text-xs font-bold text-zinc-900">
                          {isIndia
                            ? "Identity Verification — Aadhaar via DigiLocker *"
                            : "Identity Verification — International Passport *"}
                        </h2>
                      </div>
                      {kycResult && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                          <CheckCircle2 className="h-3 w-3" /> KYC Verified
                        </span>
                      )}
                    </div>

                    {kycResult ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-900">
                        <div>
                          <p className="font-bold">{kycResult.message}</p>
                          <p className="mt-0.5 font-mono text-[11px] text-emerald-800">
                            Ref: {kycResult.referenceId}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setKycResult(null)}
                          className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50"
                        >
                          Change
                        </button>
                      </div>
                    ) : isIndia ? (
                      <>
                        <p className="text-[11px] text-zinc-500">
                          Verified via DigiLocker consent flow. For your privacy
                          and compliance, only the masked last 4 digits (
                          <span className="font-mono">XXXX-XXXX-1234</span>) are
                          stored.
                        </p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-zinc-700">
                              Aadhaar Last 4 Digits (or 12-Digit) *
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={12}
                              value={aadhaarInput}
                              onChange={(e) =>
                                setAadhaarInput(
                                  e.target.value.replace(/\D/g, "").slice(0, 12)
                                )
                              }
                              placeholder="e.g. 1234"
                              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-zinc-700">
                              DigiLocker Consent OTP *
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              value={digilockerOtp}
                              onChange={(e) =>
                                setDigilockerOtp(
                                  e.target.value.replace(/\D/g, "").slice(0, 6)
                                )
                              }
                              placeholder="Enter 6-digit OTP (123456)"
                              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm tracking-widest focus:border-teal-600 focus:outline-none"
                            />
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-[11px] text-zinc-500">
                          International interns verify identity with a valid
                          passport. Documents are encrypted and visible only to
                          you and platform administrators.
                        </p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-zinc-700">
                              Passport Number *
                            </label>
                            <input
                              type="text"
                              value={passportNumber}
                              onChange={(e) =>
                                setPassportNumber(e.target.value.toUpperCase())
                              }
                              placeholder="e.g. P1234567"
                              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm uppercase focus:border-teal-600 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-zinc-700">
                              Passport Expiry Date *
                            </label>
                            <input
                              type="date"
                              value={passportExpiry}
                              onChange={(e) => setPassportExpiry(e.target.value)}
                              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                            />
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2">
                          <span className="text-xs text-zinc-600">
                            {passportFileName ? (
                              <span className="font-semibold text-emerald-700">
                                Uploaded: {passportFileName}
                              </span>
                            ) : (
                              "Upload Passport Bio-Page (PDF / JPG / PNG, max 5 MB) *"
                            )}
                          </span>
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100">
                            <Upload className="h-3.5 w-3.5" />
                            {passportFileName ? "Replace" : "Choose File"}
                            <input
                              type="file"
                              accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
                              onChange={(e) => void handlePassportFileChange(e)}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </>
                    )}

                    {!kycResult && (
                      <div className="space-y-2.5 pt-1">
                        <label className="flex items-start gap-2 text-[11px] text-zinc-600">
                          <input
                            type="checkbox"
                            checked={kycConsent}
                            onChange={(e) => setKycConsent(e.target.checked)}
                            className="mt-0.5 h-3.5 w-3.5 rounded border-zinc-300 text-teal-700 focus:ring-teal-600"
                          />
                          <span>
                            I consent to identity verification solely for
                            confirming my eligibility on Global Interns. My
                            masked ID and documents are kept private and never
                            shared with partners.
                          </span>
                        </label>
                        <button
                          type="button"
                          disabled={verifyingKyc}
                          onClick={() => void handleRunIdfyKyc()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-700 disabled:opacity-60"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {verifyingKyc
                            ? "Verifying..."
                            : isIndia
                              ? "Verify Aadhaar via DigiLocker"
                              : "Verify Passport"}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* College ID Card / Bonafide Certificate (Required) */}
                  <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
                    <div className="flex items-center gap-2">
                      <FileCheck2 className="h-4 w-4 text-teal-700" />
                      <h2 className="text-xs font-bold text-zinc-900">
                        Student Verification — College ID or Bonafide Certificate *
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-700">
                          Document Type *
                        </label>
                        <select
                          value={collegeProofType}
                          onChange={(e) =>
                            setCollegeProofType(
                              e.target.value as
                                | "college_id"
                                | "bonafide_certificate"
                            )
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                        >
                          <option value="college_id">College ID Card</option>
                          <option value="bonafide_certificate">
                            Bonafide Certificate
                          </option>
                        </select>
                      </div>
                      <div className="flex flex-col justify-end">
                        <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-teal-600 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 transition hover:bg-teal-100">
                          <Upload className="h-3.5 w-3.5" />
                          {collegeProofFileName
                            ? "Replace Document"
                            : "Upload PDF / JPG / PNG (Max 5 MB)"}
                          <input
                            type="file"
                            accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
                            onChange={(e) => void handleCollegeProofChange(e)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                    {collegeProofFileName ? (
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Attached: {collegeProofFileName}
                      </p>
                    ) : (
                      <p className="text-[11px] text-zinc-500">
                        Required to confirm student status. Viewable only by you
                        and Global Interns administrators.
                      </p>
                    )}
                  </div>

                  {error && (
                    <AlertBanner
                      alert={{
                        variant: "danger",
                        title: "Registration Error",
                        message: error,
                      }}
                    />
                  )}

                  <div className="flex flex-col-reverse gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setInternStep(1);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !kycResult || !collegeProofBase64}
                      className="flex-1 rounded-lg bg-teal-700 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading
                        ? "Creating account..."
                        : !kycResult
                          ? "Complete Identity Verification to Sign Up"
                          : !collegeProofBase64
                            ? "Upload College ID / Bonafide to Sign Up"
                            : "Create Global Intern Account"}
                    </button>
                  </div>
                </>
              )
            ) : (
              /* ================= PARTNER REGISTRATION ================= */
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Partner / Organization Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={partnerName}
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder="e.g. CloudSpark Labs"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Primary Contact Person *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="e.g. Priya Sharma"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <LocationSelector
                  countryLabel="HQ Country *"
                  country={country}
                  countryCode={countryCode}
                  state={stateName}
                  city={city}
                  onChange={(next) => {
                    setCountry(next.country);
                    setCountryCode(next.countryCode);
                    setStateName(next.state);
                    setCity(next.city);
                    setTimezone(getDefaultTimezoneForCountry(next.countryCode));
                    if (!phoneVerified && next.countryMeta?.phoneSupported) {
                      setPhoneCountryCode(next.countryCode);
                    }
                  }}
                />

                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hr@company.com"
                    className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <PhoneInputWithOtp
                  label="Mobile Number (OTP Verification Required) *"
                  countryCode={phoneCountryCode}
                  nationalNumber={phoneNational}
                  onCountryCodeChange={setPhoneCountryCode}
                  onNationalNumberChange={setPhoneNational}
                  verified={phoneVerified}
                  onVerifiedChange={(ok, e164, otp) => {
                    setPhoneVerified(ok);
                    setVerifiedE164(e164);
                    setVerifiedPhoneOtp(otp);
                  }}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Contact Title / Role
                    </label>
                    <input
                      type="text"
                      value={contactRole}
                      onChange={(e) => setContactRole(e.target.value)}
                      placeholder="HR Lead / CTO"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Industry / Sector *
                    </label>
                    <input
                      type="text"
                      required
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      placeholder="FinTech, EdTech, AI..."
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Company Size
                    </label>
                    <select
                      value={companySize}
                      onChange={(e) => setCompanySize(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    >
                      {COMPANY_SIZES.map((sz) => (
                        <option key={sz} value={sz}>
                          {sz}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Official Website
                    </label>
                    <input
                      type="url"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://partner.com"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Reg. / Tax ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value)}
                      placeholder="CIN / EIN / VAT / ACN"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Organization Description
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Briefly describe what your organization builds and the internships you host..."
                    className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <PasswordStrengthInput
                  value={password}
                  onChange={setPassword}
                />

                {error && (
                  <AlertBanner
                    alert={{
                      variant: "danger",
                      title: "Registration Error",
                      message: error,
                    }}
                  />
                )}

                <button
                  type="submit"
                  disabled={
                    loading ||
                    !phoneVerified ||
                    !passwordStatus.isValid
                  }
                  className="w-full rounded-lg bg-teal-700 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? "Creating account..."
                    : !phoneVerified
                      ? "Verify Mobile OTP to Continue"
                      : "Register Partner (Pending Admin Approval)"}
                </button>
              </>
            )}
          </form>

          <p className="mt-5 text-center text-xs text-zinc-600">
            Already registered?{" "}
            <Link to="/login" className="font-bold text-teal-700 hover:underline">
              Login
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
