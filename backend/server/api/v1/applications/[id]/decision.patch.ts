import { defineEventHandler, getRouterParam, readBody } from "h3";
import { fail, ok } from "../../../../utils/response";
import { getStore } from "../../../../utils/store";
import { requireAuth } from "../../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["company"]);
  const id = getRouterParam(event, "id");
  const store = getStore();

  const app = store.applications.find(
    (a) => a.id === id && a.companyId === user.id
  );
  if (!app) {
    return fail(event, 404, "Application not found for this company.");
  }

  const body = await readBody<{ decision?: "selected" | "rejected" }>(event);
  if (body?.decision !== "selected" && body?.decision !== "rejected") {
    return fail(event, 400, "decision must be 'selected' or 'rejected'.");
  }

  app.status = body.decision;
  return ok(app);
});

