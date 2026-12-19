import { defineEventHandler, getQuery } from "h3";
import { ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";
import { requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  await requireAuth(event);
  const query = getQuery(event);
  const applicationId = String(query.applicationId ?? "");

  if (applicationId) {
    const review =
      getStore().reviews.find((r) => r.applicationId === applicationId) ?? null;
    return ok(review);
  }

  return ok(getStore().reviews);
});

