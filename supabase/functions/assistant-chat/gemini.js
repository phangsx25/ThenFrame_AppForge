// One Gemini generateContent call that returns parsed JSON, or a short reason
// why it failed (kept in ai_runs.error).

export class GeminiError extends Error {
  constructor(kind, detail) {
    super(detail);
    this.kind = kind; // "busy" | "timeout" | "http" | "unreadable"
  }
}

// Pulls the JSON object out of the model's text, ignoring "thought" parts and
// any ```json fences.
export function readJson(data) {
  const text = (data?.candidates?.[0]?.content?.parts || [])
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text)
    .join("")
    .trim();
  const unfenced = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  try {
    return JSON.parse(unfenced);
  } catch {
    const start = unfenced.indexOf("{");
    const end = unfenced.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(unfenced.slice(start, end + 1));
      } catch {
        /* fall through */
      }
    }
    const finish = data?.candidates?.[0]?.finishReason || data?.promptFeedback?.blockReason || "";
    throw new GeminiError("unreadable", `Reply was not JSON${finish ? ` (${finish})` : ""}: ${text.slice(0, 120) || "empty"}`);
  }
}

export async function callGemini({ fetchImpl, key, model, systemText, contents, temperature, timeoutMs = 110000 }) {
  const send = (thinking) =>
    fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemText }] },
        contents,
        generationConfig: {
          responseMimeType: "application/json",
          temperature,
          // Short thinking keeps answers fast; dropped if the model rejects it.
          ...(thinking ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
        },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  const started = Date.now();
  let res;
  try {
    res = await send(true);
    if (res.status === 400) {
      const detail = await res.clone().text().catch(() => "");
      if (/thinking/i.test(detail)) res = await send(false);
    }
  } catch (error) {
    if (error?.name === "TimeoutError" || error?.name === "AbortError")
      throw new GeminiError("timeout", `Gemini did not answer within ${Math.round((Date.now() - started) / 1000)}s`);
    throw new GeminiError("http", `Could not reach Gemini: ${String(error?.message || error).slice(0, 120)}`);
  }
  if (res.status === 429) throw new GeminiError("busy", "Gemini free-tier limit reached");
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    let message = detail;
    try {
      message = JSON.parse(detail)?.error?.message || detail;
    } catch {
      /* keep the raw text */
    }
    throw new GeminiError("http", `Gemini HTTP ${res.status}: ${String(message).slice(0, 160)}`);
  }
  return readJson(await res.json());
}
