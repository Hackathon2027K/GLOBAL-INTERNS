import { defineEventHandler } from "h3";
import { mapInternRow } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["intern"]);
  const supabase = getSupabaseAdmin(event);

  const { data, error } = await supabase
    .from("interns")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    return fail(event, 500, error.message);
  }
  if (!data) {
    return fail(event, 404, "Intern profile not found.");
  }

  const mapped = mapInternRow(data);

  // Also check private 'resumes' bucket directly if resume_path column isn't populated yet
  if (!mapped.resumePath) {
    const { data: files } = await supabase.storage
      .from("resumes")
      .list(user.id, { limit: 5 });
    const pdf = files?.find((f) => f.name === "resume.pdf");
    if (pdf) {
      mapped.resumePath = `${user.id}/resume.pdf`;
    }
  }

  return ok(mapped);
});

