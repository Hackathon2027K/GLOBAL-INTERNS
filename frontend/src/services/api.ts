import { getBearerToken } from "../lib/supabase";
import type {
  AdminOverview,
  ApiResponse,
  Application,
  AuthUser,
  CompanyAccount,
  Internship,
  MilestoneUpdate,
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
    const json = (await response.json()) as ApiResponse<T>;
    if (!response.ok && json.success !== false) {
      return {
        success: false,
        data: null,
        error: json.error || `Request failed with status ${response.status}`,
      };
    }
    return json;
  } catch {
    return {
      success: false,
      data: null,
      error: "Unable to reach the Nuxt 3 REST API server.",
    };
  }
}

export const api = {
  login(role: UserRole, email?: string) {
    return request<{ token: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ role, email }),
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

  createInternship(payload: {
    title: string;
    duration: string;
    skills: string[];
    eligibility: string;
    description: string;
    terms: string[];
  }) {
    return request<Internship>("/internships", {
      method: "POST",
      body: JSON.stringify(payload),
    });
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

  submitMilestone(payload: {
    applicationId: string;
    weekNumber?: number;
    summary: string;
    artifactUrl?: string;
  }) {
    return request<MilestoneUpdate>("/milestones", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  verifyMilestone(id: string) {
    return request<MilestoneUpdate>(
      `/milestones/${encodeURIComponent(id)}/verify`,
      {
        method: "PATCH",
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

  approveCompany(id: string) {
    return request<CompanyAccount>(
      `/admin/companies/${encodeURIComponent(id)}/approve`,
      {
        method: "PATCH",
      }
    );
  },
};
