import { defineEventHandler, getQuery } from "h3";
import { mapInternshipRow } from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const q = String(query.q ?? "").trim().toLowerCase();
  const skill = String(query.skill ?? "").trim().toLowerCase();

  const supabase = getSupabaseAdmin(event);
  const { data, error } = await supabase
    .from("internships")
    .select("*, partners ( id, partner_name, sector, approval_status )")
    .eq("status", "open")
    .order("created_at", { ascending: false });

  if (error) {
    return fail(event, 500, error.message);
  }

  const items = (data ?? [])
    .filter((row) => {
      const partner = Array.isArray(row.partners)
        ? row.partners[0]
        : row.partners;
      if (partner && partner.approval_status !== "approved") return false;

      const mapped = mapInternshipRow(row, partner);
      const matchesQuery =
        !q ||
        mapped.title.toLowerCase().includes(q) ||
        mapped.partnerName.toLowerCase().includes(q) ||
        mapped.partnerSector.toLowerCase().includes(q) ||
        mapped.skills.some((s) => s.toLowerCase().includes(q));

      const matchesSkill =
        !skill ||
        skill === "all" ||
        mapped.skills.some((s) => s.toLowerCase() === skill);

      return matchesQuery && matchesSkill;
    })
    .map((row) => {
      const partner = Array.isArray(row.partners)
        ? row.partners[0]
        : row.partners;
      return mapInternshipRow(row, partner);
    });

  return ok(items);
});
