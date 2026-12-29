import { describe, expect, it, vi } from "vitest";
import {
  enquiryValues,
  listBookedDates,
  confirmEnquirySent,
  depositFor,
  pendingHoursLeft,
  phoneKey,
  sameNumberEnquiries,
  paymentPatch,
  paymentPreview,
  paymentStatusFor,
  paymentSummary,
  requestedDate,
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

describe("waiting for WhatsApp (Sprint 4 defect fix)", () => {
  it("compares phone numbers in one format", () => {
    expect(phoneKey("012-345 6789")).toBe("60123456789");
    expect(phoneKey("+60 12-345 6789")).toBe("60123456789");
    expect(phoneKey("60123456789")).toBe("60123456789");
  });

  it("finds other enquiries from the same number", () => {
    const list = [
      { id: "a", reference: "TF-0001", phone: "012-345 6789" },
      { id: "b", reference: "TF-0002", phone: "+60123456789" },
      { id: "c", reference: "TF-0003", phone: "0198887777" },
    ];
    expect(sameNumberEnquiries(list, list[0]).map((e) => e.reference)).toEqual(["TF-0002"]);
    expect(sameNumberEnquiries(list, list[2])).toEqual([]);
  });

  it("counts down the 48 hours before an unconfirmed enquiry is removed", () => {
    const sent = { created_at: "2026-12-30T00:00:00Z" };
    expect(pendingHoursLeft(sent, new Date("2026-12-30T00:30:00Z"))).toBe(48);
    expect(pendingHoursLeft(sent, new Date("2026-12-31T23:00:00Z"))).toBe(1);
    expect(pendingHoursLeft(sent, new Date("2027-01-02T00:00:00Z"))).toBe(0);
  });

  it("lets only the studio move a waiting enquiry to New", () => {
    expect(statusChange({ status: "pending" }, "new")).toEqual({ status: "new", shoot_date: null });
    expect(() => statusChange({ status: "pending" }, "booked", { shootDate: "2027-03-12" })).toThrow();
  });

  it("confirms with the reference and the same phone number", async () => {
    const client = { rpc: vi.fn().mockResolvedValue({ data: true, error: null }) };
    await confirmEnquirySent(client, "TF-0012", "012-345 6789");
    expect(client.rpc).toHaveBeenCalledWith("confirm_enquiry_sent", { p_reference: "TF-0012", p_phone: "012-345 6789" });
    client.rpc.mockResolvedValue({ data: false, error: null });
    await expect(confirmEnquirySent(client, "TF-0012", "0111")).rejects.toThrow("could not find this enquiry");
  });
});
