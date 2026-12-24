const ACCENT_PALETTE = [
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-indigo-100 text-indigo-700",
  "bg-amber-100 text-amber-800",
  "bg-rose-100 text-rose-700",
  "bg-violet-100 text-violet-700",
];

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
    email: String(row.email ?? ""),
    sector: String(row.sector ?? ""),
    websiteUrl: (row.website_url as string | null) ?? undefined,
    description: (row.description as string | null) ?? undefined,
    initials: makeInitials(partnerName),
    accent: pickAccent(id || partnerName),
    approvalStatus: String(row.approval_status ?? "pending"),
    rejectionReason: (row.rejection_reason as string | null) ?? undefined,
    reviewedBy: (row.reviewed_by as string | null) ?? undefined,
    reviewedAt: row.reviewed_at ? toDateOnly(String(row.reviewed_at)) : undefined,
    createdAt: toDateOnly(row.created_at as string | null),
  };
}

export function mapInternRow(
  row: Record<string, unknown>,
  extras?: { applicationsCount?: number; enrolledCount?: number }
) {
  return {
    id: String(row.id ?? ""),
    fullName: String(row.full_name ?? ""),
    email: String(row.email ?? ""),
    university: String(row.university ?? ""),
    degreeProgram: (row.degree_program as string | null) ?? undefined,
    skills: Array.isArray(row.skills) ? (row.skills as string[]) : [],
    githubUrl: (row.github_url as string | null) ?? undefined,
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
  return {
    id: String(row.id ?? ""),
    partnerId,
    partnerName,
    partnerSector: String(partner?.sector ?? ""),
    partnerInitials: makeInitials(partnerName),
    partnerAccent: pickAccent(partnerId || partnerName),
    title: String(row.title ?? ""),
    duration: String(row.duration ?? ""),
    mode: "Virtual / Remote" as const,
    skills: Array.isArray(row.skills) ? (row.skills as string[]) : [],
    eligibility: String(row.eligibility ?? ""),
    description: String(row.description ?? ""),
    deliverables: Array.isArray(row.deliverables)
      ? (row.deliverables as string[])
      : [],
    terms: Array.isArray(row.terms) ? (row.terms as string[]) : [],
    spotsAvailable: Number(row.spots_available ?? 5),
    deadline: toDateOnly(row.deadline as string | null),
    status: String(row.status ?? "open"),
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

