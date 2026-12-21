import { describe, expect, it, vi } from "vitest";
import {
  buildInstruction,
  cleanReply,
  createAssistantHandler,
  redact,
  validMessages,
} from "../supabase/functions/assistant-chat/handler.js";
import * as serverPackages from "../supabase/functions/assistant-chat/packages.js";
import * as sitePackages from "../src/lib/packages.js";

const ORIGIN = "https://then-frame-app-forge.vercel.app";

function request(body, { origin = ORIGIN, method = "POST" } = {}) {
  return new Request("https://x.supabase.co/functions/v1/assistant-chat", {
    method,
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: method === "POST" ? JSON.stringify(body) : undefined,
  });
}

function gemini(json) {
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(json) }] } }] }), {
    status: 200,
  });
}

function fakeFetch({ used = 0, answer = { reply: "Akad is RM1,200.", handoff: false }, geminiStatus = 200 } = {}) {
  const logs = [];
  const fn = vi.fn(async (url, init = {}) => {
    if (String(url).includes("/rest/v1/ai_runs") && init.method === "POST") {
      logs.push(JSON.parse(init.body));
      return new Response(null, { status: 201 });
    }
    if (String(url).includes("/rest/v1/ai_runs")) return new Response("[]", { headers: { "content-range": `0-0/${used}` } });
    if (geminiStatus !== 200) return new Response("busy", { status: geminiStatus });
    return gemini(answer);
  });
  fn.logs = logs;
  return fn;
}

const handler = (fetchImpl, extra = {}) =>
  createAssistantHandler({ url: "https://x.supabase.co", serviceKey: "service", geminiKey: "key", fetchImpl, ...extra });
const ask = (text) => ({ messages: [{ role: "user", text }] });

describe("assistant-chat Edge Function (US09)", () => {
  it("answers from the FAQ and logs the question without personal details", async () => {
    const fetchImpl = fakeFetch();
    const res = await handler(fetchImpl)(request(ask("How much is Akad? call me 012-345 6789")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ reply: "Akad is RM1,200.", handoff: false });
    expect(fetchImpl.logs[0].request_summary).toBe("How much is Akad? call me [phone]");
    expect(fetchImpl.logs[0].request_summary).not.toMatch(/012/);
  });

  it("grounds the model on the FAQ and the website's package prices (AC2, AC3)", () => {
    const text = buildInstruction();
    expect(text).toContain("Answer ONLY from the STUDIO FAQ and PACKAGES");
    expect(text).toContain("Never invent a price");
    expect(text).toContain("Akad: RM1,200");
    expect(text).toContain("Malay");
    expect(text).toMatch(/Never ask for names, phone numbers, emails/);
  });

  it("keeps the server's package copy identical to the website's", () => {
    for (const name of ["PHOTO_PACKAGES", "VIDEO_PACKAGES", "ADD_ONS", "TERMS", "PHOTO_EXTRAS", "VIDEO_EXTRAS"])
      expect(serverPackages[name]).toEqual(sitePackages[name]);
  });

  it("hands over when the model returns nothing useful", () => {
    expect(cleanReply({})).toEqual({ reply: expect.stringMatching(/WhatsApp/), handoff: true });
    expect(cleanReply({ reply: "Yes", handoff: "yes" }).handoff).toBe(true);
  });

  it("refuses other websites, bad messages and other methods", async () => {
    expect((await handler(fakeFetch())(request(ask("hi"), { origin: "https://evil.example" }))).status).toBe(403);
    expect((await handler(fakeFetch())(request({ messages: [] }))).status).toBe(400);
    expect((await handler(fakeFetch())(request(ask("x".repeat(801))))).status).toBe(400);
    expect((await handler(fakeFetch())(request(null, { method: "GET" }))).status).toBe(405);
    expect(validMessages([{ role: "assistant", text: "hi" }])).toBe(false);
  });

  it("stops after the daily limit (AC6)", async () => {
    const res = await handler(fakeFetch({ used: 300 }))(request(ask("How much is Akad?")));
    expect(res.status).toBe(429);
    expect((await res.json()).error).toMatch(/WhatsApp/);
  });

  it("explains when Gemini is busy or the key is missing (AC5)", async () => {
    const fetchImpl = fakeFetch({ geminiStatus: 429 });
    const busy = await handler(fetchImpl)(request(ask("How much is Akad?")));
    expect(busy.status).toBe(429);
    expect(fetchImpl.logs[0].error).toMatch(/limit/);
    const missing = await handler(fakeFetch(), { geminiKey: "" })(request(ask("How much is Akad?")));
    expect(missing.status).toBe(503);
  });

  it("blanks emails and phone numbers", () => {
    expect(redact("mail a@b.com or +60 12-345 6789")).toBe("mail [email] or [phone]");
  });
});

