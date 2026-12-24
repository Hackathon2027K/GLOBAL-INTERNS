import { defineEventHandler, readBody } from "h3";
import { mapInternshipRow } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["partner"]);
  const supabase = getSupabaseAdmin(event);

  const { data: partner, error: partnerError } = await supabase
    .from("partners")
    .select("id, partner_name, sector, approval_status")
    .eq("id", user.id)
    .maybeSingle();

  if (partnerError) {
    return fail(event, 500, partnerError.message);
  }
  if (!partner || partner.approval_status !== "approved") {
    return fail(
      event,
      403,
      "Partner account must be approved by an Admin before posting internships."
    );
  }

  const body = await readBody<{
    title?: string;
    duration?: string;
    skills?: string[];
    eligibility?: string;
    description?: string;
    deliverables?: string[];
    terms?: string[];
    spotsAvailable?: number;
    deadline?: string;
  }>(event);

  if (
    !body?.title?.trim() ||
    !body?.duration?.trim() ||
    !body?.description?.trim()
  ) {
    return fail(event, 400, "title, duration, and description are required.");
  }

  const defaultDeadline = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const { data: created, error } = await supabase
    .from("internships")
    .insert({
      partner_id: partner.id,
      title: body.title.trim(),
      duration: body.duration.trim(),
      mode: "Virtual / Remote",
      skills: Array.isArray(body.skills) ? body.skills : [],
      eligibility: body.eligibility?.trim() || "Open to qualified interns.",
      description: body.description.trim(),
      deliverables: Array.isArray(body.deliverables) ? body.deliverables : [],
      terms:
        Array.isArray(body.terms) && body.terms.length > 0
          ? body.terms
          : ["Commit to agreed weekly hours."],
      spots_available: Number(body.spotsAvailable ?? 5),
      deadline: body.deadline || defaultDeadline,
      status: "open",
    })
    .select("*")
    .single();

  if (error) {
    return fail(event, 500, error.message);
  }

  return ok(mapInternshipRow(created, partner), event, 201);
});
