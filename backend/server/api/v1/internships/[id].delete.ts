import { defineEventHandler, getRouterParam } from "h3";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["partner"]);
  const id = getRouterParam(event, "id");
  const supabase = getSupabaseAdmin(event);

  const { data: existing, error: fetchError } = await supabase
    .from("internships")
    .select("id")
    .eq("id", id)
    .eq("partner_id", user.id)
    .maybeSingle();

  if (fetchError) {
    return fail(event, 500, fetchError.message);
  }
  if (!existing) {
    return fail(event, 404, "Internship post not found for your partner account.");
  }

  const { error: delError } = await supabase
    .from("internships")
    .delete()
    .eq("id", id)
    .eq("partner_id", user.id);

  if (delError) {
    return fail(event, 500, delError.message);
  }

  return ok({ deleted: true, id });
});

