import { describe, it, expect } from "vitest";
import { slugify } from "@/lib/slug";

describe("slugify", () => {
  it("lowercases and dashes business names", () => {
    expect(slugify("Joe's Barbershop!")).toBe("joes-barbershop");
  });
  it("strips leading/trailing dashes", () => {
    expect(slugify("  --Test--  ")).toBe("test");
  });
});
