// Nuxt 3 configured strictly as a Headless REST API Backend (Nitro Server Engine)
export default defineNuxtConfig({
  compatibilityDate: "2025-02-01",
  pages: false,
  devtools: { enabled: false },
  telemetry: false,
  runtimeConfig: {
    supabaseUrl: process.env.SUPABASE_URL || "",
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
    frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
    idfyAccountId: process.env.IDFY_ACCOUNT_ID || "",
    idfyApiKey: process.env.IDFY_API_KEY || "",
    idfyBaseUrl: process.env.IDFY_BASE_URL || "https://eve.idfy.com",
  },
  nitro: {
    preset: process.env.VERCEL ? "vercel" : undefined,
    routeRules: {
      "/api/**": {
        cors: true,
        headers: {
          "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
        },
      },
    },
  },
});

