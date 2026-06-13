"use client";

import Link from "next/link";
import type { Application, ApplicationStatus } from "@/types";
import { StatusBadge } from "./StatusBadge";
import { applicationsApi } from "@/lib/api";

interface Props {
  applications: Application[];
  onStatusChange?: () => void;
}

export function ApplicationTable({ applications, onStatusChange }: Props) {
  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar esta postulación?")) return;
    await applicationsApi.delete(id);
    onStatusChange?.();
  }

  if (applications.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        No hay postulaciones. <Link href="/applications/new" className="text-blue-600 hover:underline">Crear una</Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-gray-200 text-left text-gray-500">
            <th className="pb-3 pr-4 font-medium">Puesto</th>
            <th className="pb-3 pr-4 font-medium">Estado</th>
            <th className="pb-3 pr-4 font-medium">Fecha</th>
            <th className="pb-3 pr-4 font-medium">Stack</th>
            <th className="pb-3 font-medium">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-3 pr-4">
                <Link href={`/applications/${app.id}`} className="font-medium hover:text-blue-600">
                  {app.job_title}
                </Link>
              </td>
              <td className="py-3 pr-4">
                <StatusBadge status={app.status} />
              </td>
              <td className="py-3 pr-4 text-gray-500">
                {app.application_date ?? "—"}
              </td>
              <td className="py-3 pr-4 text-gray-500">
                {app.tech_stack?.slice(0, 3).join(", ") ?? "—"}
              </td>
              <td className="py-3">
                <div className="flex gap-2">
                  <Link href={`/applications/${app.id}`} className="text-blue-600 hover:underline">Ver</Link>
                  <button
                    onClick={() => handleDelete(app.id)}
                    className="text-red-500 hover:underline"
                  >
                    Borrar
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
