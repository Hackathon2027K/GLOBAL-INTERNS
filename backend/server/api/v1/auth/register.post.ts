import { defineEventHandler, readBody } from "h3";
import { isMissingSchemaColumnError } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import {
  createEphemeralSupabaseClient,
  getSupabaseAdmin,
  loadUserProfile,
} from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const body = await readBody<{
    role?: string;
    fullName?: string;
    partnerName?: string;
    contactName?: string;
    email?: string;
    password?: string;
    country?: string;
    city?: string;
    phone?: string;
    timezone?: string;
    university?: string;
    degreeProgram?: string;
    skills?: string[];
    githubUrl?: string;
    linkedinUrl?: string;
    sector?: string;
    companySize?: string;
    registrationNumber?: string;
    websiteUrl?: string;
    description?: string;
  }>(event);

  const role = body?.role;
  if (role !== "intern" && role !== "partner") {
    return fail(
      event,
      400,
      "Public registration is only allowed for 'intern' or 'partner' accounts."
    );
  }

  const email = body?.email?.trim().toLowerCase() ?? "";
  const password = body?.password?.trim() ?? "";
  const country = body?.country?.trim() ?? "";

  if (!email || password.length < 6) {
    return fail(
      event,
      400,
      "A valid email and a password of at least 6 characters are required."
    );
  }

  if (!country) {
    return fail(event, 400, "Country is required for global registration.");
  }

  if (role === "intern" && (!body.fullName?.trim() || !body.university?.trim())) {
    return fail(event, 400, "Full name and university are required.");
  }

  if (
    role === "partner" &&
    (!body.partnerName?.trim() ||
      !body.contactName?.trim() ||
      !body.sector?.trim())
  ) {
    return fail(
      event,
      400,
      "Partner name, contact name, and sector are required."
    );
  }

  const supabase = getSupabaseAdmin(event);

  const { data: created, error: createError } =
    await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role },
      user_metadata: {
        full_name:
          role === "intern" ? body.fullName?.trim() : body.partnerName?.trim(),
        country,
      },
    });

  if (createError || !created.user) {
    const status = createError?.message?.toLowerCase().includes("already")
      ? 409
      : 400;
    return fail(event, status, createError?.message || "Registration failed.");
  }

  const userId = created.user.id;

  if (role === "intern") {
    const fullRow = {
      id: userId,
      full_name: body.fullName!.trim(),
      email,
      country,
      city: body.city?.trim() || null,
      phone: body.phone?.trim() || null,
      timezone: body.timezone?.trim() || null,
      university: body.university!.trim(),
      degree_program: body.degreeProgram?.trim() || null,
      skills: Array.isArray(body.skills) ? body.skills : [],
      github_url: body.githubUrl?.trim() || null,
      linkedin_url: body.linkedinUrl?.trim() || null,
    };

    let { error: insertError } = await supabase.from("interns").insert(fullRow);

    if (insertError && isMissingSchemaColumnError(insertError)) {
      const retry = await supabase.from("interns").insert({
        id: userId,
        full_name: body.fullName!.trim(),
        email,
        university: body.university!.trim(),
        degree_program: body.degreeProgram?.trim() || null,
        skills: Array.isArray(body.skills) ? body.skills : [],
        github_url: body.githubUrl?.trim() || null,
      });
      insertError = retry.error;
    }

    if (insertError) {
      await supabase.auth.admin.deleteUser(userId);
      return fail(event, 500, insertError.message);
    }
  } else {
    const fullRow = {
      id: userId,
      partner_name: body.partnerName!.trim(),
      contact_name: body.contactName!.trim(),
      email,
      country,
      city: body.city?.trim() || null,
      phone: body.phone?.trim() || null,
      sector: body.sector!.trim(),
      company_size: body.companySize?.trim() || null,
      registration_number: body.registrationNumber?.trim() || null,
      website_url: body.websiteUrl?.trim() || null,
      description: body.description?.trim() || null,
      approval_status: "pending",
      subscription_plan: "free",
      subscription_status: "active",
      subscription_post_limit: 5,
    };

    let { error: insertError } = await supabase
      .from("partners")
      .insert(fullRow);

    if (insertError && isMissingSchemaColumnError(insertError)) {
      const retry = await supabase.from("partners").insert({
        id: userId,
        partner_name: body.partnerName!.trim(),
        contact_name: body.contactName!.trim(),
        email,
        sector: body.sector!.trim(),
        website_url: body.websiteUrl?.trim() || null,
        description: body.description?.trim() || null,
        approval_status: "pending",
      });
      insertError = retry.error;
    }

    if (insertError) {
      await supabase.auth.admin.deleteUser(userId);
      return fail(event, 500, insertError.message);
    }
  }

  const authClient = createEphemeralSupabaseClient(event);
  const { data: signInData, error: signInError } =
    await authClient.auth.signInWithPassword({ email, password });

  if (signInError || !signInData.session) {
    return fail(
      event,
      500,
      "Account created, but failed to start session. Please log in."
    );
  }

  const user = await loadUserProfile(supabase, userId, role);
  return ok(
    {
      token: signInData.session.access_token,
      refreshToken: signInData.session.refresh_token,
      expiresAt: signInData.session.expires_at,
      user,
    },
    event,
    201
  );
});
