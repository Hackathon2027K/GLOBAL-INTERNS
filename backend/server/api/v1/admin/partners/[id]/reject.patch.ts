import { defineEventHandler, getRouterParam, readBody } from "h3";
import { mapPartnerRow } from "../../../../../utils/mappers";
import { fail, ok } from "../../../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const admin = await requireAuth(event, ["admin"]);
  const id = getRouterParam(event, "id");
  const body = (await readBody<{ reason?: string }>(event)) ?? {};
  const supabase = getSupabaseAdmin(event);

  const { data, error } = await supabase
    .from("partners")
    .update({
      approval_status: "rejected",
      rejection_reason:
        body.reason?.trim() || "Did not meet verification criteria.",
      reviewed_by: admin.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    return fail(event, 500, error.message);
  }
  if (!data) {
    return fail(event, 404, "Partner account not found.");
  }

  return ok(mapPartnerRow(data));
});
