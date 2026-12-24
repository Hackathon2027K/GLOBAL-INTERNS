import { defineEventHandler } from "h3";
import {
  mapApplicationRow,
  mapInternRow,
  mapInternshipRow,
  mapPartnerRow,
  mapReviewRow,
} from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  await requireAuth(event, ["admin"]);
  const supabase = getSupabaseAdmin(event);

  const [partnersRes, internsRes, internshipsRes, applicationsRes, reviewsRes] =
    await Promise.all([
      supabase
        .from("partners")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("interns")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("internships")
        .select("*, partners ( id, partner_name, sector )")
        .order("created_at", { ascending: false }),
      supabase
        .from("applications")
        .select(
          `
          *,
          internships ( id, title, duration, partner_id, partners ( id, partner_name ) ),
          interns ( id, full_name, email ),
          performance_reviews ( * )
        `
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("performance_reviews")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

  const firstErr =
    partnersRes.error ||
    internsRes.error ||
    internshipsRes.error ||
    applicationsRes.error ||
    reviewsRes.error;

  if (firstErr) {
    return fail(event, 500, firstErr.message);
  }

  const rawPartners = partnersRes.data ?? [];
  const rawInterns = internsRes.data ?? [];
  const rawInternships = internshipsRes.data ?? [];
  const rawApplications = applicationsRes.data ?? [];
  const rawReviews = reviewsRes.data ?? [];

  const partners = rawPartners.map(mapPartnerRow);
  const interns = rawInterns.map((row) =>
    mapInternRow(row, {
      applicationsCount: rawApplications.filter((a) => a.intern_id === row.id)
        .length,
      enrolledCount: rawApplications.filter(
        (a) => a.intern_id === row.id && a.status === "enrolled"
      ).length,
    })
  );
  const internships = rawInternships.map((row) => {
    const partner = Array.isArray(row.partners) ? row.partners[0] : row.partners;
    const count = rawApplications.filter(
      (a) => a.internship_id === row.id
    ).length;
    return mapInternshipRow(row, partner, count);
  });

  const applications = rawApplications.map((row) => {
    const internship = Array.isArray(row.internships)
      ? row.internships[0]
      : row.internships;
    const partner =
      internship && "partners" in internship
        ? Array.isArray(internship.partners)
          ? internship.partners[0]
          : internship.partners
        : null;
    const intern = Array.isArray(row.interns) ? row.interns[0] : row.interns;
    const review = Array.isArray(row.performance_reviews)
      ? row.performance_reviews[0] ?? null
      : row.performance_reviews ?? null;
    return mapApplicationRow(row, { internship, partner, intern, review });
  });

  const reviews = rawReviews.map((r) => {
    const app = applications.find((a) => a.id === r.application_id);
    return {
      ...mapReviewRow(r),
      internName: app?.internName ?? "Intern",
      internshipTitle: app?.internshipTitle ?? "Internship",
      partnerName: app?.partnerName ?? "Partner",
    };
  });

  return ok({
    counts: {
      interns: rawInterns.length,
      partners: rawPartners.length,
      approvedPartners: rawPartners.filter(
        (p) => p.approval_status === "approved"
      ).length,
      pendingPartners: rawPartners.filter(
        (p) => p.approval_status === "pending"
      ).length,
      rejectedPartners: rawPartners.filter(
        (p) => p.approval_status === "rejected"
      ).length,
      activeInternships: internships.filter(
        (i) => i.status === "open" && i.approvalStatus === "approved"
      ).length,
      pendingInternships: internships.filter(
        (i) => i.approvalStatus === "pending"
      ).length,
      completedInternships: rawApplications.filter(
        (a) => a.status === "completed"
      ).length,
      totalApplications: rawApplications.length,
      totalReviews: rawReviews.length,
    },
    partners,
    internships,
    interns,
    applications,
    reviews,
  });
});
