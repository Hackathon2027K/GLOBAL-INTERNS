import { defineEventHandler, getRouterParam } from "h3";
import {
  isMissingApprovalColumnError,
  mapInternshipRow,
  stripInternalDeliverables,
} from "../../../../../utils/mappers";
import { fail, ok } from "../../../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const admin = await requireAuth(event, ["admin"]);
  const id = getRouterParam(event, "id");
  const supabase = getSupabaseAdmin(event);

  let { data, error } = await supabase
    .from("internships")
    .update({
      status: "open",
      approval_status: "approved",
      rejection_reason: null,
      reviewed_by: admin.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*, partners ( id, partner_name, sector )")
    .maybeSingle();

  if (error && isMissingApprovalColumnError(error)) {
    const existing = await supabase
      .from("internships")
      .select("deliverables")
      .eq("id", id)
      .maybeSingle();

    const cleanDeliverables = stripInternalDeliverables(
      existing.data?.deliverables
    );

    const retry = await supabase
      .from("internships")
      .update({
        status: "open",
        deliverables: cleanDeliverables,
      })
      .eq("id", id)
      .select("*, partners ( id, partner_name, sector )")
      .maybeSingle();

    data = retry.data;
    error = retry.error;
  }

  if (error) {
    return fail(event, 500, error.message);
  }
  if (!data) {
    return fail(event, 404, "Internship post not found.");
  }

  const partner = Array.isArray(data.partners) ? data.partners[0] : data.partners;
  return ok(mapInternshipRow(data, partner));
});
