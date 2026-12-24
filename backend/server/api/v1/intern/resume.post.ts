import { defineEventHandler, readBody } from "h3";
import { isMissingSchemaColumnError } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB
const BUCKET_NAME = "resumes";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["intern"]);
  const supabase = getSupabaseAdmin(event);

  const body = await readBody<{
    fileName?: string;
    contentBase64?: string;
  }>(event);

  if (!body?.contentBase64) {
    return fail(event, 400, "PDF file data is required.");
  }

  // Strip optional data URL prefix (e.g. data:application/pdf;base64,...)
  const rawBase64 = body.contentBase64.includes(",")
    ? body.contentBase64.split(",").pop() || ""
    : body.contentBase64;

  const buffer = Buffer.from(rawBase64, "base64");
  if (buffer.length === 0) {
    return fail(event, 400, "Uploaded file is empty.");
  }
  if (buffer.length > MAX_PDF_BYTES) {
    return fail(event, 400, "Resume PDF must be 5 MB or smaller.");
  }

  // Verify PDF magic header (%PDF-)
  const header = buffer.subarray(0, 5).toString("ascii");
  if (header !== "%PDF-") {
    return fail(event, 400, "Only valid PDF files are accepted.");
  }

  // Ensure private 'resumes' bucket exists
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some((b) => b.name === BUCKET_NAME);
  if (!exists) {
    const { error: bucketErr } = await supabase.storage.createBucket(
      BUCKET_NAME,
      {
        public: false,
        fileSizeLimit: MAX_PDF_BYTES,
        allowedMimeTypes: ["application/pdf"],
      }
    );
    if (bucketErr && !bucketErr.message.toLowerCase().includes("already")) {
      return fail(event, 500, `Storage bucket error: ${bucketErr.message}`);
    }
  }

  const objectPath = `${user.id}/resume.pdf`;
  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(objectPath, buffer, {
      contentType: "application/pdf",
      upsert: true,
    });

  if (uploadError) {
    return fail(event, 500, `Upload failed: ${uploadError.message}`);
  }

  const storageRef = `storage://${BUCKET_NAME}/${objectPath}`;

  // Persist resume_path on public.interns (ignore gracefully if column not migrated yet)
  const { error: updateErr } = await supabase
    .from("interns")
    .update({ resume_path: objectPath, resume_url: storageRef })
    .eq("id", user.id);

  if (updateErr && !isMissingSchemaColumnError(updateErr)) {
    return fail(event, 500, updateErr.message);
  }

  return ok(
    {
      resumePath: objectPath,
      resumeReference: storageRef,
      sizeBytes: buffer.length,
    },
    event,
    201
  );
});

