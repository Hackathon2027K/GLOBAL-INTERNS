import { defineEventHandler, readBody } from "h3";
import { mapReviewRow } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["partner"]);
  const supabase = getSupabaseAdmin(event);

  const body = await readBody<{
    applicationId?: string;
    rating?: number;
    comment?: string;
    completionStatus?: "Completed" | "Not Completed";
  }>(event);

  if (!body?.applicationId || !body?.comment?.trim()) {
    return fail(event, 400, "applicationId and feedback comment are required.");
  }

  const { data: app, error: fetchError } = await supabase
    .from("applications")
    .select("id, internships!inner ( partner_id )")
    .eq("id", body.applicationId)
    .eq("internships.partner_id", user.id)
    .maybeSingle();

  if (fetchError) {
    return fail(event, 500, fetchError.message);
  }
  if (!app) {
    return fail(event, 404, "Application not found for this partner.");
  }

  const rating = Math.min(5, Math.max(1, Number(body.rating ?? 5)));
  const completionStatus =
    body.completionStatus === "Not Completed" ? "Not Completed" : "Completed";

  const { data: created, error: insertError } = await supabase
    .from("performance_reviews")
    .insert({
      application_id: app.id,
      rating,
      comment: body.comment.trim(),
      completion_status: completionStatus,
      reviewer_name: user.name,
    })
    .select("*")
    .single();

  if (insertError) {
    const status = insertError.code === "23505" ? 409 : 500;
    return fail(event, status, insertError.message);
  }

  if (completionStatus === "Completed") {
    await supabase
      .from("applications")
      .update({ status: "completed" })
      .eq("id", app.id);
  }

  return ok(mapReviewRow(created), event, 201);
});
