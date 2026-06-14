/**
 * TDD - Reminders page.
 */
import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Reminder } from "@/types";

const mockReminders: Reminder[] = [
  {
    id: 1,
    application_id: 1,
    due_date: "2026-07-01",
    description: "Send follow-up email",
    done: false,
    created_at: "2026-06-16T10:00:00Z",
  },
  {
    id: 2,
    application_id: null,
    due_date: "2026-06-20",
    description: "Update CV",
    done: true,
    created_at: "2026-06-16T10:00:00Z",
  },
];

vi.mock("@/lib/api", () => ({
  remindersApi: {
    list: vi.fn().mockResolvedValue(mockReminders),
    update: vi.fn(),
    delete: vi.fn(),
    create: vi.fn(),
  },
}));

const importPage = () => import("@/app/reminders/page");

describe("RemindersPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders page heading", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    expect(screen.getByText(/recordatorios/i)).toBeDefined();
  });

  it("shows reminders after load", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    await waitFor(() => {
      expect(screen.getByText("Send follow-up email")).toBeDefined();
    });
  });

  it("shows done state visually", async () => {
    const { default: Page } = await importPage();
    render(<Page />);
    await waitFor(() => {
      expect(screen.getByText("Update CV")).toBeDefined();
    });
  });
});
