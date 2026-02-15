"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function CasosPage() {
  const [cases, setCases] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const url = filter === "all" ? "/api/cases" : `/api/cases?status=${filter}`;
    fetch(url).then((r) => r.json()).then(setCases);
  }, [filter]);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Casos Clínicos</h1>
        <Link href="/casos/nuevo" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition">
          + Nuevo Caso
        </Link>
      </div>

      <div className="flex gap-2 mb-6">
        {[
          { key: "all", label: "Todos" },
          { key: "active", label: "Activos" },
          { key: "follow_up", label: "En Seguimiento" },
          { key: "completed", label: "Completados" },
          { key: "transferred", label: "Transferidos" },
        ].map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-lg text-sm transition ${filter === f.key ? "bg-indigo-600 text-white" : "bg-white text-gray-600 border hover:bg-gray-50"}`}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {cases.length === 0 ? (
          <p className="text-gray-400 text-center py-12">No hay casos registrados.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-500">
                <th className="px-6 py-3 font-medium">No. Caso</th>
                <th className="px-6 py-3 font-medium">Paciente</th>
                <th className="px-6 py-3 font-medium">Estudiante</th>
                <th className="px-6 py-3 font-medium">Diente</th>
                <th className="px-6 py-3 font-medium">Diagnóstico</th>
                <th className="px-6 py-3 font-medium">Notas</th>
                <th className="px-6 py-3 font-medium">Seguimientos</th>
                <th className="px-6 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c: any) => (
                <tr key={c.id} className="border-t hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">
                    <Link href={`/casos/${c.id}`} className="text-indigo-600 hover:underline">
                      {c.caseNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-4">{c.patient?.firstName} {c.patient?.lastName}</td>
                  <td className="px-6 py-4">{c.student?.firstName} {c.student?.lastName}</td>
                  <td className="px-6 py-4">{c.tooth}</td>
                  <td className="px-6 py-4 max-w-[200px] truncate">{c.diagnosis}</td>
                  <td className="px-6 py-4">{c._count?.evolutionNotes || 0}</td>
                  <td className="px-6 py-4">{c._count?.followUps || 0}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      c.status === "active" ? "bg-green-100 text-green-700" :
                      c.status === "follow_up" ? "bg-amber-100 text-amber-700" :
                      c.status === "completed" ? "bg-blue-100 text-blue-700" :
                      "bg-gray-100 text-gray-700"
                    }`}>
                      {c.status === "active" ? "Activo" :
                       c.status === "follow_up" ? "En seguimiento" :
                       c.status === "completed" ? "Completado" : "Transferido"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
