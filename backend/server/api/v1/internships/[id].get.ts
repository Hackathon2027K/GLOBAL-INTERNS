import { defineEventHandler, getRouterParam } from "h3";
import { mapInternshipRow } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  if (!id) {
    return fail(event, 400, "Internship ID is required.");
  }

  const supabase = getSupabaseAdmin(event);
  const { data, error } = await supabase
    .from("internships")
    .select("*, partners ( id, partner_name, sector, approval_status )")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return fail(event, 500, error.message);
  }
  if (!data) {
    return fail(event, 404, "Internship opportunity not found.");
  }

  const partner = Array.isArray(data.partners) ? data.partners[0] : data.partners;
  const mapped = mapInternshipRow(data, partner);

  if (
    mapped.status !== "open" ||
    mapped.approvalStatus !== "approved" ||
    (partner && partner.approval_status !== "approved")
  ) {
    return fail(event, 404, "Internship opportunity is not currently open.");
  }

  return ok(mapped);
});
