import { describe, expect, it, vi } from "vitest";
import { packageChoice, packageGroups, serviceFor } from "../src/lib/packages";
import { submitEnquiry } from "../src/lib/enquiries";
import { enquiryMessage } from "../src/lib/site";

describe("packages and add-ons (US05)", () => {
  it("shows the package lists for the chosen service", () => {
    expect(packageGroups("Photography").map((g) => g.label)).toEqual(["Photography"]);
    expect(packageGroups("Videography").map((g) => g.label)).toEqual(["Videography"]);
    expect(packageGroups("Combo Photo & Video").map((g) => g.label)).toEqual(["Photography", "Videography"]);
    expect(packageGroups("").map((g) => g.label)).toEqual(["Photography", "Videography"]);
  });

  it("chooses the service from the ticked packages", () => {
    expect(serviceFor({ serviceType: "", photoPackage: "akad" })).toBe("Photography");
    expect(serviceFor({ serviceType: "Photography", photoPackage: "akad", videoPackage: "video-akad" })).toBe("Combo Photo & Video");
    expect(serviceFor({ serviceType: "", videoPackage: "video-akad" })).toBe("Videography");
    expect(serviceFor({ serviceType: "Videography" })).toBe("Videography");
  });

  it("adds up the package, add-ons and deposit", () => {
    const choice = packageChoice({ serviceType: "Photography", photoPackage: "akad-sanding" }, ["album"]);
    expect(choice).toEqual({
      packages: ["Photography: Akad + Sanding (RM 2,000)"],
      addOns: ["Album (RM 500)"],
      total: 2500,
      deposit: 300,
    });
  });

  it("ignores a package that does not match the service", () => {
    const choice = packageChoice({ serviceType: "Videography", photoPackage: "deluxe" });
    expect(choice).toEqual({ packages: [], addOns: [], total: null, deposit: 0 });
  });

  it("combines one photo and one video package for Combo", () => {
    const choice = packageChoice({
      serviceType: "Combo Photo & Video",
      photoPackage: "deluxe",
      videoPackage: "video-akad",
    });
    expect(choice.total).toBe(4300);
    expect(choice.deposit).toBe(900);
  });

  it("sends the choice with the enquiry and in the WhatsApp message", async () => {
    const form = {
      name: "Aina", phone: "012-345 6789", email: "a@b.co", serviceType: "Photography",
      photoPackage: "akad", eventType: "Wedding", date: "2027-03-12", venue: "Shah Alam", heard: "Instagram",
    };
    const client = { rpc: vi.fn().mockResolvedValue({ data: "TF-0001", error: null }) };
    await submitEnquiry(client, form, [], ["fast-editing"]);
    expect(client.rpc).toHaveBeenCalledWith("submit_enquiry", expect.objectContaining({
      p_packages: ["Photography: Akad (RM 1,200)"],
      p_add_ons: ["Fast editing (RM 300)"],
      p_estimated_total: 1500,
    }));
    const text = enquiryMessage(form, "TF-0001", [], packageChoice(form, ["fast-editing"]));
    expect(text).toContain("Package: Photography: Akad (RM 1,200)");
    expect(text).toContain("Add-ons: Fast editing (RM 300)");
    expect(text).toContain("Estimated total: RM 1,500 (deposit RM 300)");
  });
});
