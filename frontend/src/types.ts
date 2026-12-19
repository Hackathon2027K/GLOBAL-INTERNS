export type UserRole = "student" | "company" | "admin";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  companyApproved?: boolean;
  university?: string;
}

export interface CompanyAccount {
  id: string;
  name: string;
  email: string;
  sector: string;
  initials: string;
  accent: string;
  approved: boolean;
  createdAt: string;
}

export interface Internship {
  id: string;
  companyId: string;
  companyName: string;
  companySector: string;
  companyInitials: string;
  companyAccent: string;
  title: string;
  duration: string;
  mode: "Virtual / Remote";
  skills: string[];
  eligibility: string;
  description: string;
  deliverables: string[];
  terms: string[];
  spotsAvailable: number;
  deadline: string;
  status: "open" | "closed";
}

export type ApplicationStatus =
  | "submitted"
  | "selected"
  | "rejected"
  | "enrolled"
  | "completed";

export interface MilestoneUpdate {
  id: string;
  applicationId: string;
  weekNumber: number;
  summary: string;
  artifactUrl?: string;
  verifiedByCompany: boolean;
  submittedAt: string;
}

export interface PerformanceReview {
  id: string;
  applicationId: string;
  rating: number;
  comment: string;
  completionStatus: "Completed" | "Not Completed";
  reviewerName: string;
  createdAt: string;
}

export interface Application {
  id: string;
  internshipId: string;
  internshipTitle: string;
  companyId: string;
  companyName: string;
  duration: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  resumeUrl: string;
  bio: string;
  skills: string[];
  githubUrl?: string;
  portfolioUrls: string[];
  status: ApplicationStatus;
  termsAccepted: boolean;
  submittedAt: string;
  milestones?: MilestoneUpdate[];
  review?: PerformanceReview | null;
}

export interface AdminOverview {
  counts: {
    students: number;
    companies: number;
    approvedCompanies: number;
    pendingCompanies: number;
    activeInternships: number;
    completedInternships: number;
  };
  companies: CompanyAccount[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}
