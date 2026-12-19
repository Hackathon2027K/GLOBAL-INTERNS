import { defineEventHandler } from "h3";
import { ok } from "../../utils/response";

export default defineEventHandler(() => {
  return ok({
    status: "ok",
    service: "global-interns-nuxt-api",
    timestamp: new Date().toISOString(),
  });
});

