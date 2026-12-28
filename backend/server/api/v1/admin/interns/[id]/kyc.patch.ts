import { defineEventHandler, getRouterParam, readBody } from "h3";
import {
  isMissingSchemaColumnError,
  mapInternRow,
} from "../../../../../utils/mappers";
import { fail, ok } from "../../../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../../../utils/supabase";

export default defineEventHandler(async (event) => {
  await requireAuth(event, ["admin"]);
  const id = getRouterParam(event, "id");
  const body =
    (await readBody<{ status?: "verified" | "rejected"; reason?: string }>(
      event
    )) ?? {};

  if (!id) {
    return fail(event, 400, "Intern ID is required.");
  }
  if (body.status !== "verified" && body.status !== "rejected") {
    return fail(event, 400, "Status must be 'verified' or 'rejected'.");
  }
  if (body.status === "rejected" && !body.reason?.trim()) {
    return fail(event, 400, "A rejection reason is required when rejecting KYC.");
  }

  const supabase = getSupabaseAdmin(event);
  const patch =
    body.status === "verified"
      ? {
          kyc_status: "verified",
          kyc_verified_at: new Date().toISOString(),
          kyc_rejection_reason: null,
        }
      : {
          kyc_status: "rejected",
          kyc_rejection_reason: body.reason!.trim(),
        };

  const { data, error } = await supabase
    .from("interns")
    .update(patch)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    if (isMissingSchemaColumnError(error)) {
      return fail(
        event,
        400,
        "KYC columns are missing in Supabase. Please re-run supabase/schema.sql."
      );
    }
    return fail(event, 500, error.message);
  }

  if (!data) {
    return fail(event, 404, "Intern not found.");
  }

  return ok(mapInternRow(data));
});

