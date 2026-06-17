"use client";

import { useEffect, useState } from "react";
import type { Reminder } from "@/types";
import { remindersApi } from "@/lib/api";

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ due_date: "", description: "" });
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try { setReminders(await remindersApi.list()); } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function toggleDone(r: Reminder) {
    await remindersApi.update(r.id, { done: !r.done });
    load();
  }

  async function handleDelete(id: number) {
    await remindersApi.delete(id);
    load();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await remindersApi.create({ due_date: form.due_date, description: form.description });
      setShowForm(false);
      setForm({ due_date: "", description: "" });
      load();
    } catch (err: any) { setError(err.message); }
  }

  const today = new Date().toISOString().split("T")[0];
  const pending = reminders.filter((r) => !r.done);
  const done = reminders.filter((r) => r.done);

  function isOverdue(r: Reminder) { return !r.done && r.due_date < today; }

  const inputCls = "w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100";

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Recordatorios</h1>
        <button onClick={() => setShowForm(!showForm)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
          + Nuevo
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 mb-6 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fecha *</label>
            <input type="date" required value={form.due_date} onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))}
              className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descripción *</label>
            <input required value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Ej: Enviar follow-up a Acme Corp"
              className={inputCls} />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Guardar</button>
            <button type="button" onClick={() => setShowForm(false)} className="border dark:border-gray-600 px-4 py-2 rounded-lg text-sm dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">Cancelar</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-gray-400 dark:text-gray-500 text-center py-12">Cargando...</p>
      ) : (
        <>
          {pending.length > 0 && (
            <section className="mb-8">
              <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Pendientes ({pending.length})</h2>
              <ul className="space-y-2">
                {pending.map((r) => (
                  <li key={r.id} className={`flex items-center gap-3 bg-white dark:bg-gray-800 border rounded-lg p-3 ${isOverdue(r) ? "border-red-200 dark:border-red-800" : "border-gray-200 dark:border-gray-700"}`}>
                    <input type="checkbox" checked={false} onChange={() => toggleDone(r)} className="w-4 h-4 rounded" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{r.description}</p>
                      <p className={`text-xs mt-0.5 ${isOverdue(r) ? "text-red-500 font-medium" : "text-gray-400 dark:text-gray-500"}`}>
                        {isOverdue(r) ? "⚠ " : ""}{r.due_date}
                      </p>
                    </div>
                    <button onClick={() => handleDelete(r.id)} className="text-gray-300 dark:text-gray-600 hover:text-red-500 text-xs">✕</button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {done.length > 0 && (
            <section>
              <h2 className="text-sm font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-3">Completados ({done.length})</h2>
              <ul className="space-y-2">
                {done.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-3 opacity-60">
                    <input type="checkbox" checked onChange={() => toggleDone(r)} className="w-4 h-4 rounded" />
                    <div className="flex-1">
                      <p className="text-sm line-through text-gray-500 dark:text-gray-400">{r.description}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{r.due_date}</p>
                    </div>
                    <button onClick={() => handleDelete(r.id)} className="text-gray-300 dark:text-gray-600 hover:text-red-400 text-xs">✕</button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {reminders.length === 0 && (
            <p className="text-gray-400 dark:text-gray-500 text-center py-12">No hay recordatorios.</p>
          )}
        </>
      )}
    </div>
  );
}
