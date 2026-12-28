import { defineEventHandler, readBody } from "h3";
import {
  uploadPrivateKycDoc,
  validateKycDocumentBase64,
} from "../../../utils/idfy";
import { isMissingSchemaColumnError } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["intern"]);
  const body =
    (await readBody<{
      proofType?: "college_id" | "bonafide_certificate";
      fileName?: string;
      contentBase64?: string;
    }>(event)) ?? {};

  const proofType =
    body.proofType === "bonafide_certificate"
      ? "bonafide_certificate"
      : "college_id";

  const fileCheck = validateKycDocumentBase64(
    body.contentBase64,
    body.fileName
  );
  if (!fileCheck.ok) {
    return fail(event, 400, fileCheck.error);
  }

  const supabase = getSupabaseAdmin(event);
  const uploaded = await uploadPrivateKycDoc(
    supabase,
    user.id,
    "college-proof",
    fileCheck
  );
  if (!uploaded.ok) {
    return fail(event, 500, uploaded.error);
  }

  const { error: updateErr } = await supabase
    .from("interns")
    .update({
      college_proof_type: proofType,
      college_proof_path: uploaded.path,
    })
    .eq("id", user.id);

  if (updateErr && !isMissingSchemaColumnError(updateErr)) {
    return fail(event, 500, updateErr.message);
  }

  return ok(
    {
      proofType,
      collegeProofPath: uploaded.path,
    },
    event,
    201
  );
});

