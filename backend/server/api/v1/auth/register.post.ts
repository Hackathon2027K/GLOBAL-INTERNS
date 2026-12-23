import { defineEventHandler, readBody } from "h3";
import { fail, ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";
import { getSupabaseServerClient, resolveStoreUser } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const body = await readBody<{
    role?: string;
    fullName?: string;
    companyName?: string;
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
  if (role !== "student" && role !== "company") {
    return fail(
      event,
      400,
      "Public registration is only allowed for 'student' or 'company' accounts."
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

  const store = getStore();
  const emailTaken =
    store.students.some((s) => s.email.toLowerCase() === email) ||
    store.companies.some((c) => c.email.toLowerCase() === email) ||
    store.admins.some((a) => a.email.toLowerCase() === email);

  if (emailTaken) {
    return fail(event, 409, "An account with this email already exists.");
  }

  // Optional live Supabase Auth creation with secure app_metadata.role
  const supabase = getSupabaseServerClient(event);
  let createdId = `${role === "student" ? "stu" : "comp"}-${Date.now()}`;

  if (supabase) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role },
      user_metadata: {
        full_name:
          role === "student" ? body.fullName?.trim() : body.companyName?.trim(),
      },
    });
    if (error || !data.user) {
      return fail(event, 400, error?.message || "Failed to register user.");
    }
    createdId = data.user.id;
  }

  const today = new Date().toISOString().slice(0, 10);

  if (role === "student") {
    if (!body.fullName?.trim() || !body.university?.trim()) {
      return fail(event, 400, "Full name and university are required.");
    }
    store.students.unshift({
      id: createdId,
      fullName: body.fullName.trim(),
      email,
      password,
      university: body.university.trim(),
      degreeProgram: body.degreeProgram?.trim() || undefined,
      skills: Array.isArray(body.skills) ? body.skills : [],
      createdAt: today,
    });
  } else {
    if (!body.companyName?.trim() || !body.contactName?.trim() || !body.sector?.trim()) {
      return fail(
        event,
        400,
        "Company name, contact name, and sector are required."
      );
    }
    const initials = body.companyName
      .trim()
      .split(/\s+/)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("")
      .slice(0, 2) || "CO";

    store.companies.unshift({
      id: createdId,
      companyName: body.companyName.trim(),
      contactName: body.contactName.trim(),
      email,
      password,
      sector: body.sector.trim(),
      websiteUrl: body.websiteUrl?.trim() || undefined,
      description: body.description?.trim() || undefined,
      initials,
      accent: "bg-sky-100 text-sky-700",
      approvalStatus: "pending",
      createdAt: today,
    });
  }

  const token = `tok-${role}-${Date.now()}`;
  store.tokens[token] = { id: createdId, role };
  const user = resolveStoreUser(createdId, role);

  return ok({ token, user }, event, 201);
});

