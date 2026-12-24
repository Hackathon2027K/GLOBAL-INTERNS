import { defineEventHandler } from "h3";
import { mapPartnerRow } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["partner"]);
  const supabase = getSupabaseAdmin(event);

  const [partnerRes, postsRes] = await Promise.all([
    supabase.from("partners").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("internships")
      .select("id, status")
      .eq("partner_id", user.id),
  ]);

  if (partnerRes.error) {
    return fail(event, 500, partnerRes.error.message);
  }
  if (!partnerRes.data) {
    return fail(event, 404, "Partner profile not found.");
  }

  const mapped = mapPartnerRow(partnerRes.data);
  const totalPosts = postsRes.data?.length ?? 0;

  return ok({
    ...mapped,
    subscription: {
      plan: mapped.subscriptionPlan,
      status: mapped.subscriptionStatus,
      postLimit: mapped.subscriptionPostLimit,
      postsUsed: totalPosts,
      billingEnabled: false,
    },
  });
});

