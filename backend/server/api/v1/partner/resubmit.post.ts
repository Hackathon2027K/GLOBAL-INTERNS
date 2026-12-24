import { defineEventHandler } from "h3";
import { mapPartnerRow } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["partner"]);
  const supabase = getSupabaseAdmin(event);

  const { data: partner, error: fetchError } = await supabase
    .from("partners")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (fetchError) {
    return fail(event, 500, fetchError.message);
  }
  if (!partner) {
    return fail(event, 404, "Partner account not found.");
  }
  if (partner.approval_status !== "rejected") {
    return fail(
      event,
      400,
      "Only rejected partner accounts can be resubmitted for Admin review."
    );
  }

  const { data: updated, error: updateError } = await supabase
    .from("partners")
    .update({
      approval_status: "pending",
      rejection_reason: null,
      reviewed_by: null,
      reviewed_at: null,
    })
    .eq("id", user.id)
    .select("*")
    .single();

  if (updateError) {
    return fail(event, 500, updateError.message);
  }

  return ok(mapPartnerRow(updated));
});

