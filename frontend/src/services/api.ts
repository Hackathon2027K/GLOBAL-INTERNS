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

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = await getBearerToken();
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
    return request<{ token: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  register(payload: {
    role: "intern" | "partner";
    email: string;
    password: string;
    country: string;
    city?: string;
    phone?: string;
    timezone?: string;
    fullName?: string;
    university?: string;
    degreeProgram?: string;
    skills?: string[];
    githubUrl?: string;
    linkedinUrl?: string;
    partnerName?: string;
    contactName?: string;
    sector?: string;
    companySize?: string;
    registrationNumber?: string;
    websiteUrl?: string;
    description?: string;
  }) {
    return request<{ token: string; user: AuthUser }>("/auth/register", {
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
    fullName: string;
    country: string;
    city?: string;
    phone?: string;
    timezone?: string;
    university: string;
    degreeProgram?: string;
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
    city?: string;
    phone?: string;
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
