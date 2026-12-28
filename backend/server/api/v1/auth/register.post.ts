import { defineEventHandler, readBody } from "h3";
import {
  uploadPrivateKycDoc,
  validateKycDocumentBase64,
} from "../../../utils/idfy";
import { isMissingSchemaColumnError } from "../../../utils/mappers";
import { validateStrongPassword } from "../../../utils/password";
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
    firstName?: string;
    lastName?: string;
    fullName?: string;
    partnerName?: string;
    contactName?: string;
    contactRole?: string;
    email?: string;
    emailOtp?: string;
    password?: string;
    country?: string;
    countryCode?: string;
    state?: string;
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
    // Intern KYC & College Proof
    kycProvider?: string;
    kycType?: "aadhaar_digilocker" | "passport";
    kycReferenceId?: string;
    kycNumberMasked?: string;
    kycIssuingCountry?: string;
    kycExpiryDate?: string;
    kycConsent?: boolean;
    passportDocBase64?: string;
    passportDocFileName?: string;
    collegeProofType?: "college_id" | "bonafide_certificate";
    collegeProofBase64?: string;
    collegeProofFileName?: string;
    // Partner fields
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
  const password = body?.password ?? "";
  const country = body?.country?.trim() ?? "";
  const countryCode = body?.countryCode?.trim().toUpperCase() || null;
  const state = body?.state?.trim() || null;
  const city = body?.city?.trim() || null;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return fail(event, 400, "A valid email address is required.");
  }

  const passwordCheck = validateStrongPassword(password);
  if (!passwordCheck.valid) {
    return fail(
      event,
      400,
      passwordCheck.error || "Password does not meet security requirements."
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
      "Please verify your mobile number with OTP before registering."
    );
  }

  const firstName = body.firstName?.trim() || "";
  const lastName = body.lastName?.trim() || "";
  const derivedFullName =
    body.fullName?.trim() || [firstName, lastName].filter(Boolean).join(" ");

  let validatedCollegeDoc:
    | { buffer: Buffer; contentType: string; ext: string }
    | null = null;
  let validatedPassportDoc:
    | { buffer: Buffer; contentType: string; ext: string }
    | null = null;

  if (role === "intern") {
    if (!firstName || !lastName) {
      return fail(event, 400, "First name and last name are required.");
    }
    if (!state || !city) {
      return fail(event, 400, "Country, state, and city are required.");
    }
    if (!body.kycConsent) {
      return fail(event, 400, "KYC verification consent is required.");
    }
    if (
      !body.kycType ||
      !body.kycReferenceId?.trim() ||
      !body.kycNumberMasked?.trim()
    ) {
      return fail(
        event,
        400,
        "Please complete identity verification (KYC) before creating your account."
      );
    }

    const proofCheck = validateKycDocumentBase64(
      body.collegeProofBase64,
      body.collegeProofFileName
    );
    if (!proofCheck.ok) {
      return fail(
        event,
        400,
        `College ID / Bonafide Certificate is required: ${proofCheck.error}`
      );
    }
    validatedCollegeDoc = {
      buffer: proofCheck.buffer,
      contentType: proofCheck.contentType,
      ext: proofCheck.ext,
    };

    if (body.kycType === "passport" && body.passportDocBase64) {
      const ppCheck = validateKycDocumentBase64(
        body.passportDocBase64,
        body.passportDocFileName
      );
      if (!ppCheck.ok) {
        return fail(event, 400, `Passport document error: ${ppCheck.error}`);
      }
      validatedPassportDoc = {
        buffer: ppCheck.buffer,
        contentType: ppCheck.contentType,
        ext: ppCheck.ext,
      };
    }
  } else {
    if (
      !body.partnerName?.trim() ||
      !body.contactName?.trim() ||
      !body.sector?.trim()
    ) {
      return fail(
        event,
        400,
        "Partner name, contact name, and sector are required."
      );
    }
  }

  const supabase = getSupabaseAdmin(event);

  // Check if this email already completed registration in any role table
  const [existingIntern, existingPartner, existingAdmin] = await Promise.all([
    supabase.from("interns").select("id").eq("email", email).maybeSingle(),
    supabase.from("partners").select("id").eq("email", email).maybeSingle(),
    supabase.from("admins").select("id").eq("email", email).maybeSingle(),
  ]);
  if (existingIntern.data || existingPartner.data || existingAdmin.data) {
    return fail(
      event,
      409,
      "An account with this email already exists. Please sign in instead."
    );
  }

  // Look up the Supabase Auth user verified via real Supabase Email OTP (/auth/email/verify-otp)
  const { data: listedUsers } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  const pendingAuthUser = (listedUsers?.users ?? []).find(
    (u) => u.email?.toLowerCase() === email
  );

  const isSupabaseEmailVerified = Boolean(
    pendingAuthUser &&
      (pendingAuthUser.user_metadata?.email_otp_verified === true ||
        pendingAuthUser.email_confirmed_at)
  );

  if (!isSupabaseEmailVerified) {
    return fail(
      event,
      400,
      "Please verify your email address with the verification code sent to your inbox before registering."
    );
  }

  let userId: string;
  if (pendingAuthUser) {
    const { data: updatedUser, error: updateUserErr } =
      await supabase.auth.admin.updateUserById(pendingAuthUser.id, {
        password,
        email_confirm: true,
        app_metadata: {
          ...(pendingAuthUser.app_metadata ?? {}),
          role,
        },
        user_metadata: {
          ...(pendingAuthUser.user_metadata ?? {}),
          full_name:
            role === "intern" ? derivedFullName : body.partnerName?.trim(),
          country,
          country_code: countryCode,
          state,
          city,
          phone: phoneCheck.e164,
          phone_verified: true,
          email_verified: true,
        },
      });
    if (updateUserErr || !updatedUser.user) {
      return fail(
        event,
        500,
        updateUserErr?.message || "Failed to finalize account credentials."
      );
    }
    userId = updatedUser.user.id;
  } else {
    const { data: created, error: createError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        app_metadata: { role },
        user_metadata: {
          full_name:
            role === "intern" ? derivedFullName : body.partnerName?.trim(),
          country,
          country_code: countryCode,
          state,
          city,
          phone: phoneCheck.e164,
          phone_verified: true,
          email_verified: true,
        },
      });

    if (createError || !created.user) {
      const status = createError?.message?.toLowerCase().includes("already")
        ? 409
        : 400;
      return fail(event, status, createError?.message || "Registration failed.");
    }
    userId = created.user.id;
  }

  const nowIso = new Date().toISOString();

  if (role === "intern") {
    let collegeProofPath: string | null = null;
    let kycDocPath: string | null = null;

    if (validatedCollegeDoc) {
      const upCollege = await uploadPrivateKycDoc(
        supabase,
        userId,
        "college-proof",
        validatedCollegeDoc
      );
      if (!upCollege.ok) {
        await supabase.auth.admin.deleteUser(userId);
        return fail(event, 500, upCollege.error);
      }
      collegeProofPath = upCollege.path;
    }

    if (validatedPassportDoc) {
      const upPassport = await uploadPrivateKycDoc(
        supabase,
        userId,
        "passport",
        validatedPassportDoc
      );
      if (!upPassport.ok) {
        await supabase.auth.admin.deleteUser(userId);
        return fail(event, 500, upPassport.error);
      }
      kycDocPath = upPassport.path;
    }

    const parsedGradYear = body.graduationYear
      ? Number.parseInt(String(body.graduationYear), 10)
      : null;
    const validGradYear =
      parsedGradYear && parsedGradYear >= 1990 && parsedGradYear <= 2040
        ? parsedGradYear
        : null;

    const fullRow = {
      id: userId,
      first_name: firstName,
      last_name: lastName,
      full_name: derivedFullName,
      email,
      email_verified: true,
      country,
      country_code: countryCode,
      state,
      city,
      phone: phoneCheck.e164,
      phone_verified: true,
      timezone: body.timezone?.trim() || null,
      preferred_language: body.preferredLanguage?.trim() || null,
      university: body.university?.trim() || "",
      degree_program: body.degreeProgram?.trim() || null,
      graduation_year: validGradYear,
      skills: Array.isArray(body.skills) ? body.skills : [],
      github_url: body.githubUrl?.trim() || null,
      linkedin_url: body.linkedinUrl?.trim() || null,
      kyc_provider: body.kycProvider?.trim() || "idfy_sandbox",
      kyc_type: body.kycType,
      kyc_status: "verified",
      kyc_reference_id: body.kycReferenceId?.trim() || null,
      kyc_number_masked: body.kycNumberMasked?.trim() || null,
      kyc_issuing_country:
        body.kycIssuingCountry?.trim() ||
        (body.kycType === "aadhaar_digilocker" ? "India" : country),
      kyc_expiry_date: body.kycExpiryDate?.trim() || null,
      kyc_doc_path: kycDocPath,
      kyc_consent_at: nowIso,
      kyc_verified_at: nowIso,
      college_proof_type:
        body.collegeProofType === "bonafide_certificate"
          ? "bonafide_certificate"
          : "college_id",
      college_proof_path: collegeProofPath,
    };

    let { error: insertError } = await supabase.from("interns").insert(fullRow);

    if (insertError && isMissingSchemaColumnError(insertError)) {
      const retry = await supabase.from("interns").insert({
        id: userId,
        full_name: derivedFullName,
        email,
        country,
        city,
        phone: phoneCheck.e164,
        timezone: body.timezone?.trim() || null,
        university: body.university?.trim() || "",
        degree_program: body.degreeProgram?.trim() || null,
        skills: Array.isArray(body.skills) ? body.skills : [],
        github_url: body.githubUrl?.trim() || null,
        linkedin_url: body.linkedinUrl?.trim() || null,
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
      email_verified: true,
      country,
      country_code: countryCode,
      state,
      city,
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
        city,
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
