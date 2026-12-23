import { defineEventHandler } from "h3";
import { ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";
import { requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  await requireAuth(event, ["admin"]);
  const store = getStore();

  const companies = store.companies.map(({ password: _p, ...rest }) => rest);
  const students = store.students.map(({ password: _p, ...s }) => ({
    ...s,
    applicationsCount: store.applications.filter((a) => a.studentId === s.id)
      .length,
    enrolledCount: store.applications.filter(
      (a) => a.studentId === s.id && a.status === "enrolled"
    ).length,
  }));
  const internships = store.internships.map((post) => ({
    ...post,
    applicantsCount: store.applications.filter(
      (a) => a.internshipId === post.id
    ).length,
  }));

  return ok({
    counts: {
      students: store.students.length,
      companies: store.companies.length,
      approvedCompanies: store.companies.filter(
        (c) => c.approvalStatus === "approved"
      ).length,
      pendingCompanies: store.companies.filter(
        (c) => c.approvalStatus === "pending"
      ).length,
      rejectedCompanies: store.companies.filter(
        (c) => c.approvalStatus === "rejected"
      ).length,
      activeInternships: store.internships.filter((i) => i.status === "open")
        .length,
      completedInternships: store.applications.filter(
        (a) => a.status === "completed"
      ).length,
    },
    companies,
    internships,
    students,
  });
});
