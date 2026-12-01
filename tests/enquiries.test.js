import { describe, expect, it, vi } from "vitest";
import {
  enquiryValues,
  sameDateBookings,
  statusChange,
  submitEnquiry,
  updateEnquiry,
} from "../src/lib/enquiries";
import { enquiryMessage, customerWhatsappLink } from "../src/lib/site";

const form = {
  name: " Aina Rahman ",
  phone: "012-345 6789",
  email: "Aina@Example.com",
  eventType: "Wedding",
  date: "12 March 2027",
  venue: "Shah Alam",
  heard: "Instagram / Instagram Ads",
  message: "Outdoor reception",
};

describe("booking enquiry form (US05)", () => {
  it("trims and lower-cases the details", () => {
    const v = enquiryValues(form);
    expect(v.name).toBe("Aina Rahman");
    expect(v.email).toBe("aina@example.com");
  });

  it.each([
    [{ name: "" }, "Enter your name."],
    [{ phone: "12" }, "Enter a phone number with at least 7 digits."],
    [{ email: "not-an-email" }, "Enter a valid email address."],
    [{ eventType: "" }, "Choose your event type."],
    [{ date: "" }, "Enter the date of your event."],
    [{ venue: "" }, "Enter the venue."],
    [{ heard: "" }, "Tell us how you heard about us."],
  ])("rejects missing or invalid fields %o", (change, message) => {
    expect(() => enquiryValues({ ...form, ...change })).toThrow(message);
  });

  it("saves through submit_enquiry and returns the reference", async () => {
    const client = { rpc: vi.fn().mockResolvedValue({ data: "TF-0012", error: null }) };
    await expect(submitEnquiry(client, form, ["a1", "a2"])).resolves.toBe("TF-0012");
    expect(client.rpc).toHaveBeenCalledWith("submit_enquiry", expect.objectContaining({
      p_name: "Aina Rahman",
      p_event_dates: "12 March 2027",
      p_reference_albums: ["a1", "a2"],
    }));
  });

  it("refuses an abusive number of reference albums before saving", async () => {
    const client = { rpc: vi.fn() };
    const many = Array.from({ length: 21 }, (_, i) => String(i));
    await expect(submitEnquiry(client, form, many)).rejects.toThrow("at most 20");
    expect(client.rpc).not.toHaveBeenCalled();
  });

  it("puts the reference and album links in the WhatsApp message", () => {
    const text = enquiryMessage(form, "TF-0012", [{ id: "abc", title: "Reception – Sarah & Danial" }]);
    expect(text).toContain("Reference: TF-0012");
    expect(text).toContain("Albums I like:");
    expect(text).toContain("1. Reception – Sarah & Danial: ");
    expect(text).toContain("#/portfolio/abc");
  });

  it("opens WhatsApp with a Malaysian local number", () => {
    expect(customerWhatsappLink("012-345 6789", "Hi")).toBe("https://wa.me/60123456789?text=Hi");
  });
});

describe("enquiry status (US06)", () => {
  const enquiry = { id: "e1", status: "new" };

  it("books with a shoot date and notes", () => {
    expect(statusChange(enquiry, "booked", { shootDate: "2027-03-12", notes: " Full day " })).toEqual({
      status: "booked",
      shoot_date: "2027-03-12",
      booking_notes: "Full day",
    });
  });

  it("needs a shoot date to book", () => {
    expect(() => statusChange(enquiry, "booked", {})).toThrow("Choose the shoot date.");
  });

  it("completes only with a Drive link", () => {
    const booked = { ...enquiry, status: "booked" };
    expect(() => statusChange(booked, "completed", { driveLink: "drive" })).toThrow("Google Drive link");
    expect(statusChange(booked, "completed", { driveLink: "https://drive.google.com/x" })).toEqual({
      status: "completed",
      drive_link: "https://drive.google.com/x",
    });
  });

  it("blocks skipping steps", () => {
    expect(() => statusChange(enquiry, "completed", {})).toThrow("cannot move from New to Completed");
    expect(() => statusChange({ status: "completed" }, "new")).toThrow();
  });

  it("warns about other bookings on the same date", () => {
    const list = [
      { id: "a", status: "booked", shoot_date: "2027-03-12" },
      { id: "b", status: "new", shoot_date: null },
      { id: "c", status: "completed", shoot_date: "2027-03-12" },
    ];
    expect(sameDateBookings(list, { id: "x" }, "2027-03-12").map((e) => e.id)).toEqual(["a", "c"]);
    expect(sameDateBookings(list, { id: "x" }, "2027-03-13")).toEqual([]);
  });

  it("saves the status change for that enquiry only", async () => {
    const single = vi.fn().mockResolvedValue({ data: { id: "e1", status: "declined" }, error: null });
    const eq = vi.fn(() => ({ select: () => ({ single }) }));
    const update = vi.fn(() => ({ eq }));
    const client = { from: vi.fn(() => ({ update })) };
    await updateEnquiry(client, enquiry, "declined");
    expect(client.from).toHaveBeenCalledWith("enquiries");
    expect(update).toHaveBeenCalledWith({ status: "declined" });
    expect(eq).toHaveBeenCalledWith("id", "e1");
  });
});
