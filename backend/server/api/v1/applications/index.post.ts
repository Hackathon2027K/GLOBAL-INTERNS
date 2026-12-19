import { defineEventHandler, readBody } from "h3";
import { fail, ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";
import { requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["student"]);
  const store = getStore();

  const body = await readBody<{
    internshipId?: string;
    resumeUrl?: string;
    bio?: string;
    skills?: string[];
    githubUrl?: string;
    portfolioUrls?: string[];
  }>(event);

  const internship = store.internships.find((i) => i.id === body?.internshipId);
  if (!internship) {
    return fail(event, 404, "Internship not found.");
  }

  if (!body?.resumeUrl?.trim() || !body?.bio?.trim()) {
    return fail(event, 400, "resumeUrl and short bio/skills are required.");
  }

  const alreadyApplied = store.applications.some(
    (a) => a.internshipId === internship.id && a.studentId === user.id
  );
  if (alreadyApplied) {
    return fail(event, 409, "You have already applied to this internship.");
  }

  const created = {
    id: `app-${Date.now()}`,
    internshipId: internship.id,
    internshipTitle: internship.title,
    companyId: internship.companyId,
    companyName: internship.companyName,
    duration: internship.duration,
    studentId: user.id,
    studentName: user.name,
    studentEmail: user.email,
    resumeUrl: body.resumeUrl.trim(),
    bio: body.bio.trim(),
    skills: Array.isArray(body.skills) ? body.skills : [],
    githubUrl: body.githubUrl?.trim() || undefined,
    portfolioUrls: Array.isArray(body.portfolioUrls)
      ? body.portfolioUrls.filter(Boolean)
      : [],
    status: "submitted" as const,
    termsAccepted: false,
    submittedAt: new Date().toISOString().slice(0, 10),
  };

  store.applications.unshift(created);
  return ok(created, event, 201);
});

