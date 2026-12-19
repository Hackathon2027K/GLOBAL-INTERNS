import { defineEventHandler } from "h3";
import { ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";
import { requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event);
  const store = getStore();

  const apps =
    user.role === "student"
      ? store.applications.filter((a) => a.studentId === user.id)
      : user.role === "company"
        ? store.applications.filter((a) => a.companyId === user.id)
        : store.applications;

  const enriched = apps.map((app) => ({
    ...app,
    milestones: store.milestones.filter((m) => m.applicationId === app.id),
    review: store.reviews.find((r) => r.applicationId === app.id) ?? null,
  }));

  return ok(enriched);
});

