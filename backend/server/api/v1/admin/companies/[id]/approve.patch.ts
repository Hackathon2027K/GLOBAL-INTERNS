import { defineEventHandler, getRouterParam } from "h3";
import { fail, ok } from "../../../../../utils/response";
import { getStore } from "../../../../../utils/store";
import { requireAuth } from "../../../../../utils/supabase";

export default defineEventHandler(async (event) => {
  await requireAuth(event, ["admin"]);
  const id = getRouterParam(event, "id");
  const store = getStore();

  const company = store.companies.find((c) => c.id === id);
  if (!company) {
    return fail(event, 404, "Company account not found.");
  }

  company.approved = true;
  return ok(company);
});

