import { defineEventHandler, readBody } from "h3";
import {
  isMissingSchemaColumnError,
  mapPartnerRow,
} from "../../../utils/mappers";
import { fail, ok } from "../../../utils/response";
import { getSupabaseAdmin, requireAuth } from "../../../utils/supabase";

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event, ["partner"]);
  const supabase = getSupabaseAdmin(event);

  const body = await readBody<{
    partnerName?: string;
    contactName?: string;
    country?: string;
    state?: string;
    city?: string;
    phone?: string;
    timezone?: string;
    sector?: string;
    companySize?: string;
    registrationNumber?: string;
    websiteUrl?: string;
    description?: string;
  }>(event);

  if (!body?.partnerName?.trim() || !body?.contactName?.trim() || !body?.sector?.trim()) {
    return fail(
      event,
      400,
      "Partner name, contact person, and sector are required."
    );
  }

  const fullPatch = {
    partner_name: body.partnerName.trim(),
    contact_name: body.contactName.trim(),
    country: body.country?.trim() || "India",
    state: body.state?.trim() || null,
    city: body.city?.trim() || null,
    phone: body.phone?.trim() || null,
    timezone: body.timezone?.trim() || null,
    sector: body.sector.trim(),
    company_size: body.companySize?.trim() || null,
    registration_number: body.registrationNumber?.trim() || null,
    website_url: body.websiteUrl?.trim() || null,
    description: body.description?.trim() || null,
  };

  let { data, error } = await supabase
    .from("partners")
    .update(fullPatch)
    .eq("id", user.id)
    .select("*")
    .maybeSingle();

  if (error && isMissingSchemaColumnError(error)) {
    const retry = await supabase
      .from("partners")
      .update({
        partner_name: body.partnerName.trim(),
        contact_name: body.contactName.trim(),
        sector: body.sector.trim(),
        website_url: body.websiteUrl?.trim() || null,
        description: body.description?.trim() || null,
      })
      .eq("id", user.id)
      .select("*")
      .maybeSingle();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    return fail(event, 500, error.message);
  }
  if (!data) {
    return fail(event, 404, "Partner profile not found.");
  }

  return ok(mapPartnerRow(data));
});

