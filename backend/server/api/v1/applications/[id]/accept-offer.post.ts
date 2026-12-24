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
      internships ( id, title, duration, partner_id, spots_available, status, partners ( id, partner_name ) ),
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

  const internship = Array.isArray(app.internships)
    ? app.internships[0]
    : app.internships;

  if (!internship) {
    return fail(event, 404, "Associated internship not found.");
  }

  const currentSpots = Number(internship.spots_available ?? 0);
  if (currentSpots <= 0) {
    return fail(
      event,
      409,
      "All virtual spots for this internship have already been filled."
    );
  }

  const nextSpots = Math.max(0, currentSpots - 1);
  const nextPostStatus = nextSpots === 0 ? "closed" : internship.status;

  // Decrement spots_available and auto-close post if spots reach 0
  const { error: spotErr } = await supabase
    .from("internships")
    .update({
      spots_available: nextSpots,
      status: nextPostStatus,
    })
    .eq("id", internship.id);

  if (spotErr) {
    return fail(event, 500, spotErr.message);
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

  const partner =
    internship && "partners" in internship
      ? Array.isArray(internship.partners)
        ? internship.partners[0]
        : internship.partners
      : null;
  const intern = Array.isArray(app.interns) ? app.interns[0] : app.interns;

  return ok({
    ...mapApplicationRow(updated, { internship, partner, intern }),
    remainingSpots: nextSpots,
    internshipClosed: nextSpots === 0,
  });
});
