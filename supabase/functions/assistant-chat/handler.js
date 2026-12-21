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
    "- Never write the studio's phone number. Whenever you suggest contacting the studio, set handoff to true:",
    "  the website then shows a 'Chat with the studio on WhatsApp' button under your reply.",
    "- If the visitor greets you (hi, hello, assalamualaikum, salam, selamat pagi), greet them back warmly in",
    "  the same language before answering. Reply to 'assalamualaikum' with 'Waalaikumsalam'.",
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

// Instant replies to a message that is only a greeting or a thank-you, so
// they work without Gemini and don't use the free quota.
const SALAM = /^(assalamu?['’]?alaikum|assalamualaikum|asalamualaikum|salam|ass?alamualaikum w[a-z. ]*)$/;
const MALAY_HI = /^(hai|helo|selamat (pagi|tengahari|tengah hari|petang|malam|sejahtera))$/;
const ENGLISH_HI = /^(hi|hii+|hello|helo|hey|heya|hiya|good (morning|afternoon|evening)|hi there|hello there)$/;
const MALAY_THANKS = /^(terima kasih|terima kasih banyak|tq|tqvm|ribuan terima kasih)$/;
const ENGLISH_THANKS = /^(thanks|thank you|thank you so much|thanks a lot|ty|thx)$/;
const OFFER_EN = "I'm the ThenFrame Assistant. Ask me about our packages, prices, add-ons or how to book.";
const OFFER_MS = "Saya pembantu ThenFrame. Tanya saya tentang pakej, harga, add-on atau cara membuat tempahan.";

export function quickReply(text) {
  const t = String(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}'’ ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/ (thenframe|admin|there|semua)$/, "");
  if (!t) return null;
  if (SALAM.test(t)) return `Waalaikumsalam! ${OFFER_MS}`;
  if (MALAY_HI.test(t)) return `Hai! ${OFFER_MS}`;
  if (ENGLISH_HI.test(t)) return `Hi there! ${OFFER_EN}`;
  if (MALAY_THANKS.test(t)) return "Sama-sama! Tanya lagi jika ada soalan tentang pakej atau tempahan.";
  if (ENGLISH_THANKS.test(t)) return "You're welcome! Ask me anytime about our packages or booking.";
  return null;
}

// The studio's WhatsApp number, written in any common way (+60 11-3318 5988,
// 011 3318 5988, 601133185988 …), optionally after "at" / "di".
const STUDIO_NUMBER = /\s*(?:\b(?:at|on|di|ke|melalui)\s+)?\(?\+?\s*(?:6\s*0|0)?\s*1\s*1[\s-]*3\s*3\s*1\s*8[\s-]*5\s*9\s*8\s*8\)?/gi;

// Keeps only safe values from the model's reply. If the reply mentions the
// studio's number, the number is taken out and the WhatsApp button is shown
// instead, so the visitor can tap straight through.
export function cleanReply(raw) {
  const input = raw && typeof raw === "object" ? raw : {};
  let reply = typeof input.reply === "string" ? input.reply.trim().slice(0, 1200) : "";
  const mentionsNumber = reply.search(STUDIO_NUMBER) !== -1;
  STUDIO_NUMBER.lastIndex = 0;
  if (mentionsNumber) {
    reply = reply.replace(STUDIO_NUMBER, "").replace(/[ \t]+([.,!?])/g, "$1").replace(/[ \t]{2,}/g, " ").trim();
  }
  return {
    reply: reply || "Sorry, I'm not sure about that. The studio can help you on WhatsApp.",
    handoff: Boolean(input.handoff) || mentionsNumber || !reply,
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
  // Tried in order: if one is busy, out of free quota or unavailable, the
  // next one answers.
  models = [model],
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

    const quick = quickReply(messages[messages.length - 1].text);
    if (quick) return reply(200, { reply: quick, handoff: false });

    const asService = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" };
    const question = redact(messages[messages.length - 1].text.trim());
    const log = (row) =>
      fetchImpl(`${url}/rest/v1/ai_runs`, {
        method: "POST",
        headers: asService,
        body: JSON.stringify({ kind: "chat", model: models[0], created_by: null, request_summary: question.slice(0, 300), ...row }),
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
    let used = null;
    const failures = [];
    let lastError = null;
    for (const name of models) {
      try {
        raw = await callGemini({
          fetchImpl,
          key: geminiKey,
          model: name,
          systemText: buildInstruction(),
          contents,
          temperature: 0.2,
          timeoutMs: models.length > 1 ? 30000 : 45000,
        });
        used = name;
        break;
      } catch (error) {
        lastError = error;
        failures.push(`${name}: ${error.message}`);
      }
    }
    if (!used) {
      await log({ error: failures.join(" | ").slice(0, 300) });
      if (lastError?.kind === "busy")
        return reply(429, { error: "The assistant is busy right now. Please try again later or message the studio on WhatsApp." });
      return reply(502, { error: "Sorry, I couldn't answer just now. Please try again or message the studio on WhatsApp." });
    }

    const answer = cleanReply(raw);
    await log({ model: used, suggestion: { handoff: answer.handoff, ...(failures.length ? { fallback: failures } : {}) } });
    return reply(200, answer);
  };
}
