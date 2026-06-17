"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import type { Application, Interaction, Offer, Decision, Note, ApplicationStatus, InteractionType } from "@/types";
import {
  applicationsApi,
  interactionsApi,
  offersApi,
  decisionsApi,
  notesApi,
} from "@/lib/api";
import { StatusBadge, ALL_STATUSES } from "@/components/StatusBadge";

type Tab = "info" | "interactions" | "offer" | "decision" | "notes";

export default function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const appId = Number(id);

  const [app, setApp] = useState<Application | null>(null);
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [tab, setTab] = useState<Tab>("info");
  const [newNote, setNewNote] = useState("");

  const emptyInteraction = { type: "email" as InteractionType, date: "", subject: "", notes: "", outcome: "" };
  const [showInteractionForm, setShowInteractionForm] = useState(false);
  const [interactionForm, setInteractionForm] = useState(emptyInteraction);
  const [interactionError, setInteractionError] = useState<string | null>(null);
  const [editingInteractionId, setEditingInteractionId] = useState<number | null>(null);
  const [editingForm, setEditingForm] = useState(emptyInteraction);
  const [editingError, setEditingError] = useState<string | null>(null);

  useEffect(() => {
    applicationsApi.get(appId).then(setApp);
    interactionsApi.list(appId).then(setInteractions);
    offersApi.getByApplication(appId).then(setOffers);
    notesApi.list(appId).then(setNotes);
  }, [appId]);

  async function handleStatusChange(status: ApplicationStatus) {
    const updated = await applicationsApi.updateStatus(appId, status);
    setApp(updated);
  }

  async function addNote() {
    if (!newNote.trim()) return;
    const note = await notesApi.create({ application_id: appId, content: newNote });
    setNotes((n) => [note, ...n]);
    setNewNote("");
  }

  async function deleteNote(noteId: number) {
    await notesApi.delete(noteId);
    setNotes((n) => n.filter((x) => x.id !== noteId));
  }

  async function handleCreateInteraction(e: React.FormEvent) {
    e.preventDefault();
    setInteractionError(null);
    try {
      const created = await interactionsApi.create({
        application_id: appId,
        type: interactionForm.type,
        date: interactionForm.date,
        subject: interactionForm.subject || null,
        notes: interactionForm.notes || null,
        outcome: interactionForm.outcome || null,
      });
      setInteractions((prev) => [...prev, created]);
      setInteractionForm(emptyInteraction);
      setShowInteractionForm(false);
    } catch (err: any) {
      setInteractionError(err.message);
    }
  }

  async function deleteInteraction(intId: number) {
    await interactionsApi.delete(intId);
    setInteractions((prev) => prev.filter((i) => i.id !== intId));
  }

  function startEditInteraction(i: Interaction) {
    setEditingInteractionId(i.id);
    setEditingForm({ type: i.type, date: i.date, subject: i.subject ?? "", notes: i.notes ?? "", outcome: i.outcome ?? "" });
    setEditingError(null);
  }

  async function handleUpdateInteraction(e: React.FormEvent, intId: number) {
    e.preventDefault();
    setEditingError(null);
    try {
      const updated = await interactionsApi.update(intId, {
        type: editingForm.type,
        date: editingForm.date,
        subject: editingForm.subject || null,
        notes: editingForm.notes || null,
        outcome: editingForm.outcome || null,
      });
      setInteractions((prev) => prev.map((i) => (i.id === intId ? updated : i)));
      setEditingInteractionId(null);
    } catch (err: any) {
      setEditingError(err.message);
    }
  }

  if (!app) return <div className="p-6 text-gray-400 dark:text-gray-500">Cargando...</div>;

  const tabs: { key: Tab; label: string }[] = [
    { key: "info", label: "Info" },
    { key: "interactions", label: `Interacciones (${interactions.length})` },
    { key: "offer", label: "Oferta" },
    { key: "decision", label: "Decisión" },
    { key: "notes", label: `Notas (${notes.length})` },
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <Link href="/applications" className="text-sm text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 mb-1 inline-block">
            ← Postulaciones
          </Link>
          <h1 className="text-2xl font-bold">{app.job_title}</h1>
          {app.tech_stack && app.tech_stack.length > 0 && (
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{app.tech_stack.join(" · ")}</p>
          )}
        </div>
        <StatusBadge status={app.status} className="text-sm px-3 py-1" />
      </div>

      {/* Quick status change */}
      <div className="flex flex-wrap gap-2 mb-6">
        <span className="text-xs text-gray-400 dark:text-gray-500 self-center">Mover a:</span>
        {ALL_STATUSES.filter((s) => s !== app.status).map((s) => (
          <button key={s} onClick={() => handleStatusChange(s)} className="text-xs border border-gray-200 dark:border-gray-600 rounded-full px-3 py-1 hover:border-blue-400 dark:hover:border-blue-500 transition-colors">
            {s}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
        <nav className="flex gap-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 text-sm border-b-2 transition-colors ${
                tab === t.key ? "border-blue-600 text-blue-600 font-medium" : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      {tab === "info" && (
        <div className="grid grid-cols-2 gap-4 text-sm">
          <InfoRow label="Estado" value={app.status} />
          <InfoRow label="Fecha aplicación" value={app.application_date ?? "—"} />
          <InfoRow label="Expectativa salarial" value={app.salary_expectation ? `$${app.salary_expectation.toLocaleString()}` : "—"} />
          <InfoRow label="Tamaño del equipo" value={app.team_size ? String(app.team_size) : "—"} />
          {app.job_url && (
            <div className="col-span-2">
              <span className="text-gray-500 dark:text-gray-400">URL del puesto:</span>{" "}
              <a href={app.job_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{app.job_url}</a>
            </div>
          )}
          {app.job_description && (
            <div className="col-span-2">
              <p className="text-gray-500 dark:text-gray-400 mb-1">Descripción:</p>
              <pre className="whitespace-pre-wrap text-sm bg-gray-50 dark:bg-gray-700 p-3 rounded-lg border border-gray-200 dark:border-gray-600">{app.job_description}</pre>
            </div>
          )}
        </div>
      )}

      {tab === "interactions" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => { setShowInteractionForm((v) => !v); setInteractionError(null); }}
              className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-700"
            >
              {showInteractionForm ? "Cancelar" : "+ Registrar"}
            </button>
          </div>

          {showInteractionForm && (
            <form onSubmit={handleCreateInteraction} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo *</label>
                  <select
                    required
                    value={interactionForm.type}
                    onChange={(e) => setInteractionForm((f) => ({ ...f, type: e.target.value as InteractionType }))}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    <option value="email">Email</option>
                    <option value="call">Llamada</option>
                    <option value="interview">Entrevista</option>
                    <option value="1on1">1on1</option>
                    <option value="other">Otro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Fecha *</label>
                  <input
                    type="date"
                    required
                    value={interactionForm.date}
                    onChange={(e) => setInteractionForm((f) => ({ ...f, date: e.target.value }))}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Asunto</label>
                <input
                  value={interactionForm.subject}
                  onChange={(e) => setInteractionForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="Ej: Primera entrevista técnica"
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Notas</label>
                <textarea
                  rows={3}
                  value={interactionForm.notes}
                  onChange={(e) => setInteractionForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Detalles de la interacción..."
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Resultado</label>
                <input
                  value={interactionForm.outcome}
                  onChange={(e) => setInteractionForm((f) => ({ ...f, outcome: e.target.value }))}
                  placeholder="Ej: Pasé a la siguiente ronda"
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
              {interactionError && <p className="text-red-600 text-sm">{interactionError}</p>}
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
                Guardar
              </button>
            </form>
          )}

          <div className="space-y-3">
            {interactions.length === 0 ? (
              <p className="text-gray-400 dark:text-gray-500 text-sm">Sin interacciones aún.</p>
            ) : (
              interactions.map((i) =>
                editingInteractionId === i.id ? (
                  <form
                    key={i.id}
                    onSubmit={(e) => handleUpdateInteraction(e, i.id)}
                    className="border border-blue-300 dark:border-blue-600 bg-white dark:bg-gray-800 rounded-lg p-4 space-y-3"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo *</label>
                        <select
                          required
                          value={editingForm.type}
                          onChange={(e) => setEditingForm((f) => ({ ...f, type: e.target.value as InteractionType }))}
                          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        >
                          <option value="email">Email</option>
                          <option value="call">Llamada</option>
                          <option value="interview">Entrevista</option>
                          <option value="1on1">1on1</option>
                          <option value="other">Otro</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Fecha *</label>
                        <input
                          type="date"
                          required
                          value={editingForm.date}
                          onChange={(e) => setEditingForm((f) => ({ ...f, date: e.target.value }))}
                          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Asunto</label>
                      <input
                        value={editingForm.subject}
                        onChange={(e) => setEditingForm((f) => ({ ...f, subject: e.target.value }))}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Notas</label>
                      <textarea
                        rows={3}
                        value={editingForm.notes}
                        onChange={(e) => setEditingForm((f) => ({ ...f, notes: e.target.value }))}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Resultado</label>
                      <input
                        value={editingForm.outcome}
                        onChange={(e) => setEditingForm((f) => ({ ...f, outcome: e.target.value }))}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      />
                    </div>
                    {editingError && <p className="text-red-600 text-sm">{editingError}</p>}
                    <div className="flex gap-2">
                      <button type="submit" className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-blue-700">Guardar</button>
                      <button type="button" onClick={() => setEditingInteractionId(null)} className="border dark:border-gray-600 px-4 py-1.5 rounded-lg text-sm dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">Cancelar</button>
                    </div>
                  </form>
                ) : (
                  <div key={i.id} className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="capitalize font-medium text-sm">{i.type}</span>
                        <span className="text-xs text-gray-400 dark:text-gray-500">{i.date}</span>
                      </div>
                      <div className="flex gap-2 ml-2">
                        <button onClick={() => startEditInteraction(i)} className="text-xs text-blue-500 hover:text-blue-700">Editar</button>
                        <button onClick={() => deleteInteraction(i.id)} className="text-xs text-gray-300 dark:text-gray-600 hover:text-red-500">✕</button>
                      </div>
                    </div>
                    {i.subject && <p className="text-sm text-gray-700 dark:text-gray-300">{i.subject}</p>}
                    {i.notes && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 whitespace-pre-wrap">{i.notes}</p>}
                    {i.outcome && <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">→ {i.outcome}</p>}
                  </div>
                )
              )
            )}
          </div>
        </div>
      )}

      {tab === "offer" && (
        <div>
          {offers.length === 0 ? (
            <p className="text-gray-400 dark:text-gray-500 text-sm">Sin oferta registrada.</p>
          ) : (
            offers.map((o) => (
              <div key={o.id} className="grid grid-cols-2 gap-4 text-sm">
                <InfoRow label="Salario base" value={o.base_salary ? `${o.currency} ${o.base_salary.toLocaleString()}` : "—"} />
                <InfoRow label="Bonus" value={o.bonus ? `${o.bonus.toLocaleString()}` : "—"} />
                <InfoRow label="Equity" value={o.equity ?? "—"} />
                {o.notes && <div className="col-span-2"><p className="text-gray-500 dark:text-gray-400">{o.notes}</p></div>}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "decision" && (
        <div className="text-sm">
          {!decision ? (
            <p className="text-gray-400 dark:text-gray-500">Sin decisión registrada.</p>
          ) : (
            <div>
              <p className="font-medium capitalize">{decision.outcome}</p>
              {decision.reasons && <p className="text-gray-600 dark:text-gray-400 mt-2">{decision.reasons}</p>}
              {decision.feedback && <p className="text-gray-400 dark:text-gray-500 mt-2 italic">{decision.feedback}</p>}
            </div>
          )}
        </div>
      )}

      {tab === "notes" && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              rows={2}
              placeholder="Escribe una nota..."
              className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm resize-none bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            />
            <button onClick={addNote} className="bg-blue-600 text-white px-4 rounded-lg text-sm hover:bg-blue-700 self-end h-10">
              Agregar
            </button>
          </div>
          {notes.map((n) => (
            <div key={n.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-sm">
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{n.content}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-400 dark:text-gray-500">{new Date(n.created_at).toLocaleDateString("es")}</span>
                <button onClick={() => deleteNote(n.id)} className="text-xs text-red-400 hover:text-red-600">Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-gray-500 dark:text-gray-400">{label}:</span>{" "}
      <span className="font-medium">{value}</span>
    </div>
  );
}
