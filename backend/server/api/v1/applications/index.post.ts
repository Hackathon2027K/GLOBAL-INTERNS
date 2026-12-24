import { defineEventHandler, readBody } from "h3";
import { mapApplicationRow, mapInternshipRow } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["intern"]);
  const supabase = getSupabaseAdmin(event);

  const body = await readBody<{
    internshipId?: string;
    resumeUrl?: string;
    bio?: string;
    skills?: string[];
    githubUrl?: string;
    portfolioUrls?: string[];
  }>(event);

  if (!body?.internshipId || !body?.resumeUrl?.trim() || !body?.bio?.trim()) {
    return fail(
      event,
      400,
      "internshipId, resumeUrl, and short bio/skills are required."
    );
  }

  const { data: internship, error: intError } = await supabase
    .from("internships")
    .select(
      "*, partners ( id, partner_name, sector, approval_status )"
    )
    .eq("id", body.internshipId)
    .maybeSingle();

  if (intError) {
    return fail(event, 500, intError.message);
  }
  if (!internship) {
    return fail(event, 404, "Open internship not found.");
  }

  const partnerCheck = Array.isArray(internship.partners)
    ? internship.partners[0]
    : internship.partners;
  const mappedInt = mapInternshipRow(internship, partnerCheck);

  if (
    mappedInt.status !== "open" ||
    mappedInt.approvalStatus !== "approved" ||
    (partnerCheck && partnerCheck.approval_status !== "approved")
  ) {
    return fail(
      event,
      400,
      "This internship post is not currently open for applications."
    );
  }

  const { data: existing } = await supabase
    .from("applications")
    .select("id")
    .eq("internship_id", internship.id)
    .eq("intern_id", user.id)
    .maybeSingle();

  if (existing) {
    return fail(event, 409, "You have already applied to this internship.");
  }

  const { data: created, error } = await supabase
    .from("applications")
    .insert({
      internship_id: internship.id,
      intern_id: user.id,
      resume_url: body.resumeUrl.trim(),
      bio: body.bio.trim(),
      skills: Array.isArray(body.skills) ? body.skills : [],
      github_url: body.githubUrl?.trim() || null,
      portfolio_urls: Array.isArray(body.portfolioUrls)
        ? body.portfolioUrls.filter(Boolean)
        : [],
      status: "submitted",
      terms_accepted: false,
    })
    .select("*")
    .single();

  if (error) {
    return fail(event, 500, error.message);
  }

  const partner = Array.isArray(internship.partners)
    ? internship.partners[0]
    : internship.partners;

  return ok(
    mapApplicationRow(created, {
      internship,
      partner,
      intern: { full_name: user.name, email: user.email },
      review: null,
    }),
    event,
    201
  );
});
