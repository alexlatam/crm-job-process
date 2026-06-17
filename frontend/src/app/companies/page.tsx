"use client";

import { useEffect, useState } from "react";
import type { Company } from "@/types";
import { companiesApi } from "@/lib/api";

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Company | null>(null);
  const [form, setForm] = useState({ name: "", industry: "", location: "", website: "", notes: "" });
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try { setCompanies(await companiesApi.list()); } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  function openCreate() { setForm({ name: "", industry: "", location: "", website: "", notes: "" }); setEditTarget(null); setShowForm(true); }
  function openEdit(c: Company) { setForm({ name: c.name, industry: c.industry ?? "", location: c.location ?? "", website: c.website ?? "", notes: c.notes ?? "" }); setEditTarget(c); setShowForm(true); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const data = { name: form.name, industry: form.industry || null, location: form.location || null, website: form.website || null, notes: form.notes || null };
    try {
      if (editTarget) { await companiesApi.update(editTarget.id, data); }
      else { await companiesApi.create(data); }
      setShowForm(false);
      load();
    } catch (err: any) { setError(err.message); }
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar empresa? Esto fallará si tiene postulaciones asociadas.")) return;
    try { await companiesApi.delete(id); load(); } catch (err: any) { alert(err.message); }
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Empresas</h1>
        <button onClick={openCreate} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
          + Nueva empresa
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 dark:bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-bold text-lg mb-4">{editTarget ? "Editar empresa" : "Nueva empresa"}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <Field label="Nombre *" name="name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} required />
              <Field label="Industria" name="industry" value={form.industry} onChange={(v) => setForm((f) => ({ ...f, industry: v }))} />
              <Field label="Ubicación" name="location" value={form.location} onChange={(v) => setForm((f) => ({ ...f, location: v }))} />
              <Field label="Website" name="website" value={form.website} onChange={(v) => setForm((f) => ({ ...f, website: v }))} />
              <Field label="Notas" name="notes" value={form.notes} onChange={(v) => setForm((f) => ({ ...f, notes: v }))} textarea />
              {error && <p className="text-red-600 text-sm">{error}</p>}
              <div className="flex gap-3 pt-2">
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">Guardar</button>
                <button type="button" onClick={() => setShowForm(false)} className="border dark:border-gray-600 px-4 py-2 rounded-lg text-sm dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-gray-400 dark:text-gray-500 text-center py-12">Cargando...</p>
      ) : companies.length === 0 ? (
        <p className="text-gray-400 dark:text-gray-500 text-center py-12">No hay empresas. Crea la primera.</p>
      ) : (
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-gray-500 dark:text-gray-400">
              <th className="pb-3 pr-4 font-medium">Nombre</th>
              <th className="pb-3 pr-4 font-medium">Industria</th>
              <th className="pb-3 pr-4 font-medium">Ubicación</th>
              <th className="pb-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((c) => (
              <tr key={c.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="py-3 pr-4 font-medium">{c.name}</td>
                <td className="py-3 pr-4 text-gray-500 dark:text-gray-400">{c.industry ?? "—"}</td>
                <td className="py-3 pr-4 text-gray-500 dark:text-gray-400">{c.location ?? "—"}</td>
                <td className="py-3">
                  <div className="flex gap-3">
                    <button onClick={() => openEdit(c)} className="text-blue-600 hover:underline text-xs">Editar</button>
                    <button onClick={() => handleDelete(c.id)} className="text-red-500 hover:underline text-xs">Borrar</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function Field({ label, name, value, onChange, required, textarea }: {
  label: string; name: string; value: string;
  onChange: (v: string) => void; required?: boolean; textarea?: boolean;
}) {
  const cls = "w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500";
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      {textarea
        ? <textarea name={name} value={value} onChange={(e) => onChange(e.target.value)} rows={3} className={cls} />
        : <input name={name} value={value} onChange={(e) => onChange(e.target.value)} required={required} className={cls} />
      }
    </div>
  );
}
