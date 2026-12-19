import { defineEventHandler, getRouterParam } from "h3";
import { fail, ok } from "../../../../utils/response";
import { getStore } from "../../../../utils/store";
import { requireAuth } from "../../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["student"]);
  const id = getRouterParam(event, "id");
  const store = getStore();

  const app = store.applications.find(
    (a) => a.id === id && a.studentId === user.id
  );
  if (!app) {
    return fail(event, 404, "Application not found.");
  }

  if (app.status !== "selected") {
    return fail(
      event,
      400,
      "Only selected applications can accept offer & terms."
    );
  }

  app.termsAccepted = true;
  app.status = "enrolled";
  return ok(app);
});

