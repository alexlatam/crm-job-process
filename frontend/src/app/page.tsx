"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Application, Reminder } from "@/types";
import { statsApi, applicationsApi, remindersApi, type Stats } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";

const STATUS_ORDER = ["applied", "screening", "interview", "offer", "accepted"] as const;

export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Application[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    Promise.all([
      statsApi.get(),
      applicationsApi.list({ limit: 5 }),
      remindersApi.list({ done: false }),
    ]).then(([s, apps, rems]) => {
      setStats(s);
      setRecent(apps);
      setReminders(rems.filter((r) => r.due_date <= new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0]).slice(0, 5));
    });
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">CRM Jobs</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Seguimiento de postulaciones de empleo</p>
      </div>

      {/* Stats row */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total postulaciones" value={stats.total_applications} href="/applications" />
          <StatCard label="En proceso" value={(stats.by_status["applied"] ?? 0) + (stats.by_status["screening"] ?? 0) + (stats.by_status["interview"] ?? 0)} href="/applications?status=interview" />
          <StatCard label="Recordatorios próximos" value={stats.upcoming_reminders} href="/reminders" />
          <StatCard
            label="Vencidos"
            value={stats.overdue_reminders}
            href="/reminders"
            highlight={stats.overdue_reminders > 0}
          />
        </div>
      )}

      {/* Pipeline funnel */}
      {stats && (
        <section>
          <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Pipeline</h2>
          <div className="flex gap-3 flex-wrap">
            {STATUS_ORDER.map((s) => (
              <Link
                key={s}
                href={`/applications?status=${s}`}
                className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 hover:border-blue-300 dark:hover:border-blue-500 transition-colors"
              >
                <StatusBadge status={s} />
                <span className="font-bold text-lg">{stats.by_status[s] ?? 0}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent applications */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Recientes</h2>
            <Link href="/applications" className="text-xs text-blue-600 hover:underline">Ver todas</Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500">
              Sin postulaciones.{" "}
              <Link href="/applications/new" className="text-blue-600 hover:underline">Crear una</Link>
            </p>
          ) : (
            <ul className="space-y-2">
              {recent.map((a) => (
                <li key={a.id}>
                  <Link href={`/applications/${a.id}`} className="flex items-center justify-between bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 hover:border-blue-300 dark:hover:border-blue-500 transition-colors">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{a.job_title}</p>
                      {a.tech_stack && a.tech_stack.length > 0 && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{a.tech_stack.slice(0, 3).join(" · ")}</p>
                      )}
                    </div>
                    <StatusBadge status={a.status} className="ml-3 flex-shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Upcoming reminders */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Próximos recordatorios</h2>
            <Link href="/reminders" className="text-xs text-blue-600 hover:underline">Ver todos</Link>
          </div>
          {reminders.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500">Sin recordatorios próximos.</p>
          ) : (
            <ul className="space-y-2">
              {reminders.map((r) => {
                const today = new Date().toISOString().split("T")[0];
                const overdue = r.due_date < today;
                return (
                  <li key={r.id} className={`bg-white dark:bg-gray-800 border rounded-lg px-4 py-3 ${overdue ? "border-red-200 dark:border-red-800" : "border-gray-200 dark:border-gray-700"}`}>
                    <p className="text-sm font-medium">{r.description}</p>
                    <p className={`text-xs mt-0.5 ${overdue ? "text-red-500 font-medium" : "text-gray-400 dark:text-gray-500"}`}>
                      {overdue ? "⚠ Vencido — " : ""}{r.due_date}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Quick actions */}
      <section>
        <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Acciones rápidas</h2>
        <div className="flex gap-3 flex-wrap">
          <Link href="/applications/new" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors">
            + Nueva postulación
          </Link>
          <Link href="/companies" className="border border-gray-300 dark:border-gray-600 dark:text-gray-300 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            Gestionar empresas
          </Link>
          <Link href="/reminders" className="border border-gray-300 dark:border-gray-600 dark:text-gray-300 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            Ver recordatorios
          </Link>
        </div>
      </section>
    </div>
  );
}

function StatCard({
  label, value, href, highlight,
}: {
  label: string; value: number; href: string; highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`bg-white dark:bg-gray-800 border rounded-xl p-4 hover:border-blue-300 dark:hover:border-blue-500 transition-colors ${highlight ? "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20" : "border-gray-200 dark:border-gray-700"}`}
    >
      <p className={`text-2xl font-bold ${highlight ? "text-red-600" : "text-gray-900 dark:text-gray-100"}`}>{value}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{label}</p>
    </Link>
  );
}
