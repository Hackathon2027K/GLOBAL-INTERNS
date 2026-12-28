import { getBearerToken } from "../lib/supabase";
import type {
  AdminOverview,
  ApiResponse,
  Application,
  AuthUser,
  InternRecord,
  Internship,
  PartnerAccount,
  PerformanceReview,
  UserRole,
} from "../types";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? "/api/v1" : "http://localhost:3000/api/v1");

export interface AuthSessionPayload {
  token: string;
  refreshToken?: string;
  expiresAt?: number;
  user: AuthUser;
}

interface AuthEventHandlers {
  onSessionRefreshed?: (session: AuthSessionPayload) => void;
  onSessionExpired?: () => void;
}

let authHandlers: AuthEventHandlers = {};
let inflightRefresh: Promise<string | null> | null = null;

export function setAuthEventHandlers(handlers: AuthEventHandlers) {
  authHandlers = handlers;
}

export function isJwtExpired(token: string, bufferSeconds = 60): boolean {
  const storedExp = Number(localStorage.getItem("gi_expires_at") || "0");
  const nowSec = Math.floor(Date.now() / 1000);
  if (storedExp > 0) {
    return nowSec >= storedExp - bufferSeconds;
  }

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp !== "number") return false;
    return nowSec >= payload.exp - bufferSeconds;
  } catch {
    return true;
  }
}

export function clearStoredAuth(markExpired = false) {
  if (markExpired) {
    try {
      const rawUser = localStorage.getItem("gi_user");
      if (rawUser) {
        const parsed = JSON.parse(rawUser) as { role?: UserRole };
        if (parsed.role) {
          sessionStorage.setItem("gi_expired_role", parsed.role);
        }
      }
      sessionStorage.setItem("gi_session_expired", "1");
    } catch {
      // ignore storage errors
    }
  }
  localStorage.removeItem("gi_token");
  localStorage.removeItem("gi_refresh_token");
  localStorage.removeItem("gi_expires_at");
  localStorage.removeItem("gi_user");
}

export async function refreshSessionSingleFlight(): Promise<string | null> {
  if (inflightRefresh) return inflightRefresh;

  inflightRefresh = (async () => {
    const refreshToken = localStorage.getItem("gi_refresh_token");
    if (!refreshToken) {
      clearStoredAuth(true);
      authHandlers.onSessionExpired?.();
      return null;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      const json = (await res.json()) as ApiResponse<AuthSessionPayload>;
      if (!res.ok || !json.success || !json.data?.token) {
        clearStoredAuth(true);
        authHandlers.onSessionExpired?.();
        return null;
      }

      const session = json.data;
      localStorage.setItem("gi_token", session.token);
      if (session.refreshToken) {
        localStorage.setItem("gi_refresh_token", session.refreshToken);
      }
      if (session.expiresAt) {
        localStorage.setItem("gi_expires_at", String(session.expiresAt));
      }
      if (session.user) {
        localStorage.setItem("gi_user", JSON.stringify(session.user));
      }
      authHandlers.onSessionRefreshed?.(session);
      return session.token;
    } catch {
      return null;
    }
  })().finally(() => {
    inflightRefresh = null;
  });

  return inflightRefresh;
}

function isPublicAuthPath(path: string): boolean {
  return (
    path === "/auth/login" ||
    path === "/auth/register" ||
    path === "/auth/refresh"
  );
}

function isPublicReadPath(path: string, method: string): boolean {
  if (method.toUpperCase() !== "GET") return false;
  if (path === "/health") return true;
  if (path === "/internships" || path.startsWith("/internships?")) return true;
  if (path.startsWith("/internships/") && path !== "/internships/mine") return true;
  return false;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  hasRetried = false
): Promise<ApiResponse<T>> {
  const method = (options.method || "GET").toUpperCase();
  const skipAuth = isPublicAuthPath(path);
  let token: string | null = skipAuth ? null : await getBearerToken();

  // Proactively refresh near-expired / expired JWTs BEFORE sending requests
  if (token && isJwtExpired(token, 60)) {
    const refreshed = await refreshSessionSingleFlight();
    if (refreshed) {
      token = refreshed;
    } else if (isPublicReadPath(path, method)) {
      // Still allow browsing public internships without a token
      token = null;
    } else {
      return {
        success: false,
        data: null,
        error: "Your session has expired. Please sign in again.",
      };
    }
  }

  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });

    // Reactive single retry if backend still rejects token with 401
    if (response.status === 401 && !skipAuth && token && !hasRetried) {
      const refreshed = await refreshSessionSingleFlight();
      if (refreshed) {
        return request<T>(path, options, true);
      }
      return {
        success: false,
        data: null,
        error: "Your session has expired. Please sign in again.",
      };
    }

    const json = (await response.json()) as ApiResponse<T> & {
      statusMessage?: string;
      message?: string;
    };
    if (!response.ok || json.success === false) {
      return {
        success: false,
        data: null,
        error:
          json.error ||
          json.statusMessage ||
          json.message ||
          `Request failed with status ${response.status}`,
      };
    }
    return json;
  } catch {
    return {
      success: false,
      data: null,
      error: "Unable to reach the Global Interns API server.",
    };
  }
}

