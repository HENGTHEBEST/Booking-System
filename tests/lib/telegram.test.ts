import { describe, it, expect } from "vitest";
import { parseStartToken } from "@/lib/notifications/telegram";

describe("parseStartToken", () => {
  it("extracts the invite token from a /start command", () => {
    expect(parseStartToken("/start abc-123-def")).toBe("abc-123-def");
  });
  it("returns null for a plain message", () => {
    expect(parseStartToken("hello")).toBeNull();
  });
});
