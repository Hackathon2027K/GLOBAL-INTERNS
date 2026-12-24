import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Building2, Globe, GraduationCap } from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { Navbar } from "../../components/layout/Navbar";
import { AlertBanner } from "../../components/ui/AlertBanner";
import { CountrySelect } from "../../components/ui/CountrySelect";
import { PhoneInputWithOtp } from "../../components/ui/PhoneInputWithOtp";
import { useAuth } from "../../context/AuthContext";
import { COMMON_LANGUAGES, COMPANY_SIZES } from "../../data/countries";

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole =
    searchParams.get("role") === "partner" ? "partner" : "intern";

  const { register } = useAuth();
  const navigate = useNavigate();

  const detectedTz =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "UTC";

  const [role, setRole] = useState<"intern" | "partner">(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Shared Global Location & Verified Phone state
  const [country, setCountry] = useState("India");
  const [countryCode, setCountryCode] = useState("IN");
  const [city, setCity] = useState("");
  const [timezone, setTimezone] = useState(detectedTz);
  const [phoneCountryCode, setPhoneCountryCode] = useState("IN");
  const [phoneNational, setPhoneNational] = useState("");
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [verifiedE164, setVerifiedE164] = useState("");
  const [verifiedOtp, setVerifiedOtp] = useState("");

  // Intern fields
  const [fullName, setFullName] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<string>("English");
  const [university, setUniversity] = useState("");
  const [degreeProgram, setDegreeProgram] = useState("");
  const [graduationYear, setGraduationYear] = useState("2026");
  const [skillsText, setSkillsText] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!phoneVerified || !verifiedE164 || !verifiedOtp) {
      setError(
        "Please validate and verify your phone number with OTP (use 123456 in sandbox mode) before creating your account."
      );
      return;
    }

    setLoading(true);

    const res =
      role === "intern"
        ? await register({
            role: "intern",
            email,
            password,
            country,
            countryCode,
            city,
            phone: verifiedE164,
            phoneCountryCode,
            phoneOtp: verifiedOtp,
            timezone,
            preferredLanguage,
            fullName,
            university,
            degreeProgram,
            graduationYear: graduationYear || undefined,
            skills: skillsText
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            githubUrl: githubUrl || undefined,
            linkedinUrl: linkedinUrl || undefined,
          })
        : await register({
            role: "partner",
            email,
            password,
            country,
            countryCode,
            city,
            phone: verifiedE164,
            phoneCountryCode,
            phoneOtp: verifiedOtp,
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
                  ? "Join structured international virtual internships from anywhere in the world."
                  : "Register your organization globally. New partners require Admin approval before posting."}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-800">
              <Globe className="h-3.5 w-3.5" /> Worldwide
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {role === "intern" ? (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Aisha Patel"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Country *
                    </label>
                    <CountrySelect
                      className="mt-1"
                      value={country}
                      onChange={(name, meta) => {
                        setCountry(name);
                        setCountryCode(meta.code);
                        if (!phoneVerified && meta.phoneSupported) {
                          setPhoneCountryCode(meta.code);
                        }
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Bengaluru / London"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Time Zone
                    </label>
                    <input
                      type="text"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      placeholder="Asia/Kolkata"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Preferred Language
                    </label>
                    <select
                      value={preferredLanguage}
                      onChange={(e) => setPreferredLanguage(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    >
                      {COMMON_LANGUAGES.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <PhoneInputWithOtp
                  label="Phone / WhatsApp Number (OTP Verification Required) *"
                  countryCode={phoneCountryCode}
                  nationalNumber={phoneNational}
                  onCountryCodeChange={setPhoneCountryCode}
                  onNationalNumberChange={setPhoneNational}
                  verified={phoneVerified}
                  onVerifiedChange={(ok, e164, otp) => {
                    setPhoneVerified(ok);
                    setVerifiedE164(e164);
                    setVerifiedOtp(otp);
                  }}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-semibold text-zinc-700">
                      University / College *
                    </label>
                    <input
                      type="text"
                      required
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      placeholder="e.g. Anna University"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Degree Program
                    </label>
                    <input
                      type="text"
                      value={degreeProgram}
                      onChange={(e) => setDegreeProgram(e.target.value)}
                      placeholder="B.Tech CS — Year 3"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Graduation Year
                    </label>
                    <input
                      type="number"
                      min={2020}
                      max={2035}
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder="2027"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Key Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    placeholder="React, Python, SQL"
                    className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      GitHub URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      LinkedIn URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>
              </>
            ) : (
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      HQ Country *
                    </label>
                    <CountrySelect
                      className="mt-1"
                      value={country}
                      onChange={(name, meta) => {
                        setCountry(name);
                        setCountryCode(meta.code);
                        if (!phoneVerified && meta.phoneSupported) {
                          setPhoneCountryCode(meta.code);
                        }
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      City / HQ *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Singapore / Austin"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      HQ Time Zone
                    </label>
                    <input
                      type="text"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      placeholder="UTC / America/New_York"
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <PhoneInputWithOtp
                  label="Business Phone (OTP Verification Required) *"
                  countryCode={phoneCountryCode}
                  nationalNumber={phoneNational}
                  onCountryCodeChange={setPhoneCountryCode}
                  onNationalNumberChange={setPhoneNational}
                  verified={phoneVerified}
                  onVerifiedChange={(ok, e164, otp) => {
                    setPhoneVerified(ok);
                    setVerifiedE164(e164);
                    setVerifiedOtp(otp);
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
                    placeholder="Briefly describe what your organization builds and what virtual cohorts you host..."
                    className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div className="grid grid-cols-1 gap-3 border-t border-zinc-100 pt-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-700">
                  Email *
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
              <div>
                <label className="block text-xs font-semibold text-zinc-700">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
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

            <button
              type="submit"
              disabled={loading || !phoneVerified}
              className="w-full rounded-lg bg-teal-700 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Creating account..."
                : !phoneVerified
                  ? "Verify Phone OTP to Continue"
                  : role === "intern"
                    ? "Sign up as Global Intern"
                    : "Register Partner (Pending Admin Approval)"}
            </button>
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
