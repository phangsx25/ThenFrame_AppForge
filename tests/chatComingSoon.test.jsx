import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ChatComingSoon from "../src/components/ChatComingSoon";

describe("Chat button placeholder", () => {
  it("opens a coming-soon note with a WhatsApp link and closes again", () => {
    render(<ChatComingSoon />);
    fireEvent.click(screen.getByRole("button", { name: "ThenFrame Assistant (coming soon)" }));
    expect(screen.getByRole("heading", { name: "Coming soon" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Message us on WhatsApp" })).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/"),
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("heading", { name: "Coming soon" })).not.toBeInTheDocument();
  });
});
