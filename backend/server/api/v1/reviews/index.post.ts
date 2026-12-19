import { defineEventHandler, readBody } from "h3";
import { fail, ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";
import { requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["company"]);
  const store = getStore();

  const body = await readBody<{
    applicationId?: string;
    rating?: number;
    comment?: string;
    completionStatus?: "Completed" | "Not Completed";
  }>(event);

  const app = store.applications.find(
    (a) => a.id === body?.applicationId && a.companyId === user.id
  );
  if (!app) {
    return fail(event, 404, "Application not found for this company.");
  }

  if (!body?.comment?.trim()) {
    return fail(event, 400, "Feedback comment is required.");
  }

  const rating = Math.min(5, Math.max(1, Number(body.rating ?? 5)));
  const completionStatus =
    body.completionStatus === "Not Completed" ? "Not Completed" : "Completed";

  const created = {
    id: `rev-${Date.now()}`,
    applicationId: app.id,
    rating,
    comment: body.comment.trim(),
    completionStatus,
    reviewerName: user.name,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  store.reviews.push(created);
  if (completionStatus === "Completed") {
    app.status = "completed";
  }

  return ok(created, event, 201);
});

