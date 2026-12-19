import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Client-side Supabase Auth ONLY.
// All database reads and writes go strictly through the Nuxt 3 REST API (/api/v1/...).
let client: SupabaseClient | null = null;

export function isSupabaseAuthConfigured(): boolean {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  return Boolean(url && key && !url.includes("your-project-id"));
}

export function getSupabaseAuthClient(): SupabaseClient | null {
  if (!isSupabaseAuthConfigured()) return null;

  if (!client) {
    client = createClient(
      import.meta.env.VITE_SUPABASE_URL as string,
      import.meta.env.VITE_SUPABASE_ANON_KEY as string
    );
  }
  return client;
}

export async function getBearerToken(): Promise<string | null> {
  const supabase = getSupabaseAuthClient();
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      return data.session.access_token;
    }
  }
  return localStorage.getItem("gi_token");
}

