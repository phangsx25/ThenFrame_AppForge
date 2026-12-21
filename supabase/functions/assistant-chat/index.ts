import { createAssistantHandler } from "./handler.js";

// US09: public endpoint (no login), called from the website's chat window.
Deno.serve(createAssistantHandler({
  url: Deno.env.get("SUPABASE_URL"),
  serviceKey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
  geminiKey: Deno.env.get("GEMINI_API_KEY"),
  // Flash-Lite first (bigger free daily quota), the full Flash model as backup.
  models: ["gemini-3.1-flash-lite", "gemini-3.6-flash"],
}));