describe("assistant greetings", () => {
  it("answers greetings and thanks instantly in the visitor's language", async () => {
    const { quickReply } = await import("../supabase/functions/assistant-chat/handler.js");
    expect(quickReply("Assalamualaikum")).toMatch(/^Waalaikumsalam!/);
    expect(quickReply("salam")).toMatch(/^Waalaikumsalam!/);
    expect(quickReply("Selamat pagi!")).toMatch(/pembantu ThenFrame/);
    expect(quickReply("Hi")).toMatch(/^Hi there!/);
    expect(quickReply("hello there 👋")).toMatch(/^Hi there!/);
    expect(quickReply("Terima kasih!")).toMatch(/^Sama-sama/);
    expect(quickReply("Thank you")).toMatch(/^You're welcome/);
    expect(quickReply("Hi, how much is Akad?")).toBeNull();
    expect(quickReply("Berapa harga pakej Akad?")).toBeNull();
  });

  it("does not call Gemini for a greeting", async () => {
    const { createAssistantHandler } = await import("../supabase/functions/assistant-chat/handler.js");
    let calls = 0;
    const handler = createAssistantHandler({ url: "https://x.supabase.co", serviceKey: "s", geminiKey: "g", fetchImpl: async () => { calls += 1; return new Response("{}"); } });
    const res = await handler(new Request("https://f/assistant-chat", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", text: "Assalamualaikum" }] }) }));
    expect(res.status).toBe(200);
    expect((await res.json()).reply).toMatch(/^Waalaikumsalam!/);
    expect(calls).toBe(0);
  });
});

describe("assistant backup model", () => {
  it("uses the backup model when the first one is out of free quota", async () => {
    const { createAssistantHandler } = await import("../supabase/functions/assistant-chat/handler.js");
    const asked = [];
    let logged = null;
    const fetchImpl = async (url, init = {}) => {
      if (String(url).includes("generativelanguage")) {
        const name = String(url).match(/models\/([^:]+):/)[1];
        asked.push(name);
        if (name === "lite") return new Response("{}", { status: 429 });
        return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"reply":"RM1,200","handoff":false}' }] } }] }), { status: 200 });
      }
      if (init.method === "POST") logged = JSON.parse(init.body);
      return new Response("[]", { status: 200, headers: { "content-range": "0-0/0" } });
    };
    const handler = createAssistantHandler({ url: "https://x.supabase.co", serviceKey: "s", geminiKey: "g", models: ["lite", "flash"], fetchImpl });
    const res = await handler(new Request("https://f/assistant-chat", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", text: "How much is Akad?" }] }) }));
    expect(res.status).toBe(200);
    expect((await res.json()).reply).toBe("RM1,200");
    expect(asked).toEqual(["lite", "flash"]);
    expect(logged.model).toBe("flash");
  });
});

describe("assistant WhatsApp button instead of the number", () => {
  it("takes the studio number out of a reply and shows the WhatsApp button", async () => {
    const { cleanReply } = await import("../supabase/functions/assistant-chat/handler.js");
    const en = cleanReply({ reply: "Please contact us on WhatsApp at +60 11-3318 5988 for more details.", handoff: false });
    expect(en.reply).toBe("Please contact us on WhatsApp for more details.");
    expect(en.handoff).toBe(true);
    const ms = cleanReply({ reply: "Sila hubungi kami di WhatsApp +60 11-3318 5988 untuk perbincangan lanjut.", handoff: false });
    expect(ms.reply).toBe("Sila hubungi kami di WhatsApp untuk perbincangan lanjut.");
    expect(ms.handoff).toBe(true);
    expect(cleanReply({ reply: "Akad is RM1,200.", handoff: false })).toEqual({ reply: "Akad is RM1,200.", handoff: false });
  });
});
