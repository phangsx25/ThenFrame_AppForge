// US09: talks to the "assistant-chat" Edge Function. The Gemini key stays on
// the server; the website only sends the recent conversation text.
export const MAX_CHAT_MESSAGES = 12;
export const MAX_CHAT_CHARS = 800;
export const QUESTIONS_PER_VISIT = 15;

export function chatHistory(messages) {
  const recent = messages
    .filter((m) => m.text && !m.welcome && !m.failed && (m.role === "user" || m.role === "assistant"))
    .slice(-MAX_CHAT_MESSAGES)
    .map((m) => ({ role: m.role, text: m.text.slice(0, m.role === "user" ? MAX_CHAT_CHARS : MAX_CHAT_CHARS * 2) }));
  while (recent.length && recent[0].role !== "user") recent.shift();
  return recent;
}

// Returns { reply, handoff }, or throws an Error with a message to show.
export async function askAssistant(client, messages) {
  const { data, error } = await client.functions.invoke("assistant-chat", {
    body: { messages: chatHistory(messages) },
  });
  if (error) {
    let message = "Sorry, I couldn't answer just now. Please try again or message the studio on WhatsApp.";
    try {
      const detail = await error.context?.json?.();
      if (detail?.error) message = detail.error;
    } catch {
      // keep the default message
    }
    throw new Error(message);
  }
  if (!data || typeof data.reply !== "string") throw new Error("Sorry, I couldn't answer just now.");
  return data;
}
