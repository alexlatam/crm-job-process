/**
 * TDD - Dashboard home page.
 */
import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/api", () => ({
  statsApi: {
    get: vi.fn().mockResolvedValue({
      total_applications: 4,
      by_status: { wishlist: 1, applied: 1, screening: 0, interview: 1, offer: 1, rejected: 0, accepted: 0, withdrawn: 0 },
      upcoming_reminders: 2,
      overdue_reminders: 1,
    }),
  },
  remindersApi: {
    list: vi.fn().mockResolvedValue([
      { id: 1, application_id: null, due_date: "2026-06-20", description: "Send follow-up", done: false, created_at: "2026-06-16T10:00:00Z" },
    ]),
  },
  applicationsApi: {
    list: vi.fn().mockResolvedValue([
      { id: 1, company_id: 1, job_title: "Senior Engineer", status: "interview", tech_stack: ["Python"], application_date: "2026-06-10", job_description: null, job_url: null, application_url: null, team_size: null, team_structure: null, salary_expectation: null, created_at: "2026-06-10T10:00:00Z", updated_at: "2026-06-10T10:00:00Z" },
    ]),
  },
}));

const importPage = () => import("@/app/page");

describe("DashboardPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders dashboard heading", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    expect(screen.getByText(/crm jobs/i)).toBeDefined();
  });

  it("shows total applications count", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    await waitFor(() => {
      expect(screen.getByText("4")).toBeDefined();
    });
  });

  it("shows overdue reminder warning", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    await waitFor(() => {
      expect(screen.getByText(/vencido/i)).toBeDefined();
    });
  });
});
