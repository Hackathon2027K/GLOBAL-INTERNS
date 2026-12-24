import { defineEventHandler } from "h3";
import { mapApplicationRow } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event);
  const supabase = getSupabaseAdmin(event);

  let query = supabase
    .from("applications")
    .select(
      `
      *,
      internships!inner (
        id,
        title,
        duration,
        partner_id,
        partners ( id, partner_name )
      ),
      interns ( id, full_name, email ),
      performance_reviews ( * )
    `
    )
    .order("created_at", { ascending: false });

  if (user.role === "intern") {
    query = query.eq("intern_id", user.id);
  } else if (user.role === "partner") {
    query = query.eq("internships.partner_id", user.id);
  }

  const { data, error } = await query;
  if (error) {
    return fail(event, 500, error.message);
  }

  const items = (data ?? []).map((row) => {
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

  return ok(items);
});
