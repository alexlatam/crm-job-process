/**
 * TDD - StatusBadge component.
 * RED → componente no existe → falla
 * GREEN → crear StatusBadge → pasa
 */
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { StatusBadge } from "@/components/StatusBadge";

describe("StatusBadge", () => {
  it("renders the status label", () => {
    render(<StatusBadge status="applied" />);
    expect(screen.getByText(/applied/i)).toBeDefined();
  });

  it("renders wishlist status", () => {
    render(<StatusBadge status="wishlist" />);
    expect(screen.getByText(/wishlist/i)).toBeDefined();
  });

  it("renders accepted status", () => {
    render(<StatusBadge status="accepted" />);
    expect(screen.getByText(/accepted/i)).toBeDefined();
  });

  it("renders rejected status", () => {
    render(<StatusBadge status="rejected" />);
    expect(screen.getByText(/rejected/i)).toBeDefined();
  });

  it("applies a data-status attribute for styling", () => {
    const { container } = render(<StatusBadge status="interview" />);
    expect(container.querySelector("[data-status='interview']")).toBeDefined();
  });
});
