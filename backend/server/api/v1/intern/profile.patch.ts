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
    firstName?: string;
    lastName?: string;
    fullName?: string;
    country?: string;
    state?: string;
    city?: string;
    phone?: string;
    timezone?: string;
    preferredLanguage?: string;
    university?: string;
    degreeProgram?: string;
    graduationYear?: number | string;
    skills?: string[];
    githubUrl?: string;
    portfolioUrl?: string;
    linkedinUrl?: string;
    resumeUrl?: string;
  }>(event);

  const derivedName =
    body?.fullName?.trim() ||
    [body?.firstName?.trim(), body?.lastName?.trim()].filter(Boolean).join(" ");

  if (!derivedName) {
    return fail(event, 400, "Full name is required.");
  }

  const parsedGradYear = body.graduationYear
    ? Number.parseInt(String(body.graduationYear), 10)
    : null;
  const validGradYear =
    parsedGradYear && parsedGradYear >= 1990 && parsedGradYear <= 2040
      ? parsedGradYear
      : null;

  const fullPatch = {
    first_name: body.firstName?.trim() || null,
    last_name: body.lastName?.trim() || null,
    full_name: derivedName,
    country: body.country?.trim() || "India",
    state: body.state?.trim() || null,
    city: body.city?.trim() || null,
    phone: body.phone?.trim() || null,
    timezone: body.timezone?.trim() || null,
    preferred_language: body.preferredLanguage?.trim() || null,
    university: body.university?.trim() || "",
    degree_program: body.degreeProgram?.trim() || null,
    graduation_year: validGradYear,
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
        full_name: derivedName,
        country: body.country?.trim() || "India",
        city: body.city?.trim() || null,
        phone: body.phone?.trim() || null,
        timezone: body.timezone?.trim() || null,
        university: body.university?.trim() || "",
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

