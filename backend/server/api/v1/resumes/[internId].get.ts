import { defineEventHandler, getRouterParam } from "h3";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

const BUCKET_NAME = "resumes";
const SIGNED_URL_TTL_SECONDS = 600; // 10 minutes

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["intern", "partner", "admin"]);
  const internId = getRouterParam(event, "internId");

  if (!internId) {
    return fail(event, 400, "internId is required.");
  }

  const supabase = getSupabaseAdmin(event);

  // Strict RBAC for private resume PDFs:
  // 1. Intern can view their own resume
  // 2. Admin can view any intern's resume
  // 3. Partner can ONLY view resumes of interns who applied to one of that partner's internships
  if (user.role === "intern" && user.id !== internId) {
    return fail(event, 403, "Forbidden: you can only view your own resume.");
  }

  if (user.role === "partner") {
    const { data: app, error: appErr } = await supabase
      .from("applications")
      .select("id, internships!inner ( partner_id )")
      .eq("intern_id", internId)
      .eq("internships.partner_id", user.id)
      .limit(1)
      .maybeSingle();

    if (appErr) {
      return fail(event, 500, appErr.message);
    }
    if (!app) {
      return fail(
        event,
        403,
        "Forbidden: you can only view resumes of interns who applied to your posts."
      );
    }
  }

  const objectPath = `${internId}/resume.pdf`;
  const { data: signed, error: signErr } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(objectPath, SIGNED_URL_TTL_SECONDS);

  if (signErr || !signed?.signedUrl) {
    return fail(event, 404, "Uploaded PDF resume not found for this intern.");
  }

  return ok({
    signedUrl: signed.signedUrl,
    expiresInSeconds: SIGNED_URL_TTL_SECONDS,
  });
});

