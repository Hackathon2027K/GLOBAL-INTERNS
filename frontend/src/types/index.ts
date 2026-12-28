export type UserRole = "intern" | "partner" | "admin";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  approvalStatus?: ApprovalStatus;
  rejectionReason?: string;
  university?: string;
}

export interface InternRecord {
  id: string;
  firstName?: string;
  lastName?: string;
  fullName: string;
  email: string;
  emailVerified?: boolean;
  country?: string;
  countryCode?: string;
  state?: string;
  city?: string;
  phone?: string;
  phoneVerified?: boolean;
  timezone?: string;
  preferredLanguage?: string;
  university: string;
  degreeProgram?: string;
  graduationYear?: number;
  skills: string[];
  githubUrl?: string;
  portfolioUrl?: string;
  linkedinUrl?: string;
  resumePath?: string;
  resumeUrl?: string;
  kycProvider?: string;
  kycType?: "aadhaar_digilocker" | "passport" | string;
  kycStatus?: "pending" | "verified" | "rejected" | string;
  kycReferenceId?: string;
  kycNumberMasked?: string;
  kycIssuingCountry?: string;
  kycExpiryDate?: string;
  kycDocPath?: string;
  kycConsentAt?: string;
  kycVerifiedAt?: string;
  kycRejectionReason?: string;
  collegeProofType?: "college_id" | "bonafide_certificate" | string;
  collegeProofPath?: string;
  createdAt: string;
  applicationsCount?: number;
  enrolledCount?: number;
}

export interface PartnerSubscriptionInfo {
  plan: "free" | "starter" | "growth" | "enterprise" | string;
  status: "active" | "trialing" | "past_due" | "canceled" | string;
  postLimit: number;
  postsUsed: number;
  billingEnabled: boolean;
}

export interface PartnerAccount {
  id: string;
  partnerName: string;
  contactName: string;
  contactRole?: string;
  email: string;
  emailVerified?: boolean;
  country?: string;
  countryCode?: string;
  state?: string;
  city?: string;
  phone?: string;
  phoneVerified?: boolean;
  timezone?: string;
  sector: string;
  companySize?: string;
  registrationNumber?: string;
  websiteUrl?: string;
  description?: string;
  initials: string;
  accent: string;
  approvalStatus: ApprovalStatus;
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  subscriptionPlan?: string;
  subscriptionStatus?: string;
  subscriptionPostLimit?: number;
  subscription?: PartnerSubscriptionInfo;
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
  mode: "Remote" | "Hybrid" | "On-Site" | string;
  skills: string[];
  eligibility: string;
  description: string;
  deliverables: string[];
  terms: string[];
  spotsAvailable: number;
  deadline: string;
  status: "open" | "closed";
  approvalStatus?: ApprovalStatus;
  rejectionReason?: string;
  reviewedAt?: string;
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

export interface AdminReviewRecord extends PerformanceReview {
  internName: string;
  internshipTitle: string;
  partnerName: string;
}

export interface AdminOverview {
  counts: {
    interns: number;
    partners: number;
    approvedPartners: number;
    pendingPartners: number;
    rejectedPartners: number;
    activeInternships: number;
    pendingInternships: number;
    completedInternships: number;
    totalApplications: number;
    totalReviews: number;
  };
  partners: PartnerAccount[];
  internships: Internship[];
  interns: InternRecord[];
  applications: Application[];
  reviews: AdminReviewRecord[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}
