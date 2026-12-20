import { callGemini } from "./gemini.js";
import { PACKAGE_INFO, STUDIO_FAQ } from "./knowledge.js";

// US09: the public ThenFrame Assistant. It answers only from the studio FAQ
// and the package list on the website, in English or Malay, and hands
// anything else to the studio on WhatsApp. Every question is logged in
// ai_runs (without personal details) as AI usage evidence.

const allowedOrigin = (origin) =>
  origin === "https://then-frame-app-forge.vercel.app" ||
  origin === "https://thenframestudio.com" ||
  origin === "https://www.thenframestudio.com" ||
  /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) ||
  /^https:\/\/then-frame-app-forge-[a-z0-9-]+-phangsx25\.vercel\.app$/.test(origin);

export const MAX_MESSAGES = 12;
export const MAX_MESSAGE_CHARS = 800;
const BUSY = "The assistant is resting right now. Please message the studio on WhatsApp.";

export function buildInstruction() {
  return [
    "You are the ThenFrame Assistant on the website of ThenFrame, a Malaysian wedding photography studio.",
    "You answer common questions about the studio's packages, prices, services, add-ons and how to book.",
    "",
    "RULES",
    "- Answer ONLY from the STUDIO FAQ and PACKAGES below. Quote prices exactly as written.",
    "- If the answer is not written below, or you are not sure, say so briefly and set handoff to true.",
    "  Never invent a price, discount, date, availability or promise.",
    "- You cannot check whether a date is free, take bookings or take payments: hand these to the studio.",
    "- Reply in the same language as the visitor's last message (English or Malay). Keep it short:",
    "  at most 100 words, warm and simple. Use plain text, no markdown.",
    "- Never ask for names, phone numbers, emails or other personal details. If the visitor shares them,",
    "  do not repeat them.",
    "- Politely decline unrelated questions (homework, coding, other businesses) and steer back to the studio.",
    "",
    "STUDIO FAQ",
    STUDIO_FAQ.trim(),
    "",
    "PACKAGES",
    PACKAGE_INFO,
    "",
    'Reply with JSON only: {"reply": string, "handoff": boolean}',
  ].join("\n");
}

// Keeps only safe values from the model's reply.
export function cleanReply(raw) {
  const input = raw && typeof raw === "object" ? raw : {};
  const reply = typeof input.reply === "string" ? input.reply.trim().slice(0, 1200) : "";
  return {
    reply: reply || "Sorry, I'm not sure about that. The studio can help you on WhatsApp.",
    handoff: Boolean(input.handoff) || !reply,
  };
}

export function validMessages(messages) {
  if (!Array.isArray(messages) || !messages.length || messages.length > MAX_MESSAGES) return false;
  if (messages[messages.length - 1]?.role !== "user") return false;
  return messages.every(
    (m) =>
      (m?.role === "user" || m?.role === "assistant") &&
      typeof m.text === "string" &&
      m.text.trim().length > 0 &&
      m.text.length <= MAX_MESSAGE_CHARS * (m.role === "assistant" ? 2 : 1),
  );
}

// Phone numbers and emails are blanked out before a question is logged.
export function redact(text) {
  return String(text)
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]")
    .replace(/\+?\d[\d\s-]{7,}\d/g, "[phone]");
}

export function createAssistantHandler({
  url,
  serviceKey,
  geminiKey,
  model = "gemini-3.6-flash",
  dailyLimit = 300,
  fetchImpl = fetch,
  now = () => new Date(),
}) {
  return async (request) => {
    const origin = request.headers.get("Origin") || "";
    const headers = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
    if (origin && allowedOrigin(origin)) headers["Access-Control-Allow-Origin"] = origin;
    const reply = (status, body) => new Response(JSON.stringify(body), { status, headers });
    if (origin && !allowedOrigin(origin)) return reply(403, { error: "Origin not allowed." });
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          ...headers,
          "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
        },
      });
    }
    if (request.method !== "POST") return reply(405, { error: "Method not allowed." });
    if (!url || !serviceKey || !geminiKey) return reply(503, { error: BUSY });

    let input;
    try {
      const body = await request.text();
      if (body.length > MAX_MESSAGES * MAX_MESSAGE_CHARS * 3) return reply(413, { error: "That message is too long." });
      input = JSON.parse(body);
    } catch {
      return reply(400, { error: "Invalid request." });
    }
    const messages = input?.messages;
    if (!validMessages(messages))
      return reply(400, { error: `Please keep each message under ${MAX_MESSAGE_CHARS} characters.` });

    const asService = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" };
    const question = redact(messages[messages.length - 1].text.trim());
    const log = (row) =>
      fetchImpl(`${url}/rest/v1/ai_runs`, {
        method: "POST",
        headers: asService,
        body: JSON.stringify({ kind: "chat", model, created_by: null, request_summary: question.slice(0, 300), ...row }),
        signal: AbortSignal.timeout(10000),
      }).catch(() => {});

    // Daily limit across all visitors, so the free Gemini quota is not used up.
    try {
      const today = new Date(now());
      today.setUTCHours(0, 0, 0, 0);
      const used = await fetchImpl(
        `${url}/rest/v1/ai_runs?kind=eq.chat&created_at=gte.${today.toISOString()}&select=id`,
        { headers: { ...asService, Prefer: "count=exact", Range: "0-0" }, signal: AbortSignal.timeout(10000) },
      );
      const count = Number((used.headers.get("content-range") || "").split("/")[1] || 0);
      if (count >= dailyLimit)
        return reply(429, { error: "The assistant has answered a lot today. Please message the studio on WhatsApp." });
    } catch {
      return reply(503, { error: BUSY });
    }

    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.text }],
    }));
    let raw;
    try {
      raw = await callGemini({
        fetchImpl,
        key: geminiKey,
        model,
        systemText: buildInstruction(),
        contents,
        temperature: 0.2,
        timeoutMs: 45000,
      });
    } catch (error) {
      await log({ error: String(error.message).slice(0, 300) });
      if (error.kind === "busy")
        return reply(429, { error: "The assistant is busy right now. Please try again later or message the studio on WhatsApp." });
      return reply(502, { error: "Sorry, I couldn't answer just now. Please try again or message the studio on WhatsApp." });
    }

    const answer = cleanReply(raw);
    await log({ suggestion: { handoff: answer.handoff } });
    return reply(200, answer);
  };
}
