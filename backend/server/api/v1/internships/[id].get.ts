import { defineEventHandler, getRouterParam } from "h3";
import { fail, ok } from "../../../utils/response";
import { getStore } from "../../../utils/store";

export default defineEventHandler((event) => {
  const id = getRouterParam(event, "id");
  const item = getStore().internships.find((i) => i.id === id);

  if (!item) {
    return fail(event, 404, "Internship opportunity not found.");
  }

  return ok(item);
});

