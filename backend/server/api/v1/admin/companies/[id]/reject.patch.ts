import { defineEventHandler, getRouterParam, readBody } from "h3";
import { fail, ok } from "../../../../../utils/response";
import { getStore } from "../../../../../utils/store";
import { requireAuth } from "../../../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const admin = await requireAuth(event, ["admin"]);
  const id = getRouterParam(event, "id");
  const body = (await readBody<{ reason?: string }>(event)) ?? {};
  const store = getStore();

  const company = store.companies.find((c) => c.id === id);
  if (!company) {
    return fail(event, 404, "Company account not found.");
  }

  company.approvalStatus = "rejected";
  company.rejectionReason =
    body.reason?.trim() || "Did not meet verification criteria.";
  company.reviewedBy = admin.id;
  company.reviewedAt = new Date().toISOString().slice(0, 10);

  const { password: _p, ...safe } = company;
  return ok(safe);
});

