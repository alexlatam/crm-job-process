"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import type { StudyTopic, StudySubtopic, StudyConcept, StudyStatus } from "@/types";
import { studyTopicsApi, studySubtopicsApi, studyConceptsApi } from "@/lib/api";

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

type Tab = "subtopics" | "concepts" | "review";

export default function StudyTopicPage() {
  const { id } = useParams<{ id: string }>();
  const topicId = Number(id);

  const [topic, setTopic] = useState<StudyTopic | null>(null);
  const [subtopics, setSubtopics] = useState<StudySubtopic[]>([]);
  const [concepts, setConcepts] = useState<StudyConcept[]>([]);
  const [tab, setTab] = useState<Tab>("subtopics");
  const [loading, setLoading] = useState(true);

  // Edit topic
  const [editingTopic, setEditingTopic] = useState(false);
  const [topicForm, setTopicForm] = useState({
    title: "",
    description: "",
    status: "in_progress",
    start_date: "",
    deadline: "",
  });

  // Subtopic form
  const [showSubForm, setShowSubForm] = useState(false);
  const [subForm, setSubForm] = useState({
    title: "",
    description: "",
    status: "planned",
    start_date: "",
    deadline: "",
  });

  // Concept form
  const [showConceptForm, setShowConceptForm] = useState(false);
  const [conceptForm, setConceptForm] = useState({
    subtopic_id: "",
    term: "",
    definition: "",
  });

  // Review mode
  const [reviewConcept, setReviewConcept] = useState<StudyConcept | null | undefined>(undefined);
  const [showDefinition, setShowDefinition] = useState(false);
  const [reviewTopicFilter, setReviewTopicFilter] = useState<string>("");

  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const [t, subs, cons] = await Promise.all([
        studyTopicsApi.get(topicId),
        studySubtopicsApi.list(topicId),
        studyConceptsApi.list(topicId),
      ]);
      setTopic(t);
      setTopicForm({
        title: t.title,
        description: t.description ?? "",
        status: t.status,
        start_date: t.start_date ?? "",
        deadline: t.deadline ?? "",
      });
      setSubtopics(subs);
      setConcepts(cons);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [topicId]);

  async function handleUpdateTopic(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await studyTopicsApi.update(topicId, {
        title: topicForm.title,
        description: topicForm.description || undefined,
        status: topicForm.status,
        start_date: topicForm.start_date || undefined,
        deadline: topicForm.deadline || undefined,
      });
      setEditingTopic(false);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  async function handleCreateSubtopic(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await studySubtopicsApi.create({
        topic_id: topicId,
        title: subForm.title,
        description: subForm.description || undefined,
        status: subForm.status,
        start_date: subForm.start_date || undefined,
        deadline: subForm.deadline || undefined,
      });
      setShowSubForm(false);
      setSubForm({ title: "", description: "", status: "planned", start_date: "", deadline: "" });
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  async function handleDeleteSubtopic(subId: number) {
    await studySubtopicsApi.delete(subId);
    load();
  }

  async function handleCreateConcept(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await studyConceptsApi.create({
        topic_id: topicId,
        subtopic_id: conceptForm.subtopic_id ? Number(conceptForm.subtopic_id) : undefined,
        term: conceptForm.term,
        definition: conceptForm.definition,
      });
      setShowConceptForm(false);
      setConceptForm({ subtopic_id: "", term: "", definition: "" });
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  async function handleDeleteConcept(cId: number) {
    await studyConceptsApi.delete(cId);
    load();
  }

  async function loadRandomConcept() {
    setShowDefinition(false);
    const filterTopicId = reviewTopicFilter ? Number(reviewTopicFilter) : topicId;
    const c = await studyConceptsApi.random(filterTopicId);
    setReviewConcept(c);
  }

  function subtopicName(subId: number | null) {
    if (!subId) return null;
    return subtopics.find((s) => s.id === subId)?.title ?? null;
  }

  if (loading) {
    return <p className="text-gray-500 dark:text-gray-400 text-center py-12">Cargando...</p>;
  }

  if (!topic) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <p className="text-gray-600 dark:text-gray-400">Tema no encontrado.</p>
        <Link href="/study" className="text-blue-600 text-sm mt-2 inline-block">
          ← Volver
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <Link href="/study" className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
          ← Estudios
        </Link>

        {editingTopic ? (
          <form onSubmit={handleUpdateTopic} className="mt-3 space-y-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tema *</label>
                <input required value={topicForm.title} onChange={(e) => setTopicForm((f) => ({ ...f, title: e.target.value }))} className={inputCls} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descripción</label>
                <textarea value={topicForm.description} onChange={(e) => setTopicForm((f) => ({ ...f, description: e.target.value }))} rows={2} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Estado</label>
                <select value={topicForm.status} onChange={(e) => setTopicForm((f) => ({ ...f, status: e.target.value }))} className={inputCls}>
                  <option value="planned">Planeado</option>
                  <option value="in_progress">En progreso</option>
                  <option value="completed">Completado</option>
                  <option value="paused">Pausado</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Inicio</label>
                <input type="date" value={topicForm.start_date} onChange={(e) => setTopicForm((f) => ({ ...f, start_date: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deadline</label>
                <input type="date" value={topicForm.deadline} onChange={(e) => setTopicForm((f) => ({ ...f, deadline: e.target.value }))} className={inputCls} />
              </div>
            </div>
            {error && <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>}
            <div className="flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Guardar</button>
              <button type="button" onClick={() => setEditingTopic(false)} className="border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">Cancelar</button>
            </div>
          </form>
        ) : (
          <div className="mt-3 flex items-start gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{topic.title}</h1>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[topic.status as StudyStatus]}`}>
                  {STATUS_LABELS[topic.status as StudyStatus]}
                </span>
              </div>
              {topic.description && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{topic.description}</p>
              )}
              <div className="flex gap-4 mt-1 text-xs text-gray-500 dark:text-gray-400">
                {topic.start_date && <span>Inicio: {topic.start_date}</span>}
                {topic.deadline && <span>Deadline: {topic.deadline}</span>}
              </div>
            </div>
            <button onClick={() => setEditingTopic(true)} className="text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 shrink-0">
              Editar
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700 mb-6">
        {(["subtopics", "concepts", "review"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); if (t === "review") { setReviewConcept(undefined); setShowDefinition(false); } }}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t
                ? "border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400"
                : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            }`}
          >
            {t === "subtopics" ? `Subtemas (${subtopics.length})` : t === "concepts" ? `Conceptos (${concepts.length})` : "Repasar"}
          </button>
        ))}
      </div>

      {/* Subtopics tab */}
      {tab === "subtopics" && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={() => setShowSubForm(!showSubForm)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
              + Subtema
            </button>
          </div>

          {showSubForm && (
            <form onSubmit={handleCreateSubtopic} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 mb-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subtema *</label>
                <input required value={subForm.title} onChange={(e) => setSubForm((f) => ({ ...f, title: e.target.value }))} placeholder="Ej: Generics, Interfaces..." className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descripción</label>
                <textarea value={subForm.description} onChange={(e) => setSubForm((f) => ({ ...f, description: e.target.value }))} rows={2} className={inputCls} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Estado</label>
                  <select value={subForm.status} onChange={(e) => setSubForm((f) => ({ ...f, status: e.target.value }))} className={inputCls}>
                    <option value="planned">Planeado</option>
                    <option value="in_progress">En progreso</option>
                    <option value="completed">Completado</option>
                    <option value="paused">Pausado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Inicio</label>
                  <input type="date" value={subForm.start_date} onChange={(e) => setSubForm((f) => ({ ...f, start_date: e.target.value }))} className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deadline</label>
                  <input type="date" value={subForm.deadline} onChange={(e) => setSubForm((f) => ({ ...f, deadline: e.target.value }))} className={inputCls} />
                </div>
              </div>
              {error && <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>}
              <div className="flex gap-2">
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Guardar</button>
                <button type="button" onClick={() => setShowSubForm(false)} className="border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">Cancelar</button>
              </div>
            </form>
          )}

          {subtopics.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No hay subtemas.</p>
          ) : (
            <div className="space-y-2">
              {subtopics.map((s) => (
                <div key={s.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm text-gray-900 dark:text-white">{s.title}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[s.status as StudyStatus]}`}>
                        {STATUS_LABELS[s.status as StudyStatus]}
                      </span>
                    </div>
                    {s.description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.description}</p>}
                    <div className="flex gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {s.start_date && <span>Inicio: {s.start_date}</span>}
                      {s.deadline && <span>Deadline: {s.deadline}</span>}
                    </div>
                  </div>
                  <button onClick={() => handleDeleteSubtopic(s.id)} className="text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 text-sm shrink-0">✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Concepts tab */}
      {tab === "concepts" && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={() => setShowConceptForm(!showConceptForm)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
              + Concepto
            </button>
          </div>

          {showConceptForm && (
            <form onSubmit={handleCreateConcept} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 mb-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subtema (opcional)</label>
                <select value={conceptForm.subtopic_id} onChange={(e) => setConceptForm((f) => ({ ...f, subtopic_id: e.target.value }))} className={inputCls}>
                  <option value="">— Sin subtema —</option>
                  {subtopics.map((s) => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Término / Concepto *</label>
                <input required value={conceptForm.term} onChange={(e) => setConceptForm((f) => ({ ...f, term: e.target.value }))} placeholder="Ej: Closure, Mutex, DNS..." className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Definición *</label>
                <textarea required value={conceptForm.definition} onChange={(e) => setConceptForm((f) => ({ ...f, definition: e.target.value }))} rows={3} placeholder="Definición o explicación..." className={inputCls} />
              </div>
              {error && <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>}
              <div className="flex gap-2">
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Guardar</button>
                <button type="button" onClick={() => setShowConceptForm(false)} className="border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">Cancelar</button>
              </div>
            </form>
          )}

          {concepts.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No hay conceptos.</p>
          ) : (
            <div className="space-y-2">
              {concepts.map((c) => (
                <div key={c.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    {subtopicName(c.subtopic_id) && (
                      <p className="text-xs text-blue-600 dark:text-blue-400 mb-0.5">{subtopicName(c.subtopic_id)}</p>
                    )}
                    <p className="font-semibold text-sm text-gray-900 dark:text-white">{c.term}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{c.definition}</p>
                  </div>
                  <button onClick={() => handleDeleteConcept(c.id)} className="text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 text-sm shrink-0">✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Review tab — flashcard mode */}
      {tab === "review" && (
        <div className="flex flex-col items-center gap-6">
          {concepts.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              Agrega conceptos primero para poder repasar.
            </p>
          ) : (
            <>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {concepts.length} concepto{concepts.length !== 1 ? "s" : ""} en este tema
              </p>

              {reviewConcept === undefined ? (
                <button
                  onClick={loadRandomConcept}
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-medium hover:bg-blue-700"
                >
                  Empezar repaso
                </button>
              ) : reviewConcept === null ? (
                <p className="text-gray-500 dark:text-gray-400">No hay conceptos para repasar.</p>
              ) : (
                <div className="w-full max-w-lg">
                  {subtopicName(reviewConcept.subtopic_id) && (
                    <p className="text-center text-xs text-blue-600 dark:text-blue-400 mb-2">
                      {subtopicName(reviewConcept.subtopic_id)}
                    </p>
                  )}
                  <div className="bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-2xl p-8 text-center shadow-sm">
                    <p className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                      {reviewConcept.term}
                    </p>

                    {showDefinition ? (
                      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                        <p className="text-gray-700 dark:text-gray-300 text-base leading-relaxed">
                          {reviewConcept.definition}
                        </p>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowDefinition(true)}
                        className="text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 underline"
                      >
                        Ver definición
                      </button>
                    )}
                  </div>

                  <div className="flex justify-center mt-6">
                    <button
                      onClick={loadRandomConcept}
                      className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700"
                    >
                      Siguiente →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
