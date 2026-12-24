export type UserRole = "intern" | "partner" | "admin";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  approvalStatus?: ApprovalStatus;
  university?: string;
}

export interface InternRecord {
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

export interface PartnerAccount {
  id: string;
  partnerName: string;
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
  partnerId: string;
  partnerName: string;
  partnerSector: string;
  partnerInitials: string;
  partnerAccent: string;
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
  partnerId: string;
  partnerName: string;
  duration: string;
  internId: string;
  internName: string;
  internEmail: string;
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
    interns: number;
    partners: number;
    approvedPartners: number;
    pendingPartners: number;
    rejectedPartners: number;
    activeInternships: number;
    completedInternships: number;
  };
  partners: PartnerAccount[];
  internships: Internship[];
  interns: InternRecord[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}
