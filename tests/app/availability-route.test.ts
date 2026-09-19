import { describe, it, expect } from "vitest";
import { GET } from "@/app/api/availability/route";
import { NextRequest } from "next/server";

describe("GET /api/availability", () => {
  it("returns 400 when serviceId is missing", async () => {
    const req = new NextRequest("http://localhost/api/availability?businessSlug=business-a&date=2026-09-21");
    const res = await GET(req);
    expect(res.status).toBe(400);
  });
});
