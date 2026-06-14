/**
 * TDD - Companies list page.
 */
import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Company } from "@/types";

const mockCompanies: Company[] = [
  {
    id: 1,
    name: "Acme Corp",
    size: "medium",
    location: "San Francisco",
    industry: "Tech",
    website: null,
    notes: null,
    created_at: "2026-06-10T10:00:00Z",
    updated_at: "2026-06-10T10:00:00Z",
  },
];

vi.mock("@/lib/api", () => ({
  companiesApi: {
    list: vi.fn().mockResolvedValue(mockCompanies),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

const importPage = () => import("@/app/companies/page");

describe("CompaniesPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders page heading", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    expect(screen.getByText(/empresas/i)).toBeDefined();
  });

  it("shows companies after load", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    await waitFor(() => {
      expect(screen.getByText("Acme Corp")).toBeDefined();
    });
  });

  it("shows company location", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    await waitFor(() => {
      expect(screen.getByText("San Francisco")).toBeDefined();
    });
  });
});
