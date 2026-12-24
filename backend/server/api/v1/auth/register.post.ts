import { defineEventHandler, readBody } from "h3";
import { isMissingSchemaColumnError } from "../../../utils/mappers";
import {
  SANDBOX_PHONE_OTP,
  validateInternationalPhone,
} from "../../../utils/phone";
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
    contactRole?: string;
    email?: string;
    password?: string;
    country?: string;
    countryCode?: string;
    city?: string;
    phone?: string;
    phoneCountryCode?: string;
    phoneOtp?: string;
    timezone?: string;
    preferredLanguage?: string;
    university?: string;
    degreeProgram?: string;
    graduationYear?: number | string;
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
  const countryCode = body?.countryCode?.trim().toUpperCase() || null;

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

  const phoneCheck = validateInternationalPhone(
    body?.phone ?? "",
    body?.phoneCountryCode || body?.countryCode
  );
  if (!phoneCheck.valid) {
    return fail(event, 400, phoneCheck.error);
  }

  if ((body?.phoneOtp ?? "").trim() !== SANDBOX_PHONE_OTP) {
    return fail(
      event,
      400,
      "Please verify your phone number with OTP (use 123456 in sandbox mode) before registering."
    );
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
        country_code: countryCode,
        phone: phoneCheck.e164,
        phone_verified: true,
      },
    });

  if (createError || !created.user) {
    const status = createError?.message?.toLowerCase().includes("already")
      ? 409
      : 400;
    return fail(event, status, createError?.message || "Registration failed.");
  }

  const userId = created.user.id;
  const parsedGradYear = body.graduationYear
    ? Number.parseInt(String(body.graduationYear), 10)
    : null;
  const validGradYear =
    parsedGradYear && parsedGradYear >= 1990 && parsedGradYear <= 2040
      ? parsedGradYear
      : null;

  if (role === "intern") {
    const fullRow = {
      id: userId,
      full_name: body.fullName!.trim(),
      email,
      country,
      country_code: countryCode,
      city: body.city?.trim() || null,
      phone: phoneCheck.e164,
      phone_verified: true,
      timezone: body.timezone?.trim() || null,
      preferred_language: body.preferredLanguage?.trim() || null,
      university: body.university!.trim(),
      degree_program: body.degreeProgram?.trim() || null,
      graduation_year: validGradYear,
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
        country,
        city: body.city?.trim() || null,
        phone: phoneCheck.e164,
        timezone: body.timezone?.trim() || null,
        university: body.university!.trim(),
        degree_program: body.degreeProgram?.trim() || null,
        skills: Array.isArray(body.skills) ? body.skills : [],
        github_url: body.githubUrl?.trim() || null,
        linkedin_url: body.linkedinUrl?.trim() || null,
      });
      insertError = retry.error;
    }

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
      contact_role: body.contactRole?.trim() || null,
      email,
      country,
      country_code: countryCode,
      city: body.city?.trim() || null,
      phone: phoneCheck.e164,
      phone_verified: true,
      timezone: body.timezone?.trim() || null,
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
        country,
        city: body.city?.trim() || null,
        phone: phoneCheck.e164,
        sector: body.sector!.trim(),
        company_size: body.companySize?.trim() || null,
        registration_number: body.registrationNumber?.trim() || null,
        website_url: body.websiteUrl?.trim() || null,
        description: body.description?.trim() || null,
        approval_status: "pending",
        subscription_plan: "free",
        subscription_status: "active",
        subscription_post_limit: 5,
      });
      insertError = retry.error;
    }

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
