import { defineEventHandler, getRouterParam, readBody } from "h3";
import { mapApplicationRow } from "../../../../utils/mappers";
import { fail, ok } from "../../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["partner"]);
  const id = getRouterParam(event, "id");
  const supabase = getSupabaseAdmin(event);

  const body = await readBody<{ decision?: "selected" | "rejected" }>(event);
  if (body?.decision !== "selected" && body?.decision !== "rejected") {
    return fail(event, 400, "decision must be 'selected' or 'rejected'.");
  }

  const { data: app, error: fetchError } = await supabase
    .from("applications")
    .select(
      `
      *,
      internships!inner ( id, title, duration, partner_id, partners ( id, partner_name ) ),
      interns ( id, full_name, email )
    `
    )
    .eq("id", id)
    .eq("internships.partner_id", user.id)
    .maybeSingle();

  if (fetchError) {
    return fail(event, 500, fetchError.message);
  }
  if (!app) {
    return fail(event, 404, "Application not found for this partner.");
  }
  if (app.status === "enrolled" || app.status === "completed") {
    return fail(
      event,
      400,
      "Cannot modify decision after the intern has already enrolled or completed."
    );
  }

  const { data: updated, error: updateError } = await supabase
    .from("applications")
    .update({ status: body.decision })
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
