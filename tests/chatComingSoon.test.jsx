import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ChatComingSoon from "../src/components/ChatComingSoon";

describe("Floating chat or book button", () => {
  it("offers chat and booking, and the chat says coming soon", () => {
    render(<ChatComingSoon />);
    fireEvent.click(screen.getByRole("button", { name: "Chat or book" }));
    expect(screen.getByRole("link", { name: "Book now" })).toHaveAttribute("href", "#/contact");
    fireEvent.click(screen.getByRole("button", { name: "Chat with our assistant" }));
    expect(screen.getByRole("heading", { name: "Coming soon" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Message us on WhatsApp" })).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/"),
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("heading", { name: "Coming soon" })).not.toBeInTheDocument();
  });

  it("shows the choices on hover", () => {
    const { container } = render(<ChatComingSoon />);
    fireEvent.mouseEnter(container.querySelector(".tf-chat"));
    expect(screen.getByRole("link", { name: "Book now" })).toBeVisible();
    fireEvent.mouseLeave(container.querySelector(".tf-chat"));
    expect(screen.queryByRole("link", { name: "Book now" })).not.toBeInTheDocument();
  });
});
