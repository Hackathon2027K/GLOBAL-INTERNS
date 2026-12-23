import { defineEventHandler, readBody } from "h3";
import { fail, ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";
import { requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["company"]);
  const store = getStore();

  const company = store.companies.find((c) => c.id === user.id);
  if (!company || company.approvalStatus !== "approved") {
    return fail(
      event,
      403,
      "Company account must be approved by an Admin before posting internships."
    );
  }

  const body = await readBody<{
    title?: string;
    duration?: string;
    skills?: string[];
    eligibility?: string;
    description?: string;
    deliverables?: string[];
    terms?: string[];
  }>(event);

  if (
    !body?.title?.trim() ||
    !body?.duration?.trim() ||
    !body?.description?.trim()
  ) {
    return fail(event, 400, "title, duration, and description are required.");
  }

  const created = {
    id: `int-${Date.now()}`,
    companyId: company.id,
    companyName: company.companyName,
    companySector: company.sector,
    companyInitials: company.initials,
    companyAccent: company.accent,
    title: body.title.trim(),
    duration: body.duration.trim(),
    mode: "Virtual / Remote" as const,
    skills: Array.isArray(body.skills) ? body.skills : [],
    eligibility: body.eligibility?.trim() || "Open to qualified learners.",
    description: body.description.trim(),
    deliverables: Array.isArray(body.deliverables) ? body.deliverables : [],
    terms:
      Array.isArray(body.terms) && body.terms.length > 0
        ? body.terms
        : ["Commit to agreed weekly hours."],
    spotsAvailable: 5,
    deadline: "2027-02-28",
    status: "open" as const,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  store.internships.unshift(created);
  return ok(created, event, 201);
});
