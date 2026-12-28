import { defineEventHandler, getRouterParam, readBody } from "h3";
import {
  isMissingApprovalColumnError,
  mapInternshipRow,
  stripInternalDeliverables,
} from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["partner"]);
  const id = getRouterParam(event, "id");
  const supabase = getSupabaseAdmin(event);

  const { data: existing, error: fetchError } = await supabase
    .from("internships")
    .select("*, partners ( id, partner_name, sector, approval_status )")
    .eq("id", id)
    .eq("partner_id", user.id)
    .maybeSingle();

  if (fetchError) {
    return fail(event, 500, fetchError.message);
  }
  if (!existing) {
    return fail(event, 404, "Internship post not found for your partner account.");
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
    status?: "open" | "closed";
    resubmitForApproval?: boolean;
  }>(event);

  const isStatusOnlyToggle =
    body?.status !== undefined &&
    body.title === undefined &&
    body.description === undefined &&
    body.duration === undefined &&
    !body.resubmitForApproval;

  const partner = Array.isArray(existing.partners)
    ? existing.partners[0]
    : existing.partners;
  const currentMapped = mapInternshipRow(existing, partner);

  if (isStatusOnlyToggle) {
    if (body.status !== "open" && body.status !== "closed") {
      return fail(event, 400, "status must be 'open' or 'closed'.");
    }
    if (body.status === "open" && currentMapped.approvalStatus !== "approved") {
      return fail(
        event,
        400,
        "Only Admin-approved internship posts can be published as open."
      );
    }

    const { data: updated, error: updateErr } = await supabase
      .from("internships")
      .update({ status: body.status })
      .eq("id", id)
      .eq("partner_id", user.id)
      .select("*, partners ( id, partner_name, sector )")
      .single();

    if (updateErr) {
      return fail(event, 500, updateErr.message);
    }
    return ok(mapInternshipRow(updated, partner));
  }

  // Content edit -> re-enters Admin approval queue ('pending') so Admin reviews edits before publishing
  const nextTitle = body?.title?.trim() || currentMapped.title;
  const nextDuration = body?.duration?.trim() || currentMapped.duration;
  const nextDescription = body?.description?.trim() || currentMapped.description;

  const nextMode =
    body?.mode === "Hybrid" ||
    body?.mode === "On-Site" ||
    body?.mode === "Remote"
      ? body.mode
      : currentMapped.mode;

  const basePatch = {
    title: nextTitle,
    duration: nextDuration,
    mode: nextMode,
    skills: Array.isArray(body?.skills) ? body.skills : currentMapped.skills,
    eligibility: body?.eligibility?.trim() || currentMapped.eligibility,
    description: nextDescription,
    deliverables: Array.isArray(body?.deliverables)
      ? body.deliverables
      : stripInternalDeliverables(existing.deliverables),
    terms: Array.isArray(body?.terms) ? body.terms : currentMapped.terms,
    spots_available:
      body?.spotsAvailable !== undefined
        ? Number(body.spotsAvailable)
        : currentMapped.spotsAvailable,
    deadline: body?.deadline || currentMapped.deadline,
  };

  let { data: updated, error: updateErr } = await supabase
    .from("internships")
    .update({
      ...basePatch,
      status: "open",
      approval_status: "pending",
      rejection_reason: null,
    })
    .eq("id", id)
    .eq("partner_id", user.id)
    .select("*, partners ( id, partner_name, sector )")
    .single();

  if (updateErr && isMissingApprovalColumnError(updateErr)) {
    const retry = await supabase
      .from("internships")
      .update({
        ...basePatch,
        status: "closed",
      })
      .eq("id", id)
      .eq("partner_id", user.id)
      .select("*, partners ( id, partner_name, sector )")
      .single();
    updated = retry.data;
    updateErr = retry.error;
  }

  if (updateErr || !updated) {
    return fail(event, 500, updateErr?.message || "Failed to update post.");
  }

  return ok(mapInternshipRow(updated, partner));
});

