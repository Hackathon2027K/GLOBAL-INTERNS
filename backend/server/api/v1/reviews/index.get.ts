import { defineEventHandler, getQuery } from "h3";
import { mapReviewRow } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  await requireAuth(event);
  const query = getQuery(event);
  const applicationId = String(query.applicationId ?? "");
  const supabase = getSupabaseAdmin(event);

  if (applicationId) {
    const { data, error } = await supabase
      .from("performance_reviews")
      .select("*")
      .eq("application_id", applicationId)
      .maybeSingle();

    if (error) {
      return fail(event, 500, error.message);
    }
    return ok(data ? mapReviewRow(data) : null);
  }

  const { data, error } = await supabase
    .from("performance_reviews")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return fail(event, 500, error.message);
  }

  return ok((data ?? []).map(mapReviewRow));
});
