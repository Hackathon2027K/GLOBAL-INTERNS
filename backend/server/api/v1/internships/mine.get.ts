import { defineEventHandler } from "h3";
import { mapInternshipRow } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["partner"]);
  const supabase = getSupabaseAdmin(event);

  const [postsRes, appsRes] = await Promise.all([
    supabase
      .from("internships")
      .select("*, partners ( id, partner_name, sector )")
      .eq("partner_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("applications")
      .select("id, internship_id, internships!inner ( partner_id )")
      .eq("internships.partner_id", user.id),
  ]);

  if (postsRes.error) {
    return fail(event, 500, postsRes.error.message);
  }

  const rawApps = appsRes.data ?? [];
  const items = (postsRes.data ?? []).map((row) => {
    const partner = Array.isArray(row.partners) ? row.partners[0] : row.partners;
    const count = rawApps.filter((a) => a.internship_id === row.id).length;
    return mapInternshipRow(row, partner, count);
  });

  return ok(items);
});

