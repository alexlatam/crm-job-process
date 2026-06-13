"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Company } from "@/types";
import { applicationsApi, companiesApi } from "@/lib/api";
import { ALL_STATUSES } from "@/components/StatusBadge";

export default function NewApplicationPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    companiesApi.list().then(setCompanies);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const fd = new FormData(e.currentTarget);

    try {
      const app = await applicationsApi.create({
        company_id: Number(fd.get("company_id")),
        job_title: fd.get("job_title") as string,
        job_description: (fd.get("job_description") as string) || null,
        tech_stack: (fd.get("tech_stack") as string).split(",").map((s) => s.trim()).filter(Boolean),
        job_url: (fd.get("job_url") as string) || null,
        application_url: (fd.get("application_url") as string) || null,
        status: (fd.get("status") as any) || "wishlist",
        salary_expectation: fd.get("salary_expectation") ? Number(fd.get("salary_expectation")) : null,
      });
      router.push(`/applications/${app.id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Nueva Postulación</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Empresa *</label>
          <select name="company_id" required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
            <option value="">Seleccionar empresa...</option>
            {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <Link href="/companies" className="text-xs text-blue-600 hover:underline mt-1 inline-block">
            + Agregar empresa
          </Link>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Puesto *</label>
          <input name="job_title" required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Senior Backend Engineer" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
          <select name="status" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
            {ALL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Stack tecnológico</label>
          <input name="tech_stack" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Python, FastAPI, React (separados por comas)" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">URL del puesto</label>
          <input name="job_url" type="url" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="https://..." />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Expectativa salarial (USD)</label>
          <input name="salary_expectation" type="number" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="90000" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripción del puesto</label>
          <textarea name="job_description" rows={4} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Copia aquí la descripción del puesto..." />
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" disabled={submitting} className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
            {submitting ? "Guardando..." : "Crear"}
          </button>
          <button type="button" onClick={() => router.back()} className="border border-gray-300 px-6 py-2 rounded-lg text-sm hover:bg-gray-50">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
