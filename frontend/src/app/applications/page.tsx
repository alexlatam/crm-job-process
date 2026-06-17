"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Application, ApplicationStatus } from "@/types";
import { applicationsApi } from "@/lib/api";
import { ApplicationTable } from "@/components/ApplicationTable";
import { ApplicationKanban } from "@/components/ApplicationKanban";
import { StatusBadge, ALL_STATUSES } from "@/components/StatusBadge";

type View = "table" | "kanban";

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | undefined>();
  const [view, setView] = useState<View>("table");

  async function load() {
    setLoading(true);
    try {
      const data = await applicationsApi.list({ status: statusFilter });
      setApplications(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [statusFilter]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Postulaciones</h1>
        <Link
          href="/applications/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
        >
          + Nueva
        </Link>
      </div>

      {/* Filters + view toggle */}
      <div className="flex flex-wrap gap-2 mb-6 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setStatusFilter(undefined)}
            className={`px-3 py-1 rounded-full text-xs border transition-colors ${
              !statusFilter ? "bg-gray-900 text-white border-gray-900" : "border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-400 dark:hover:border-gray-500"
            }`}
          >
            Todas
          </button>
          {ALL_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s === statusFilter ? undefined : s)}
              className={`text-xs border rounded-full px-3 py-1 transition-colors ${
                statusFilter === s ? "ring-2 ring-offset-1 ring-blue-500 dark:ring-offset-gray-900" : "border-transparent"
              }`}
            >
              <StatusBadge status={s} />
            </button>
          ))}
        </div>
        <div className="flex gap-1 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <button
            onClick={() => setView("table")}
            className={`px-3 py-1.5 text-xs ${view === "table" ? "bg-gray-100 dark:bg-gray-700 font-medium" : "hover:bg-gray-50 dark:hover:bg-gray-700"}`}
          >
            Tabla
          </button>
          <button
            onClick={() => setView("kanban")}
            className={`px-3 py-1.5 text-xs ${view === "kanban" ? "bg-gray-100 dark:bg-gray-700 font-medium" : "hover:bg-gray-50 dark:hover:bg-gray-700"}`}
          >
            Kanban
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-400 dark:text-gray-500 text-center py-12">Cargando...</p>
      ) : view === "table" ? (
        <ApplicationTable applications={applications} onStatusChange={load} />
      ) : (
        <ApplicationKanban applications={applications} onStatusChange={load} />
      )}
    </div>
  );
}
