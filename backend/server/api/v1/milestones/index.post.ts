import { defineEventHandler, readBody } from "h3";
import { fail, ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";
import { requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["student"]);
  const store = getStore();

  const body = await readBody<{
    applicationId?: string;
    weekNumber?: number;
    summary?: string;
    artifactUrl?: string;
  }>(event);

  const app = store.applications.find(
    (a) => a.id === body?.applicationId && a.studentId === user.id
  );
  if (!app || app.status !== "enrolled") {
    return fail(
      event,
      400,
      "Weekly milestones can only be submitted for enrolled internships."
    );
  }

  if (!body?.summary?.trim()) {
    return fail(event, 400, "Milestone summary is required.");
  }

  const existingCount = store.milestones.filter(
    (m) => m.applicationId === app.id
  ).length;

  const created = {
    id: `ms-${Date.now()}`,
    applicationId: app.id,
    weekNumber: body.weekNumber ?? existingCount + 1,
    summary: body.summary.trim(),
    artifactUrl: body.artifactUrl?.trim() || undefined,
    verifiedByCompany: false,
    submittedAt: new Date().toISOString().slice(0, 10),
  };

  store.milestones.push(created);
  return ok(created, event, 201);
});

