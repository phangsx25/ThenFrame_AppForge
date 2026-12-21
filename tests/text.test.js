import { describe, expect, it } from "vitest";
import { titleCase } from "../src/lib/text";

describe("titleCase", () => {
  it("capitalises the first letter of every word and keeps the rest as typed", () => {
    expect(titleCase("before the wedding")).toBe("Before The Wedding");
    expect(titleCase("akad nikah di masjid")).toBe("Akad Nikah Di Masjid");
    expect(titleCase("TF wedding")).toBe("TF Wedding");
    expect(titleCase("aina & hakim (kota bharu)")).toBe("Aina & Hakim (Kota Bharu)");
  });
});
