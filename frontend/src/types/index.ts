export type UserRole = "student" | "company" | "admin";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  approvalStatus?: ApprovalStatus;
  university?: string;
}

export interface StudentRecord {
  id: string;
  fullName: string;
  email: string;
  university: string;
  degreeProgram?: string;
  skills: string[];
  githubUrl?: string;
  createdAt: string;
  applicationsCount?: number;
  enrolledCount?: number;
}

export interface CompanyAccount {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  sector: string;
  websiteUrl?: string;
  description?: string;
  initials: string;
  accent: string;
  approvalStatus: ApprovalStatus;
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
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
  createdAt?: string;
  applicantsCount?: number;
}

export type ApplicationStatus =
  | "submitted"
  | "selected"
  | "rejected"
  | "enrolled"
  | "completed";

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
  review?: PerformanceReview | null;
}

export interface AdminOverview {
  counts: {
    students: number;
    companies: number;
    approvedCompanies: number;
    pendingCompanies: number;
    rejectedCompanies: number;
    activeInternships: number;
    completedInternships: number;
  };
  companies: CompanyAccount[];
  internships: Internship[];
  students: StudentRecord[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

