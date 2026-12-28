import { defineEventHandler, readBody } from "h3";
import {
  isMissingApprovalColumnError,
  mapInternshipRow,
} from "../../../utils/mappers";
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
    mode?: "Remote" | "Hybrid" | "On-Site";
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
    return fail(event, 400, "Title, duration, and description are required.");
  }

  const defaultDeadline = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const normalizedMode =
    body.mode === "Hybrid" || body.mode === "On-Site" || body.mode === "Remote"
      ? body.mode
      : "Remote";

  const basePayload = {
    partner_id: partner.id,
    title: body.title.trim(),
    duration: body.duration.trim(),
    mode: normalizedMode,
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
  };

  // Try inserting with native approval_status = 'pending' first
  let { data: created, error } = await supabase
    .from("internships")
    .insert({
      ...basePayload,
      status: "open",
      approval_status: "pending",
    })
    .select("*")
    .single();

  // Graceful fallback if DB hasn't added approval_status column yet:
  // store status='closed' so it stays hidden from public listings until Admin approves.
  if (error && isMissingApprovalColumnError(error)) {
    const retry = await supabase
      .from("internships")
      .insert({
        ...basePayload,
        status: "closed",
      })
      .select("*")
      .single();

    created = retry.data;
    error = retry.error;
  }

  if (error || !created) {
    return fail(event, 500, error?.message || "Failed to create internship post.");
  }

  return ok(mapInternshipRow(created, partner), event, 201);
});
