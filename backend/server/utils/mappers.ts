const ACCENT_PALETTE = [
  "bg-teal-100 text-teal-800",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-800",
  "bg-zinc-200 text-zinc-800",
  "bg-cyan-100 text-cyan-800",
];

export const REJECTED_MARKER_PREFIX = "__GI_REJECTED__:";

export function isMissingSchemaColumnError(
  err?: { message?: string; code?: string } | null
): boolean {
  if (!err?.message) return false;
  const msg = err.message.toLowerCase();
  return (
    err.code === "PGRST204" ||
    err.code === "42703" ||
    msg.includes("schema cache") ||
    msg.includes("does not exist")
  );
}

export function isMissingApprovalColumnError(
  err?: { message?: string; code?: string } | null
): boolean {
  if (!err?.message) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes("approval_status") ||
    msg.includes("rejection_reason") ||
    msg.includes("reviewed_by") ||
    msg.includes("reviewed_at")
  );
}

export function stripInternalDeliverables(items: unknown): string[] {
  if (!Array.isArray(items)) return [];
  return (items as unknown[])
    .map((x) => String(x))
    .filter((s) => !s.startsWith("__GI_"));
}

export function makeInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("")
      .slice(0, 2) || "PT"
  );
}

export function pickAccent(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash + seed.charCodeAt(i)) % ACCENT_PALETTE.length;
  }
  return ACCENT_PALETTE[hash];
}

export function toDateOnly(value?: string | null): string {
  if (!value) return "";
  return String(value).slice(0, 10);
}

export function mapPartnerRow(row: Record<string, unknown>) {
  const partnerName = String(row.partner_name ?? "");
  const id = String(row.id ?? "");
  return {
    id,
    partnerName,
    contactName: String(row.contact_name ?? ""),
    contactRole: (row.contact_role as string | null) ?? undefined,
    email: String(row.email ?? ""),
    emailVerified: Boolean(row.email_verified),
    country: (row.country as string | null) ?? undefined,
    countryCode: (row.country_code as string | null) ?? undefined,
    state: (row.state as string | null) ?? undefined,
    city: (row.city as string | null) ?? undefined,
    phone: (row.phone as string | null) ?? undefined,
    phoneVerified: Boolean(row.phone_verified),
    timezone: (row.timezone as string | null) ?? undefined,
    sector: String(row.sector ?? ""),
    companySize: (row.company_size as string | null) ?? undefined,
    registrationNumber: (row.registration_number as string | null) ?? undefined,
    websiteUrl: (row.website_url as string | null) ?? undefined,
    description: (row.description as string | null) ?? undefined,
    initials: makeInitials(partnerName),
    accent: pickAccent(id || partnerName),
    approvalStatus: String(row.approval_status ?? "pending"),
    rejectionReason: (row.rejection_reason as string | null) ?? undefined,
    reviewedBy: (row.reviewed_by as string | null) ?? undefined,
    reviewedAt: row.reviewed_at ? toDateOnly(String(row.reviewed_at)) : undefined,
    subscriptionPlan: String(row.subscription_plan ?? "free"),
    subscriptionStatus: String(row.subscription_status ?? "active"),
    subscriptionPostLimit: Number(row.subscription_post_limit ?? 5),
    createdAt: toDateOnly(row.created_at as string | null),
  };
}

export function mapInternRow(
  row: Record<string, unknown>,
  extras?: { applicationsCount?: number; enrolledCount?: number }
) {
  return {
    id: String(row.id ?? ""),
    firstName: (row.first_name as string | null) ?? undefined,
    lastName: (row.last_name as string | null) ?? undefined,
    fullName: String(row.full_name ?? ""),
    email: String(row.email ?? ""),
    emailVerified: Boolean(row.email_verified),
    country: (row.country as string | null) ?? undefined,
    countryCode: (row.country_code as string | null) ?? undefined,
    state: (row.state as string | null) ?? undefined,
    city: (row.city as string | null) ?? undefined,
    phone: (row.phone as string | null) ?? undefined,
    phoneVerified: Boolean(row.phone_verified),
    timezone: (row.timezone as string | null) ?? undefined,
    preferredLanguage: (row.preferred_language as string | null) ?? undefined,
    university: String(row.university ?? ""),
    degreeProgram: (row.degree_program as string | null) ?? undefined,
    graduationYear:
      row.graduation_year != null ? Number(row.graduation_year) : undefined,
    skills: Array.isArray(row.skills) ? (row.skills as string[]) : [],
    githubUrl: (row.github_url as string | null) ?? undefined,
    portfolioUrl: (row.portfolio_url as string | null) ?? undefined,
    linkedinUrl: (row.linkedin_url as string | null) ?? undefined,
    resumePath: (row.resume_path as string | null) ?? undefined,
    resumeUrl: (row.resume_url as string | null) ?? undefined,
    kycProvider: (row.kyc_provider as string | null) ?? undefined,
    kycType: (row.kyc_type as string | null) ?? undefined,
    kycStatus: String(row.kyc_status ?? "pending"),
    kycReferenceId: (row.kyc_reference_id as string | null) ?? undefined,
    kycNumberMasked: (row.kyc_number_masked as string | null) ?? undefined,
    kycIssuingCountry: (row.kyc_issuing_country as string | null) ?? undefined,
    kycExpiryDate: row.kyc_expiry_date
      ? toDateOnly(String(row.kyc_expiry_date))
      : undefined,
    kycDocPath: (row.kyc_doc_path as string | null) ?? undefined,
    kycConsentAt: row.kyc_consent_at
      ? toDateOnly(String(row.kyc_consent_at))
      : undefined,
    kycVerifiedAt: row.kyc_verified_at
      ? toDateOnly(String(row.kyc_verified_at))
      : undefined,
    kycRejectionReason: (row.kyc_rejection_reason as string | null) ?? undefined,
    collegeProofType: (row.college_proof_type as string | null) ?? undefined,
    collegeProofPath: (row.college_proof_path as string | null) ?? undefined,
    createdAt: toDateOnly(row.created_at as string | null),
    ...(extras ?? {}),
  };
}

