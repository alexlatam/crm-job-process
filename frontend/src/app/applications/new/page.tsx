"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Company, ApplicationStatus } from "@/types";
import { applicationsApi, companiesApi } from "@/lib/api";
import { ALL_STATUSES } from "@/components/StatusBadge";

export default function NewApplicationPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [showNewCompany, setShowNewCompany] = useState(false);
  const [newCompany, setNewCompany] = useState({ name: "", website: "", industry: "" });
  const [companyError, setCompanyError] = useState<string | null>(null);
  const [savingCompany, setSavingCompany] = useState(false);

  useEffect(() => {
    companiesApi.list().then(setCompanies);
  }, []);

  async function handleCreateCompany() {
    setSavingCompany(true);
    setCompanyError(null);
    try {
      const created = await companiesApi.create({
        name: newCompany.name,
        website: newCompany.website || undefined,
        industry: newCompany.industry || undefined,
      });
      setCompanies((prev) => [...prev, created]);
      setSelectedCompanyId(String(created.id));
      setShowNewCompany(false);
      setNewCompany({ name: "", website: "", industry: "" });
    } catch (err: unknown) {
      setCompanyError(err instanceof Error ? err.message : "Error al crear empresa");
    } finally {
      setSavingCompany(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const fd = new FormData(e.currentTarget);

    try {
      const app = await applicationsApi.create({
        company_id: Number(selectedCompanyId),
        job_title: fd.get("job_title") as string,
        job_description: (fd.get("job_description") as string) || null,
        tech_stack: (fd.get("tech_stack") as string).split(",").map((s) => s.trim()).filter(Boolean),
        job_url: (fd.get("job_url") as string) || null,
        application_url: (fd.get("application_url") as string) || null,
        status: (fd.get("status") as ApplicationStatus) || "wishlist",
        salary_expectation: fd.get("salary_expectation") ? Number(fd.get("salary_expectation")) : null,
      });
      router.push(`/applications/${app.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls = "w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500";
  const labelCls = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Nueva Postulación</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Empresa *</label>
          <select
            required
            value={selectedCompanyId}
            onChange={(e) => setSelectedCompanyId(e.target.value)}
            className={inputCls}
          >
            <option value="">Seleccionar empresa...</option>
            {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          <button
            type="button"
            onClick={() => { setShowNewCompany((v) => !v); setCompanyError(null); }}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline mt-1.5 inline-block"
          >
            {showNewCompany ? "— Cancelar nueva empresa" : "+ Nueva empresa"}
          </button>

          {showNewCompany && (
            <div className="mt-2 border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 rounded-lg p-3 space-y-2">
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">Registrar empresa</p>
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre *</label>
                <input
                  required={showNewCompany}
                  value={newCompany.name}
                  onChange={(e) => setNewCompany((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Ej: Acme Corp"
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Industria</label>
                  <input
                    value={newCompany.industry}
                    onChange={(e) => setNewCompany((f) => ({ ...f, industry: e.target.value }))}
                    placeholder="Software, Fintech..."
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Website</label>
                  <input
                    type="url"
                    value={newCompany.website}
                    onChange={(e) => setNewCompany((f) => ({ ...f, website: e.target.value }))}
                    placeholder="https://..."
                    className={inputCls}
                  />
                </div>
              </div>
              {companyError && <p className="text-red-600 dark:text-red-400 text-xs">{companyError}</p>}
              <button
                type="button"
                onClick={handleCreateCompany}
                disabled={savingCompany || !newCompany.name.trim()}
                className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-xs font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {savingCompany ? "Guardando..." : "Guardar empresa"}
              </button>
            </div>
          )}
        </div>
        <div>
          <label className={labelCls}>Puesto *</label>
          <input name="job_title" required className={inputCls} placeholder="Senior Backend Engineer" />
        </div>
        <div>
          <label className={labelCls}>Estado</label>
          <select name="status" className={inputCls}>
            {ALL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Stack tecnológico</label>
          <input name="tech_stack" className={inputCls} placeholder="Python, FastAPI, React (separados por comas)" />
        </div>
        <div>
          <label className={labelCls}>URL del puesto</label>
          <input name="job_url" type="url" className={inputCls} placeholder="https://..." />
        </div>
        <div>
          <label className={labelCls}>Expectativa salarial (USD)</label>
          <input name="salary_expectation" type="number" className={inputCls} placeholder="90000" />
        </div>
        <div>
          <label className={labelCls}>Descripción del puesto</label>
          <textarea name="job_description" rows={4} className={inputCls} placeholder="Copia aquí la descripción del puesto..." />
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" disabled={submitting} className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
            {submitting ? "Guardando..." : "Crear"}
          </button>
          <button type="button" onClick={() => router.back()} className="border border-gray-300 dark:border-gray-600 dark:text-gray-300 px-6 py-2 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-700">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
