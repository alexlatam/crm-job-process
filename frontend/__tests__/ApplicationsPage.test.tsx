/**
 * TDD - Applications list page.
 */
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Application } from "@/types";

const mockApplications: Application[] = [
  {
    id: 1,
    company_id: 1,
    job_title: "Senior Engineer",
    job_description: null,
    tech_stack: ["Python"],
    application_date: "2026-06-10",
    job_url: null,
    application_url: null,
    status: "applied",
    team_size: null,
    team_structure: null,
    salary_expectation: null,
    created_at: "2026-06-10T10:00:00Z",
    updated_at: "2026-06-10T10:00:00Z",
  },
  {
    id: 2,
    company_id: 2,
    job_title: "Staff Engineer",
    job_description: null,
    tech_stack: [],
    application_date: null,
    job_url: null,
    application_url: null,
    status: "interview",
    team_size: null,
    team_structure: null,
    salary_expectation: null,
    created_at: "2026-06-11T10:00:00Z",
    updated_at: "2026-06-11T10:00:00Z",
  },
];

vi.mock("@/lib/api", () => ({
  applicationsApi: {
    list: vi.fn().mockResolvedValue(mockApplications),
    updateStatus: vi.fn(),
    delete: vi.fn(),
  },
  companiesApi: {
    list: vi.fn().mockResolvedValue([]),
  },
}));

// Dynamic import to avoid SSR issues in Vitest
const importPage = () => import("@/app/applications/page");

describe("ApplicationsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders page heading", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    expect(screen.getByText(/postulaciones/i)).toBeDefined();
  });

  it("shows new application link", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    expect(screen.getByText(/nueva/i)).toBeDefined();
  });

  it("shows loading state initially", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    expect(screen.getByText(/cargando/i)).toBeDefined();
  });

  it("renders application list after load", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    await waitFor(() => {
      expect(screen.getByText("Senior Engineer")).toBeDefined();
    });
  });

  it("renders status badges", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    await waitFor(() => {
      expect(screen.getByText("applied")).toBeDefined();
      expect(screen.getByText("interview")).toBeDefined();
    });
  });
});
