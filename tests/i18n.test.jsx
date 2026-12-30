import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { getLang, setEnglishOnly, setLang, t } from "../src/lib/i18n";
import { MS } from "../src/lib/i18n-ms";
import { enquiryMessage } from "../src/lib/site";
import { Header } from "../src/components/Layout";
import { Footer } from "../src/components/UI";
import { PackagesPage } from "../src/components/PublicPages";

vi.mock("../src/lib/motion", () => ({ useScrollReveal: () => {}, useHorizontalGallery: () => {} }));

afterEach(() => {
  act(() => setLang("en"));
  window.localStorage.clear();
});

const form = {
  name: "Aina", phone: "0123456789", email: "a@b.my", serviceType: "Photography",
  eventType: "Wedding", date: "2027-03-13", venue: "Kota Bharu", heard: "Friend referral", message: "",
};

describe("English / BM language toggle (US14)", () => {
  it("shows English on a first visit (AC03)", () => {
    expect(getLang()).toBe("en");
    render(<Header auth={{}} />);
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("link", { name: "Portfolio" })).toBeInTheDocument();
  });

  it("switches menus and buttons to BM and back (AC01)", () => {
    render(<Header auth={{}} />);
    fireEvent.click(screen.getByRole("button", { name: "Bahasa Melayu" }));
    expect(screen.getByRole("link", { name: "Laman utama" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tempah tarikh anda" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
  });

  it("translates the footer menu too (AC01)", () => {
    act(() => setLang("ms"));
    render(<Footer />);
    const footer = screen.getByRole("navigation", { name: "Navigasi bawah" });
    expect(footer).toHaveTextContent("Laman utama");
    expect(footer).toHaveTextContent("Album disimpan");
    expect(footer).toHaveTextContent("Kisah kami");
    expect(footer).not.toHaveTextContent("Home");
  });

  it("translates the packages and terms on the Packages page (AC01)", () => {
    act(() => setLang("ms"));
    render(<PackagesPage auth={{}} />);
    expect(screen.getByRole("heading", { name: "Fotografi perkahwinan" })).toBeInTheDocument();
    expect(screen.getAllByText("Sehingga 5 jam").length).toBeGreaterThan(0);
    expect(screen.getByText("Terma & syarat", { selector: "h2" })).toBeInTheDocument();
  });

  it("remembers the choice on this device (AC02)", () => {
    act(() => setLang("ms"));
    expect(window.localStorage.getItem("tf-lang")).toBe("ms");
    expect(document.documentElement.lang).toBe("ms");
  });

  it("writes the enquiry WhatsApp message in BM when BM is chosen (AC04)", () => {
    act(() => setLang("ms"));
    const text = enquiryMessage(form, "TF-0101");
    expect(text).toContain("Hai ThenFrame, saya ingin membuat pertanyaan.");
    expect(text).toContain("Rujukan: TF-0101");
    expect(text).toContain("Perkhidmatan: Fotografi");
    expect(text).toContain("Jenis majlis: Perkahwinan");
    act(() => setLang("en"));
    expect(enquiryMessage(form)).toContain("Service: Photography");
  });

  it("falls back to English when a text has no translation, never a blank (AC05)", () => {
    act(() => setLang("ms"));
    expect(t("A sentence nobody has translated yet.")).toBe("A sentence nobody has translated yet.");
    expect(t("Saved albums ({count})", { count: 3 })).toBe("Album disimpan (3)");
  });

  it("keeps the admin pages in English even when BM was chosen", () => {
    act(() => setLang("ms"));
    setEnglishOnly(true);
    expect(t("Back to website")).toBe("Back to website");
    expect(t("Reviews")).toBe("Reviews");
    setEnglishOnly(false);
    expect(t("Reviews")).toBe("Ulasan");
  });

  it("has no empty translations", () => {
    expect(Object.entries(MS).filter(([, v]) => !String(v).trim())).toEqual([]);
  });
});