export const api = {
  login(payload: { email: string; password: string; expectedRole: UserRole }) {
    return request<AuthSessionPayload>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  register(payload: {
    role: "intern" | "partner";
    firstName?: string;
    lastName?: string;
    fullName?: string;
    email: string;
    emailOtp?: string;
    password: string;
    country: string;
    countryCode?: string;
    state?: string;
    city?: string;
    phone: string;
    phoneCountryCode?: string;
    phoneOtp: string;
    timezone?: string;
    preferredLanguage?: string;
    university?: string;
    degreeProgram?: string;
    graduationYear?: number | string;
    skills?: string[];
    githubUrl?: string;
    linkedinUrl?: string;
    // Intern KYC & College Proof
    kycProvider?: string;
    kycType?: "aadhaar_digilocker" | "passport";
    kycReferenceId?: string;
    kycNumberMasked?: string;
    kycIssuingCountry?: string;
    kycExpiryDate?: string;
    kycConsent?: boolean;
    passportDocBase64?: string;
    passportDocFileName?: string;
    collegeProofType?: "college_id" | "bonafide_certificate";
    collegeProofBase64?: string;
    collegeProofFileName?: string;
    // Partner fields
    partnerName?: string;
    contactName?: string;
    contactRole?: string;
    sector?: string;
    companySize?: string;
    registrationNumber?: string;
    websiteUrl?: string;
    description?: string;
  }) {
    return request<AuthSessionPayload>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  sendEmailOtp(payload: { email: string }) {
    return request<{
      sent: boolean;
      email: string;
      expiresInSeconds: number;
      sandboxNote: string;
    }>("/auth/email/send-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  verifyEmailOtp(payload: { email: string; otp: string }) {
    return request<{ verified: boolean; email: string }>(
      "/auth/email/verify-otp",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  checkEmailVerified(payload: { email: string }) {
    return request<{ verified: boolean; email: string }>(
      "/auth/email/check-verified",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  verifyKyc(payload: {
    kycType: "aadhaar_digilocker" | "passport";
    fullName?: string;
    aadhaarInput?: string;
    digilockerOtp?: string;
    passportNumber?: string;
    issuingCountry?: string;
    expiryDate?: string;
    consent: boolean;
  }) {
    return request<{
      verified: boolean;
      provider: "idfy_sandbox" | "idfy_live";
      kycType: "aadhaar_digilocker" | "passport";
      referenceId: string;
      maskedNumber: string;
      issuingCountry?: string;
      expiryDate?: string;
      message: string;
    }>("/kyc/verify", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getKycDocumentUrl(internId: string, kind: "college" | "passport" = "college") {
    return request<{ signedUrl: string; expiresInSeconds: number; kind: string }>(
      `/kyc/document/${encodeURIComponent(internId)}?kind=${kind}`
    );
  },

  uploadCollegeProof(payload: {
    proofType: "college_id" | "bonafide_certificate";
    fileName: string;
    contentBase64: string;
  }) {
    return request<{ proofType: string; collegeProofPath: string }>(
      "/intern/college-proof",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  reviewInternKyc(
    id: string,
    payload: { status: "verified" | "rejected"; reason?: string }
  ) {
    return request<InternRecord>(
      `/admin/interns/${encodeURIComponent(id)}/kyc`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  sendPhoneOtp(payload: { phone: string; countryCode?: string }) {
    return request<{
      sent: boolean;
      phoneE164: string;
      formatted: string;
      expiresInSeconds: number;
      sandboxNote: string;
    }>("/auth/phone/send-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  verifyPhoneOtp(payload: {
    phone: string;
    countryCode?: string;
    otp: string;
  }) {
    return request<{
      verified: boolean;
      phoneE164: string;
      formatted: string;
    }>("/auth/phone/verify-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  me() {
    return request<AuthUser>("/auth/me");
  },

  getInternProfile() {
    return request<InternRecord>("/intern/profile");
  },

  updateInternProfile(payload: {
    firstName?: string;
    lastName?: string;
    fullName: string;
    country: string;
    state?: string;
    city?: string;
    phone?: string;
    timezone?: string;
    preferredLanguage?: string;
    university?: string;
    degreeProgram?: string;
    graduationYear?: number | string;
    skills: string[];
    githubUrl?: string;
    portfolioUrl?: string;
    linkedinUrl?: string;
    resumeUrl?: string;
  }) {
    return request<InternRecord>("/intern/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  uploadInternResume(payload: { fileName: string; contentBase64: string }) {
    return request<{
      resumePath: string;
      resumeReference: string;
      sizeBytes: number;
    }>("/intern/resume", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getSignedResumeUrl(internId: string) {
    return request<{ signedUrl: string; expiresInSeconds: number }>(
      `/resumes/${encodeURIComponent(internId)}`
    );
  },

  getPartnerProfile() {
    return request<PartnerAccount>("/partner/profile");
  },

  resubmitPartner() {
    return request<PartnerAccount>("/partner/resubmit", {
      method: "POST",
    });
  },

  updatePartnerProfile(payload: {
    partnerName: string;
    contactName: string;
    country: string;
    state?: string;
    city?: string;
    phone?: string;
    timezone?: string;
    sector: string;
    companySize?: string;
    registrationNumber?: string;
    websiteUrl?: string;
    description?: string;
  }) {
    return request<PartnerAccount>("/partner/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  listInternships(q?: string, skill?: string) {
    const params = new URLSearchParams();
    if (q?.trim()) params.set("q", q.trim());
    if (skill && skill !== "All") params.set("skill", skill);
    const qs = params.toString();
    return request<Internship[]>(`/internships${qs ? `?${qs}` : ""}`);
  },

  getInternship(id: string) {
    return request<Internship>(`/internships/${encodeURIComponent(id)}`);
  },

  listMyInternships() {
    return request<Internship[]>("/internships/mine");
  },

  createInternship(payload: {
    title: string;
    duration: string;
    mode?: "Remote" | "Hybrid" | "On-Site";
    skills: string[];
    eligibility: string;
    description: string;
    terms: string[];
    spotsAvailable?: number;
    deadline?: string;
  }) {
    return request<Internship>("/internships", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateInternship(
    id: string,
    payload: {
      title?: string;
      duration?: string;
      mode?: "Remote" | "Hybrid" | "On-Site";
      skills?: string[];
      eligibility?: string;
      description?: string;
      terms?: string[];
      spotsAvailable?: number;
      deadline?: string;
      status?: "open" | "closed";
      resubmitForApproval?: boolean;
    }
  ) {
    return request<Internship>(`/internships/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  deleteInternship(id: string) {
    return request<{ deleted: boolean; id: string }>(
      `/internships/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },

  listApplications() {
    return request<Application[]>("/applications");
  },

  submitApplication(payload: {
    internshipId: string;
    resumeUrl: string;
    bio: string;
    skills: string[];
    githubUrl?: string;
    portfolioUrls?: string[];
  }) {
    return request<Application>("/applications", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  decideApplication(id: string, decision: "selected" | "rejected") {
    return request<Application>(
      `/applications/${encodeURIComponent(id)}/decision`,
      {
        method: "PATCH",
        body: JSON.stringify({ decision }),
      }
    );
  },

  acceptOffer(id: string) {
    return request<Application>(
      `/applications/${encodeURIComponent(id)}/accept-offer`,
      {
        method: "POST",
      }
    );
  },

  submitReview(payload: {
    applicationId: string;
    rating: number;
    comment: string;
    completionStatus: "Completed" | "Not Completed";
  }) {
    return request<PerformanceReview>("/reviews", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getAdminOverview() {
    return request<AdminOverview>("/admin/overview");
  },

  approvePartner(id: string) {
    return request<PartnerAccount>(
      `/admin/partners/${encodeURIComponent(id)}/approve`,
      { method: "PATCH" }
    );
  },

  rejectPartner(id: string, reason?: string) {
    return request<PartnerAccount>(
      `/admin/partners/${encodeURIComponent(id)}/reject`,
      {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      }
    );
  },

  approveInternship(id: string) {
    return request<Internship>(
      `/admin/internships/${encodeURIComponent(id)}/approve`,
      { method: "PATCH" }
    );
  },

  rejectInternship(id: string, reason?: string) {
    return request<Internship>(
      `/admin/internships/${encodeURIComponent(id)}/reject`,
      {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      }
    );
  },
};
