import { defineEventHandler, readBody } from "h3";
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
    university?: string;
    degreeProgram?: string;
    skills?: string[];
    sector?: string;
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

  if (!email || password.length < 6) {
    return fail(
      event,
      400,
      "A valid email and a password of at least 6 characters are required."
    );
  }

  if (role === "intern" && (!body.fullName?.trim() || !body.university?.trim())) {
    return fail(event, 400, "Full name and university are required.");
  }

  if (
    role === "partner" &&
    (!body.partnerName?.trim() || !body.contactName?.trim() || !body.sector?.trim())
  ) {
    return fail(
      event,
      400,
      "Partner name, contact name, and sector are required."
    );
  }

  const supabase = getSupabaseAdmin(event);

  // Create user in Supabase Auth with server-controlled app_metadata.role
  const { data: created, error: createError } =
    await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role },
      user_metadata: {
        full_name:
          role === "intern" ? body.fullName?.trim() : body.partnerName?.trim(),
      },
    });

  if (createError || !created.user) {
    const status = createError?.message?.toLowerCase().includes("already")
      ? 409
      : 400;
    return fail(event, status, createError?.message || "Registration failed.");
  }

  const userId = created.user.id;

  // Insert into role-specific table
  if (role === "intern") {
    const { error: insertError } = await supabase.from("interns").insert({
      id: userId,
      full_name: body.fullName!.trim(),
      email,
      university: body.university!.trim(),
      degree_program: body.degreeProgram?.trim() || null,
      skills: Array.isArray(body.skills) ? body.skills : [],
    });

    if (insertError) {
      await supabase.auth.admin.deleteUser(userId);
      return fail(event, 500, insertError.message);
    }
  } else {
    const { error: insertError } = await supabase.from("partners").insert({
      id: userId,
      partner_name: body.partnerName!.trim(),
      contact_name: body.contactName!.trim(),
      email,
      sector: body.sector!.trim(),
      website_url: body.websiteUrl?.trim() || null,
      description: body.description?.trim() || null,
      approval_status: "pending",
    });

    if (insertError) {
      await supabase.auth.admin.deleteUser(userId);
      return fail(event, 500, insertError.message);
    }
  }

  // Sign in using an ephemeral client to issue a real Supabase JWT session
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
      user,
    },
    event,
    201
  );
});
