import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ContactPage } from "../src/components/ContactPage";
import { DRAFT_KEY } from "../src/lib/enquiryDraft";

afterEach(() => localStorage.clear());

describe("contact form draft (US15)", () => {
  it("asks to continue an unfinished enquiry and fills the form back in", () => {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ form: { name: "Aina Rahman", venue: "Johor Bahru" }, addOns: [], chosen: [], savedAt: new Date().toISOString() }),
    );
    render(<ContactPage client={null} auth={{}} />);
    expect(screen.getByText(/You have an unfinished enquiry/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByLabelText(/Your name/)).toHaveValue("Aina Rahman");
    expect(screen.queryByText(/You have an unfinished enquiry/)).toBeNull();
  });

  it("starts empty and forgets the draft on Start new", () => {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ form: { name: "Aina Rahman" }, addOns: [], chosen: [], savedAt: new Date().toISOString() }),
    );
    render(<ContactPage client={null} auth={{}} />);
    fireEvent.click(screen.getByRole("button", { name: "Start new" }));
    expect(screen.getByLabelText(/Your name/)).toHaveValue("");
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
  });

  it("saves the form on this device while typing", () => {
    render(<ContactPage client={null} auth={{}} />);
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Mei Ling", name: "name" } });
    expect(JSON.parse(localStorage.getItem(DRAFT_KEY)).form.name).toBe("Mei Ling");
  });
});
