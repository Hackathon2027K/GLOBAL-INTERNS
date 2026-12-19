import { defineEventHandler } from "h3";
import { ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";
import { requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  await requireAuth(event, ["admin"]);
  const store = getStore();

  return ok({
    counts: {
      students: store.studentCount,
      companies: store.companies.length,
      approvedCompanies: store.companies.filter((c) => c.approved).length,
      pendingCompanies: store.companies.filter((c) => !c.approved).length,
      activeInternships: store.internships.filter((i) => i.status === "open").length,
      completedInternships: store.applications.filter((a) => a.status === "completed")
        .length,
    },
    companies: store.companies,
  });
});

