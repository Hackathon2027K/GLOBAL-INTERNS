import { defineEventHandler } from "h3";
import { ok } from "../../../utils/response";
import { requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event);
  return ok(user);
});

