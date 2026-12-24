import { defineEventHandler } from "h3";
import {
  mapInternRow,
  mapInternshipRow,
  mapPartnerRow,
} from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  await requireAuth(event, ["admin"]);
  const supabase = getSupabaseAdmin(event);

  const [partnersRes, internsRes, internshipsRes, applicationsRes] =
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
        .select("id, internship_id, intern_id, status"),
    ]);

  if (
    partnersRes.error ||
    internsRes.error ||
    internshipsRes.error ||
    applicationsRes.error
  ) {
    return fail(
      event,
      500,
      partnersRes.error?.message ||
        internsRes.error?.message ||
        internshipsRes.error?.message ||
        applicationsRes.error?.message ||
        "Failed to load admin overview."
    );
  }

  const rawPartners = partnersRes.data ?? [];
  const rawInterns = internsRes.data ?? [];
  const rawInternships = internshipsRes.data ?? [];
  const rawApplications = applicationsRes.data ?? [];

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
      activeInternships: rawInternships.filter((i) => i.status === "open")
        .length,
      completedInternships: rawApplications.filter(
        (a) => a.status === "completed"
      ).length,
    },
    partners,
    internships,
    interns,
  });
});
