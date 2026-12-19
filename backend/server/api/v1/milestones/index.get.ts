import { defineEventHandler, getQuery } from "h3";
import { ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";
import { requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  await requireAuth(event);
  const query = getQuery(event);
  const applicationId = String(query.applicationId ?? "");

  const items = applicationId
    ? getStore().milestones.filter((m) => m.applicationId === applicationId)
    : getStore().milestones;

  return ok(items);
});

