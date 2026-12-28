import { defineEventHandler, getQuery, getRouterParam } from "h3";
import { KYC_DOCS_BUCKET } from "../../../../utils/idfy";
import { fail, ok } from "../../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../../utils/supabase";

/**
 * Enterprise RBAC for KYC & College Proof Documents:
 * - Strictly accessible ONLY by the Intern (owner) or an Admin.
 * - Partners are NEVER permitted to access intern KYC or College ID documents (403).
 * - Returns a short-lived (5-minute) signed URL from the private `kyc-docs` bucket.
 */
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["intern", "admin"]);
  const internId = getRouterParam(event, "internId");
  const query = getQuery(event);
  const kind = query.kind === "passport" ? "passport" : "college";

  if (!internId) {
    return fail(event, 400, "Intern ID is required.");
  }

  if (user.role === "intern" && user.id !== internId) {
    return fail(event, 403, "You can only access your own verification documents.");
  }

  const supabase = getSupabaseAdmin(event);
  const { data: internRow } = await supabase
    .from("interns")
    .select("college_proof_path, kyc_doc_path")
    .eq("id", internId)
    .maybeSingle();

  let objectPath =
    kind === "passport"
      ? (internRow?.kyc_doc_path as string | null)
      : (internRow?.college_proof_path as string | null);

  // Fallback: list files in private bucket folder if schema column isn't populated yet
  if (!objectPath) {
    const prefix = kind === "passport" ? "passport." : "college-proof.";
    const { data: files } = await supabase.storage
      .from(KYC_DOCS_BUCKET)
      .list(internId, { limit: 10 });
    const match = (files ?? []).find((f) => f.name.startsWith(prefix));
    if (match) {
      objectPath = `${internId}/${match.name}`;
    }
  }

  if (!objectPath) {
    return fail(event, 404, "No verification document found.");
  }

  const { data: signed, error } = await supabase.storage
    .from(KYC_DOCS_BUCKET)
    .createSignedUrl(objectPath, 300);

  if (error || !signed?.signedUrl) {
    return fail(event, 500, error?.message || "Failed to generate document link.");
  }

  return ok({
    signedUrl: signed.signedUrl,
    expiresInSeconds: 300,
    kind,
  });
});

