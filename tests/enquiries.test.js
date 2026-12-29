import { describe, expect, it, vi } from "vitest";
import {
  enquiryValues,
  listBookedDates,
  calendarLink,
  confirmationMessage,
  dateChange,
  depositFor,
  estimateDifference,
  phoneKey,
  reminderMessage,
  sameNumberEnquiries,
  stageOf,
  paymentPatch,
  paymentPreview,
  paymentStatusFor,
  paymentSummary,
  requestedDate,
  sameDateBookings,
  statusChange,
  studioReplyMessage,
  submitEnquiry,
  updateEnquiry,
} from "../src/lib/enquiries";
import { enquiryMessage, customerWhatsappLink } from "../src/lib/site";

const form = {
  name: " Aina Rahman ",
  phone: "012-345 6789",
  email: "Aina@Example.com",
  serviceType: "Combo Photo & Video",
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
    [{ serviceType: "" }, "Choose the service you need."],
    [{ serviceType: "Drone" }, "Choose the service you need."],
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
      p_service_type: "Combo Photo & Video",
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
    expect(text).toContain("Service: Combo Photo & Video");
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

  it("books with a shoot date, notes and payment", () => {
    expect(
      statusChange(enquiry, "booked", {
        shootDate: "2027-03-12",
        notes: " Full day ",
        totalPrice: "3500",
        received: 0,
        addPayment: "1000",
      }),
    ).toEqual({
      status: "booked",
      shoot_date: "2027-03-12",
      booking_notes: "Full day",
      total_price: 3500,
      deposit_paid: 1000,
      payment_status: "deposit",
    });
  });

  it("books without a price as unpaid", () => {
    expect(statusChange(enquiry, "booked", { shootDate: "2027-03-12" })).toMatchObject({
      total_price: null,
      deposit_paid: 0,
      payment_status: "unpaid",
    });
  });

  it("needs a shoot date to book", () => {
    expect(() => statusChange(enquiry, "booked", {})).toThrow("Choose the shoot date.");
  });

  it("completes only when fully paid", () => {
    const booked = { ...enquiry, status: "booked", payment_status: "deposit" };
    expect(() => statusChange(booked, "completed", { driveLink: "https://drive.google.com/x" })).toThrow(
      "Record the full payment",
    );
  });

  it("completes only with a Drive link", () => {
    const booked = { ...enquiry, status: "booked", payment_status: "paid" };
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

describe("one event date per enquiry (US05)", () => {
  it("reads the date the customer chose", () => {
    expect(requestedDate({ event_dates: "2027-03-12" })).toBe("2027-03-12");
  });

  it("reads the first date of older enquiries", () => {
    expect(requestedDate({ event_dates: "12 Mar 2027, 13 Mar 2027" })).toBe("2027-03-12");
    expect(requestedDate({ event_dates: "sometime in March" })).toBe("");
  });
});

describe("booking payments (US06, Sprint 4 auto status)", () => {
  it.each([
    [{ totalPrice: "abc" }, "total price as a number"],
    [{ totalPrice: "2000", addPayment: "abc" }, "payment as a number"],
    [{ addPayment: "300" }, "Enter the total price first."],
    [{ totalPrice: "2000", received: 300, addPayment: "2000" }, "Only RM 1,700 is left to pay."],
    [{ totalPrice: "200", received: 300 }, "cannot be less than the RM 300 already received"],
  ])("rejects %o", (details, message) => {
    expect(() => paymentPatch(details)).toThrow(message);
  });

  it("works out the status from the money, never from a choice", () => {
    expect(paymentPatch({ totalPrice: "2000" })).toEqual({ total_price: 2000, deposit_paid: 0, payment_status: "unpaid" });
    expect(paymentPatch({ totalPrice: "2000", addPayment: "300" })).toEqual({
      total_price: 2000,
      deposit_paid: 300,
      payment_status: "deposit",
    });
    expect(paymentPatch({ totalPrice: "2000", received: 300, addPayment: "700" }).deposit_paid).toBe(1000);
    expect(paymentPatch({ totalPrice: "2000", received: 300, addPayment: "1700" })).toEqual({
      total_price: 2000,
      deposit_paid: 2000,
      payment_status: "paid",
    });
  });

  it("previews what is left before saving", () => {
    expect(paymentPreview({ totalPrice: "2000", received: 300, addPayment: "1700" })).toMatchObject({
      remaining: 0,
      status: "paid",
      error: "",
    });
    expect(paymentPreview({ totalPrice: "2000", received: 300, addPayment: "5000" })).toMatchObject({
      received: 300,
      remaining: 1700,
      status: "deposit",
    });
    expect(paymentStatusFor(2000, 0)).toBe("unpaid");
  });

  it("knows the deposit for the chosen packages", () => {
    expect(depositFor({ packages: ["Photography: Akad + Sanding (RM 2,000)"] })).toBe(300);
    expect(depositFor({ packages: ["Photography: ThenFrame Deluxe (RM 2,800)", "Videography: Akad Nikah (RM 1,500)"] })).toBe(900);
    expect(depositFor({ packages: [] })).toBe(300);
  });

  it("works out what is received and what is still owed", () => {
    expect(paymentSummary({ total_price: 3500, deposit_paid: 1000, payment_status: "deposit" })).toEqual({
      total: 3500,
      received: 1000,
      balance: 2500,
    });
    expect(paymentSummary({ total_price: 3500, deposit_paid: 1000, payment_status: "paid" }).balance).toBe(0);
    expect(paymentSummary({ total_price: 3500, deposit_paid: 0, payment_status: "unpaid" }).balance).toBe(3500);
  });
});

describe("listBookedDates", () => {
  it("returns the booked days from the database function", async () => {
    const client = { rpc: vi.fn().mockResolvedValue({ data: [{ day: "2027-02-20" }, "2027-01-16"], error: null }) };
    expect(await listBookedDates(client)).toEqual(["2027-02-20", "2027-01-16"]);
    expect(client.rpc).toHaveBeenCalledWith("booked_dates");
  });

  it("returns no dates when the lookup fails", async () => {
    const failing = { rpc: vi.fn().mockResolvedValue({ data: null, error: new Error("x") }) };
    expect(await listBookedDates(failing)).toEqual([]);
    const throwing = { rpc: vi.fn().mockRejectedValue(new Error("offline")) };
    expect(await listBookedDates(throwing)).toEqual([]);
  });
});

describe("studio's first WhatsApp message (Sprint 4)", () => {
  it("repeats what the customer asked for", () => {
    const text = studioReplyMessage({
      name: "Aina Rahman",
      reference: "TF-0012",
      event_type: "Wedding",
      service_type: "Photography",
      event_dates: "2027-03-12",
      venue: "Johor Bahru",
      packages: ["Photography: Akad + Sanding (RM 2,000)"],
      add_ons: ["Album (RM 500)"],
      estimated_total: 2500,
    });
    expect(text).toContain("Hi Aina, thank you for your enquiry TF-0012 with ThenFrame.");
    expect(text).toContain("- Wedding (Photography)");
    expect(text).toContain("- Date: 2027-03-12");
    expect(text).toContain("- Photography: Akad + Sanding (RM 2,000)");
    expect(text).toContain("- Add-ons: Album (RM 500)");
    expect(text).toContain("- Estimated total: RM 2,500");
  });

  it("leaves out what the customer did not give", () => {
    const text = studioReplyMessage({ name: "", reference: "TF-0013", event_type: "Engagement", event_dates: "Sometime in May", packages: [] });
    expect(text).toContain("Hi there");
    expect(text).toContain("- Date: Sometime in May");
    expect(text).not.toContain("Estimated total");
    expect(text).not.toContain("Venue");
  });
});

describe("Sprint 4 booking page logic", () => {
  const booking = {
    id: "b1",
    name: "Aina Rahman",
    reference: "TF-0012",
    status: "booked",
    shoot_date: "2027-03-19",
    venue: "Johor Bahru",
    packages: ["Photography: Akad + Sanding (RM 2,000)"],
    total_price: 1800,
    deposit_paid: 300,
    payment_status: "deposit",
    price_note: "Returning customer, RM 200 off",
    estimated_total: 2000,
  };

  it("puts a booked shoot in the right stage", () => {
    expect(stageOf(booking)).toBe("waiting");
    expect(stageOf({ ...booking, payment_status: "paid" })).toBe("ready");
    expect(stageOf({ status: "new" })).toBe("new");
  });

  it("writes the confirmation with the agreed price only", () => {
    const text = confirmationMessage(booking);
    expect(text).toContain("Hi Aina, your ThenFrame booking is confirmed!");
    expect(text).toContain("Package: Akad + Sanding");
    expect(text).toContain("Total: RM 1,800");
    expect(text).toContain("Received: RM 300");
    expect(text).toContain("Balance: RM 1,500, due 7 days before the event");
    expect(text).toContain(calendarLink(booking));
    expect(text).not.toContain("Returning customer");
    expect(text).not.toContain("2,000");
  });

  it("reminds about the balance only when some is left", () => {
    expect(reminderMessage(booking)).toContain("balance of RM 1,500");
    expect(reminderMessage({ ...booking, deposit_paid: 1800, payment_status: "paid" })).not.toContain("balance");
  });

  it("makes an all-day calendar event for the shoot", () => {
    const url = new URL(calendarLink(booking));
    expect(url.searchParams.get("dates")).toBe("20270319/20270320");
    expect(url.searchParams.get("location")).toBe("Johor Bahru");
  });

  it("moves only the date of a booked shoot", () => {
    expect(dateChange(booking, "2027-03-26")).toEqual({ shoot_date: "2027-03-26" });
    expect(() => dateChange(booking, "2027-03-19")).toThrow("different date");
    expect(() => dateChange({ ...booking, status: "new" }, "2027-03-26")).toThrow("Only booked");
  });

  it("saves the price note and shows the difference from the estimate", () => {
    expect(paymentPatch({ totalPrice: "1800", priceNote: "  RM 200 off " }).price_note).toBe("RM 200 off");
    expect(paymentPatch({ totalPrice: "1800", priceNote: "" }).price_note).toBeNull();
    expect(paymentPatch({ totalPrice: "1800" })).not.toHaveProperty("price_note");
    expect(() => paymentPatch({ totalPrice: "1800", priceNote: "x".repeat(301) })).toThrow("under 300");
    expect(estimateDifference("1800", 2000)).toBe(-200);
    expect(estimateDifference("2300", 2000)).toBe(300);
    expect(estimateDifference("2000", 2000)).toBeNull();
    expect(estimateDifference("", 2000)).toBeNull();
  });

  it("finds other enquiries from the same number in any format", () => {
    expect(phoneKey("012-345 6789")).toBe("60123456789");
    const list = [{ id: "a", reference: "TF-1", phone: "012-345 6789" }, { id: "b", reference: "TF-2", phone: "+60 12-345 6789" }];
    expect(sameNumberEnquiries(list, list[0]).map((e) => e.reference)).toEqual(["TF-2"]);
  });
});
