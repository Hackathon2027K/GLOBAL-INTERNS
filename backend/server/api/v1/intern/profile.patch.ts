import { defineEventHandler, readBody } from "h3";
import {
  isMissingSchemaColumnError,
  mapInternRow,
} from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["intern"]);
  const supabase = getSupabaseAdmin(event);

  const body = await readBody<{
    fullName?: string;
    country?: string;
    city?: string;
    phone?: string;
    timezone?: string;
    preferredLanguage?: string;
    university?: string;
    degreeProgram?: string;
    skills?: string[];
    githubUrl?: string;
    portfolioUrl?: string;
    linkedinUrl?: string;
    resumeUrl?: string;
  }>(event);

  if (!body?.fullName?.trim() || !body?.university?.trim()) {
    return fail(event, 400, "Full name and university are required.");
  }

  const fullPatch = {
    full_name: body.fullName.trim(),
    country: body.country?.trim() || "India",
    city: body.city?.trim() || null,
    phone: body.phone?.trim() || null,
    timezone: body.timezone?.trim() || null,
    preferred_language: body.preferredLanguage?.trim() || null,
    university: body.university.trim(),
    degree_program: body.degreeProgram?.trim() || null,
    skills: Array.isArray(body.skills) ? body.skills : [],
    github_url: body.githubUrl?.trim() || null,
    portfolio_url: body.portfolioUrl?.trim() || null,
    linkedin_url: body.linkedinUrl?.trim() || null,
    resume_url: body.resumeUrl?.trim() || null,
  };

  let { data, error } = await supabase
    .from("interns")
    .update(fullPatch)
    .eq("id", user.id)
    .select("*")
    .maybeSingle();

  if (error && isMissingSchemaColumnError(error)) {
    const retry = await supabase
      .from("interns")
      .update({
        full_name: body.fullName.trim(),
        country: body.country?.trim() || "India",
        city: body.city?.trim() || null,
        phone: body.phone?.trim() || null,
        timezone: body.timezone?.trim() || null,
        university: body.university.trim(),
        degree_program: body.degreeProgram?.trim() || null,
        skills: Array.isArray(body.skills) ? body.skills : [],
        github_url: body.githubUrl?.trim() || null,
        portfolio_url: body.portfolioUrl?.trim() || null,
        linkedin_url: body.linkedinUrl?.trim() || null,
      })
      .eq("id", user.id)
      .select("*")
      .maybeSingle();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    return fail(event, 500, error.message);
  }
  if (!data) {
    return fail(event, 404, "Intern profile not found.");
  }

  return ok(mapInternRow(data));
});

