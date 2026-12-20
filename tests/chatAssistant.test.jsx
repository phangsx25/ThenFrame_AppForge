import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import ChatAssistant from "../src/components/ChatAssistant";
import { chatHistory, QUESTIONS_PER_VISIT } from "../src/lib/assistant";

function client(result) {
  const invoke = vi.fn(async () => result);
  return { functions: { invoke }, invoke };
}

function openChat() {
  fireEvent.click(screen.getByRole("button", { name: "Chat or book" }));
  fireEvent.click(screen.getByRole("button", { name: "Chat with our assistant" }));
}

describe("ThenFrame Assistant (US09)", () => {
  it("offers chat and booking from the floating button (AC1)", () => {
    render(<ChatAssistant client={client({ data: null, error: null })} />);
    fireEvent.click(screen.getByRole("button", { name: "Chat or book" }));
    expect(screen.getByRole("link", { name: "Book now" })).toHaveAttribute("href", "#/contact");
    fireEvent.click(screen.getByRole("button", { name: "Chat with our assistant" }));
    expect(screen.getByRole("dialog", { name: "ThenFrame Assistant" })).toBeVisible();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("answers a question (AC2)", async () => {
    const c = client({ data: { reply: "Akad is RM1,200.", handoff: false }, error: null });
    render(<ChatAssistant client={c} />);
    openChat();
    fireEvent.click(screen.getByRole("button", { name: "Berapa harga pakej Akad?" }));
    expect(await screen.findByText("Akad is RM1,200.")).toBeInTheDocument();
    expect(c.invoke).toHaveBeenCalledWith("assistant-chat", {
      body: { messages: [{ role: "user", text: "Berapa harga pakej Akad?" }] },
    });
    expect(screen.queryByRole("link", { name: /WhatsApp/ })).toBeNull();
  });

  it("shows the WhatsApp button when it is not sure (AC3)", async () => {
    render(<ChatAssistant client={client({ data: { reply: "I'm not sure.", handoff: true }, error: null })} />);
    openChat();
    fireEvent.change(screen.getByLabelText("Your message"), { target: { value: "Is 3 May free?" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    const link = await screen.findByRole("link", { name: /Chat with the studio on WhatsApp/ });
    expect(link.getAttribute("href")).toContain(encodeURIComponent("Is 3 May free?"));
  });

  it("explains when the assistant is unavailable (AC5)", async () => {
    const error = { context: { json: async () => ({ error: "The assistant is resting right now." }) } };
    render(<ChatAssistant client={client({ data: null, error })} />);
    openChat();
    fireEvent.click(screen.getByRole("button", { name: "How do I book a date?" }));
    expect(await screen.findByText("The assistant is resting right now.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Chat with the studio on WhatsApp/ })).toBeInTheDocument();
  });

  it("asks the visitor to continue on WhatsApp after too many questions (AC6)", async () => {
    const c = client({ data: { reply: "Sure.", handoff: false }, error: null });
    render(<ChatAssistant client={c} />);
    openChat();
    for (let i = 0; i <= QUESTIONS_PER_VISIT; i += 1) {
      fireEvent.change(screen.getByLabelText("Your message"), { target: { value: `Question ${i}` } });
      await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send" })));
    }
    expect(c.invoke).toHaveBeenCalledTimes(QUESTIONS_PER_VISIT);
    expect(screen.getByText(/continue with the studio on WhatsApp/)).toBeInTheDocument();
  });

  it("sends only recent text messages, starting with the visitor", () => {
    const history = chatHistory([
      { role: "assistant", text: "Hi", welcome: true },
      { role: "user", text: "Q1" },
      { role: "assistant", text: "Oops", failed: true },
      { role: "assistant", text: "A1" },
    ]);
    expect(history).toEqual([
      { role: "user", text: "Q1" },
      { role: "assistant", text: "A1" },
    ]);
  });
});

describe("ChatAssistant terms", () => {
  it("shows what the assistant is for, what it can't do and the terms of use", async () => {
    const { default: ChatAssistant } = await import("../src/components/ChatAssistant.jsx");
    const { render, screen, fireEvent } = await import("@testing-library/react");
    render(<ChatAssistant client={{ functions: { invoke: async () => ({ data: null, error: null }) } }} />);
    fireEvent.mouseEnter(document.querySelector(".tf-chat"));
    fireEvent.click(screen.getByRole("button", { name: /chat with our assistant/i }));
    expect(screen.getByText(/About this assistant/)).toBeInTheDocument();
    expect(screen.getByText(/can't check whether a date is free/)).toBeInTheDocument();
    expect(screen.getByText(/can make mistakes/)).toBeInTheDocument();
    expect(screen.getByText(/sent to Google Gemini/)).toBeInTheDocument();
  });
});
