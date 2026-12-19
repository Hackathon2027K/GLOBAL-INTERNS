import { defineEventHandler, getRouterParam } from "h3";
import { fail, ok } from "../../../../utils/response";
import { getStore } from "../../../../utils/store";
import { requireAuth } from "../../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["company"]);
  const id = getRouterParam(event, "id");
  const store = getStore();

  const milestone = store.milestones.find((m) => m.id === id);
  if (!milestone) {
    return fail(event, 404, "Milestone update not found.");
  }

  const app = store.applications.find(
    (a) => a.id === milestone.applicationId && a.companyId === user.id
  );
  if (!app) {
    return fail(event, 403, "Forbidden: milestone does not belong to your company.");
  }

  milestone.verifiedByCompany = true;
  return ok(milestone);
});

