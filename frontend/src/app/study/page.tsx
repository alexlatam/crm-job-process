"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { StudyTopic, StudyStatus } from "@/types";
import { studyTopicsApi } from "@/lib/api";

const STATUS_LABELS: Record<StudyStatus, string> = {
  planned: "Planeado",
  in_progress: "En progreso",
  completed: "Completado",
  paused: "Pausado",
};

const STATUS_COLORS: Record<StudyStatus, string> = {
  planned: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
  in_progress: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200",
  completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  paused: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
};

const inputCls =
  "w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100";

export default function StudyPage() {
  const [topics, setTopics] = useState<StudyTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "in_progress",
    start_date: "",
    deadline: "",
  });
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setTopics(await studyTopicsApi.list());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await studyTopicsApi.create({
        title: form.title,
        description: form.description || undefined,
        status: form.status,
        start_date: form.start_date || undefined,
        deadline: form.deadline || undefined,
      });
      setShowForm(false);
      setForm({ title: "", description: "", status: "in_progress", start_date: "", deadline: "" });
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar este tema y todos sus subtemas y conceptos?")) return;
    await studyTopicsApi.delete(id);
    load();
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Estudios</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
        >
          + Nuevo tema
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 mb-6 space-y-3"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Tema *
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Ej: TypeScript, Linux, Docker..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Descripción
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={2}
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Estado
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className={inputCls}
              >
                <option value="planned">Planeado</option>
                <option value="in_progress">En progreso</option>
                <option value="completed">Completado</option>
                <option value="paused">Pausado</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Inicio
              </label>
              <input
                type="date"
                value={form.start_date}
                onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Deadline
              </label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                className={inputCls}
              />
            </div>
          </div>
          {error && <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
              Guardar
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400 text-center py-12">Cargando...</p>
      ) : topics.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-center py-12">
          No hay temas registrados.
        </p>
      ) : (
        <div className="space-y-3">
          {topics.map((t) => (
            <div
              key={t.id}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 flex items-start gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    href={`/study/${t.id}`}
                    className="font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    {t.title}
                  </Link>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[t.status as StudyStatus]}`}
                  >
                    {STATUS_LABELS[t.status as StudyStatus]}
                  </span>
                </div>
                {t.description && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 truncate">
                    {t.description}
                  </p>
                )}
                <div className="flex gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                  {t.start_date && <span>Inicio: {t.start_date}</span>}
                  {t.deadline && <span>Deadline: {t.deadline}</span>}
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Link
                  href={`/study/${t.id}`}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Ver
                </Link>
                <button
                  onClick={() => handleDelete(t.id)}
                  className="text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 text-sm"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