export function mapInternshipRow(
  row: Record<string, unknown>,
  partner?: Record<string, unknown> | null,
  applicantsCount?: number
) {
  const partnerId = String(row.partner_id ?? "");
  const partnerName = String(partner?.partner_name ?? "Partner");
  const rawDeliverables = Array.isArray(row.deliverables)
    ? (row.deliverables as unknown[]).map((x) => String(x))
    : [];
  const rejectedMarker = rawDeliverables.find((s) =>
    s.startsWith(REJECTED_MARKER_PREFIX)
  );
  const cleanDeliverables = rawDeliverables.filter(
    (s) => !s.startsWith("__GI_")
  );

  const hasNativeApproval =
    "approval_status" in row && row.approval_status !== undefined && row.approval_status !== null;

  let approvalStatus = "pending";
  let rejectionReason: string | undefined;
  let effectiveStatus = String(row.status ?? "open");

  if (hasNativeApproval) {
    approvalStatus = String(row.approval_status);
    rejectionReason = (row.rejection_reason as string | null) ?? undefined;
  } else if (rejectedMarker) {
    approvalStatus = "rejected";
    rejectionReason =
      rejectedMarker.slice(REJECTED_MARKER_PREFIX.length).trim() ||
      "Post did not meet platform guidelines.";
    effectiveStatus = "closed";
  } else if (effectiveStatus === "closed") {
    approvalStatus = "pending";
    effectiveStatus = "open";
  } else {
    approvalStatus = "approved";
  }

  return {
    id: String(row.id ?? ""),
    partnerId,
    partnerName,
    partnerSector: String(partner?.sector ?? ""),
    partnerInitials: makeInitials(partnerName),
    partnerAccent: pickAccent(partnerId || partnerName),
    title: String(row.title ?? ""),
    duration: String(row.duration ?? ""),
    mode:
      row.mode === "Hybrid" || row.mode === "On-Site" || row.mode === "Remote"
        ? (row.mode as "Remote" | "Hybrid" | "On-Site")
        : "Remote",
    skills: Array.isArray(row.skills) ? (row.skills as string[]) : [],
    eligibility: String(row.eligibility ?? ""),
    description: String(row.description ?? ""),
    deliverables: cleanDeliverables,
    terms: Array.isArray(row.terms) ? (row.terms as string[]) : [],
    spotsAvailable: Number(row.spots_available ?? 5),
    deadline: toDateOnly(row.deadline as string | null),
    status: effectiveStatus,
    approvalStatus,
    rejectionReason,
    reviewedAt: row.reviewed_at ? toDateOnly(String(row.reviewed_at)) : undefined,
    createdAt: toDateOnly(row.created_at as string | null),
    ...(applicantsCount !== undefined ? { applicantsCount } : {}),
  };
}

export function mapReviewRow(row: Record<string, unknown>) {
  return {
    id: String(row.id ?? ""),
    applicationId: String(row.application_id ?? ""),
    rating: Number(row.rating ?? 5),
    comment: String(row.comment ?? ""),
    completionStatus: String(row.completion_status ?? "Completed"),
    reviewerName: String(row.reviewer_name ?? ""),
    createdAt: toDateOnly(row.created_at as string | null),
  };
}

export function mapApplicationRow(
  row: Record<string, unknown>,
  ctx: {
    internship?: Record<string, unknown> | null;
    partner?: Record<string, unknown> | null;
    intern?: Record<string, unknown> | null;
    review?: Record<string, unknown> | null;
  }
) {
  return {
    id: String(row.id ?? ""),
    internshipId: String(row.internship_id ?? ""),
    internshipTitle: String(ctx.internship?.title ?? ""),
    partnerId: String(ctx.internship?.partner_id ?? ctx.partner?.id ?? ""),
    partnerName: String(ctx.partner?.partner_name ?? ""),
    duration: String(ctx.internship?.duration ?? ""),
    internId: String(row.intern_id ?? ""),
    internName: String(ctx.intern?.full_name ?? ""),
    internEmail: String(ctx.intern?.email ?? ""),
    resumeUrl: String(row.resume_url ?? ""),
    bio: String(row.bio ?? ""),
    skills: Array.isArray(row.skills) ? (row.skills as string[]) : [],
    githubUrl: (row.github_url as string | null) ?? undefined,
    portfolioUrls: Array.isArray(row.portfolio_urls)
      ? (row.portfolio_urls as string[])
      : [],
    status: String(row.status ?? "submitted"),
    termsAccepted: Boolean(row.terms_accepted),
    submittedAt: toDateOnly(row.created_at as string | null),
    ...(ctx.review !== undefined
      ? { review: ctx.review ? mapReviewRow(ctx.review) : null }
      : {}),
  };
}
