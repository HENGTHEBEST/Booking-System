import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge } from "@/components/ui/Badge";

describe("Badge", () => {
  it("renders a filled pill for confirmed", () => {
    render(<Badge status="confirmed">Confirmed</Badge>);
    const el = screen.getByText("Confirmed");
    expect(el.className).toContain("bg-ink");
  });

  it("renders an outlined pill for pending", () => {
    render(<Badge status="pending">Pending</Badge>);
    const el = screen.getByText("Pending");
    expect(el.className).toContain("border-border");
    expect(el.className).not.toContain("bg-ink");
  });

  it("renders the reserved red only for no_show", () => {
    render(<Badge status="no_show">No-show</Badge>);
    expect(screen.getByText("No-show").className).toContain("bg-danger");
  });
});
