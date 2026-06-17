"use client";

import Link from "next/link";
import type { Application, ApplicationStatus } from "@/types";
import { StatusBadge, ALL_STATUSES } from "./StatusBadge";
import { applicationsApi } from "@/lib/api";

interface Props {
  applications: Application[];
  onStatusChange?: () => void;
}

export function ApplicationKanban({ applications, onStatusChange }: Props) {
  const columns = ALL_STATUSES.filter((s) =>
    ["wishlist", "applied", "screening", "interview", "offer"].includes(s),
  );

  async function moveTo(app: Application, status: ApplicationStatus) {
    await applicationsApi.updateStatus(app.id, status);
    onStatusChange?.();
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map((col) => {
        const cards = applications.filter((a) => a.status === col);
        return (
          <div key={col} className="flex-shrink-0 w-60">
            <div className="flex items-center gap-2 mb-3">
              <StatusBadge status={col} />
              <span className="text-xs text-gray-400 dark:text-gray-500">({cards.length})</span>
            </div>
            <div className="space-y-2">
              {cards.map((app) => (
                <div key={app.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-sm">
                  <Link href={`/applications/${app.id}`} className="font-medium text-sm hover:text-blue-600 dark:hover:text-blue-400 block mb-1">
                    {app.job_title}
                  </Link>
                  {app.tech_stack && app.tech_stack.length > 0 && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 mb-2">{app.tech_stack.slice(0, 2).join(", ")}</p>
                  )}
                  <div className="flex gap-1 flex-wrap">
                    {columns
                      .filter((s) => s !== col)
                      .slice(0, 2)
                      .map((s) => (
                        <button
                          key={s}
                          onClick={() => moveTo(app, s)}
                          className="text-xs text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          → {s}
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
