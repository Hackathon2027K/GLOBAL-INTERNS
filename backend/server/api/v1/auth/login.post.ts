import { defineEventHandler, readBody } from "h3";
import { ok } from "../../../utils/response";

export default defineEventHandler(async (event) => {
  const body = (await readBody<{ role?: string; email?: string }>(event)) ?? {};
  const role =
    body.role === "company" || body.role === "admin" ? body.role : "student";

  const sessions = {
    student: {
      token: "demo-student-token",
      user: {
        id: "stu-01",
        email: body.email || "aisha.patel@university.edu",
        name: "Aisha Patel",
        role: "student" as const,
        university: "B.Sc. Computer Science — Year 3",
      },
    },
    company: {
      token: "demo-company-token",
      user: {
        id: "comp-01",
        email: body.email || "hiring@novapay.example",
        name: "NovaPay Digital",
        role: "company" as const,
        companyApproved: true,
      },
    },
    admin: {
      token: "demo-admin-token",
      user: {
        id: "admin-01",
        email: body.email || "admin@globalinterns.example",
        name: "Platform Admin",
        role: "admin" as const,
      },
    },
  };

  return ok(sessions[role]);
});

