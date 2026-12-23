import { defineEventHandler, readBody } from "h3";
import { fail, ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";
import { resolveStoreUser, type UserRole } from "../../../utils/supabase";

const INVALID_CREDENTIALS = "Invalid email or password";

export default defineEventHandler(async (event) => {
  const body = (await readBody<{
    email?: string;
    password?: string;
    expectedRole?: UserRole;
  }>(event)) ?? {};

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const expectedRole = body.expectedRole;

  if (!email || !password || !expectedRole) {
    return fail(event, 400, "Email, password, and role are required.");
  }

  const store = getStore();

  // Strictly check ONLY the table matching expectedRole.
  // If an Admin tries to log in as a Student (or vice versa), it returns "Invalid email or password".
  if (expectedRole === "student") {
    const student = store.students.find(
      (s) => s.email.toLowerCase() === email && s.password === password
    );
    if (!student) {
      return fail(event, 401, INVALID_CREDENTIALS);
    }
    const token = `tok-student-${student.id}-${Date.now()}`;
    store.tokens[token] = { id: student.id, role: "student" };
    return ok({ token, user: resolveStoreUser(student.id, "student") });
  }

  if (expectedRole === "company") {
    const company = store.companies.find(
      (c) => c.email.toLowerCase() === email && c.password === password
    );
    if (!company) {
      return fail(event, 401, INVALID_CREDENTIALS);
    }
    const token = `tok-company-${company.id}-${Date.now()}`;
    store.tokens[token] = { id: company.id, role: "company" };
    return ok({ token, user: resolveStoreUser(company.id, "company") });
  }

  if (expectedRole === "admin") {
    const admin = store.admins.find(
      (a) => a.email.toLowerCase() === email && a.password === password
    );
    if (!admin) {
      return fail(event, 401, INVALID_CREDENTIALS);
    }
    const token = `tok-admin-${admin.id}-${Date.now()}`;
    store.tokens[token] = { id: admin.id, role: "admin" };
    return ok({ token, user: resolveStoreUser(admin.id, "admin") });
  }

  return fail(event, 401, INVALID_CREDENTIALS);
});
