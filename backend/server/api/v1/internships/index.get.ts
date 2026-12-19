import { defineEventHandler, getQuery } from "h3";
import { ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";

export default defineEventHandler((event) => {
  const query = getQuery(event);
  const q = String(query.q ?? "").trim().toLowerCase();
  const skill = String(query.skill ?? "").trim().toLowerCase();

  const items = getStore().internships.filter((item) => {
    if (item.status !== "open") return false;

    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.companyName.toLowerCase().includes(q) ||
      item.companySector.toLowerCase().includes(q) ||
      item.skills.some((s) => s.toLowerCase().includes(q));

    const matchesSkill =
      !skill ||
      skill === "all" ||
      item.skills.some((s) => s.toLowerCase() === skill);

    return matchesQuery && matchesSkill;
  });

  return ok(items);
});

