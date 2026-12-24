import { defineEventHandler, getRouterParam } from "h3";
import { mapApplicationRow } from "../../../../utils/mappers";
import { fail, ok } from "../../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["intern"]);
  const id = getRouterParam(event, "id");
  const supabase = getSupabaseAdmin(event);

  const { data: app, error: fetchError } = await supabase
    .from("applications")
    .select(
      `
      *,
      internships ( id, title, duration, partner_id, partners ( id, partner_name ) ),
      interns ( id, full_name, email )
    `
    )
    .eq("id", id)
    .eq("intern_id", user.id)
    .maybeSingle();

  if (fetchError) {
    return fail(event, 500, fetchError.message);
  }
  if (!app) {
    return fail(event, 404, "Application not found.");
  }
  if (app.status !== "selected") {
    return fail(
      event,
      400,
      "Only selected applications can accept offer & terms."
    );
  }

  const { data: updated, error: updateError } = await supabase
    .from("applications")
    .update({
      terms_accepted: true,
      terms_accepted_at: new Date().toISOString(),
      status: "enrolled",
    })
    .eq("id", id)
    .select("*")
    .single();

  if (updateError) {
    return fail(event, 500, updateError.message);
  }

  const internship = Array.isArray(app.internships)
    ? app.internships[0]
    : app.internships;
  const partner =
    internship && "partners" in internship
      ? Array.isArray(internship.partners)
        ? internship.partners[0]
        : internship.partners
      : null;
  const intern = Array.isArray(app.interns) ? app.interns[0] : app.interns;

  return ok(mapApplicationRow(updated, { internship, partner, intern }));
});
