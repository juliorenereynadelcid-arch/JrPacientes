"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function PacientesPage() {
  const [patients, setPatients] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/patients").then((r) => r.json()).then(setPatients);
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar este paciente?")) return;
    await fetch(`/api/patients/${id}`, { method: "DELETE" });
    setPatients((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Pacientes</h1>
        <Link href="/pacientes/nuevo" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition">
          + Nuevo Paciente
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {patients.length === 0 ? (
          <p className="text-gray-400 text-center py-12">No hay pacientes registrados.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-500">
                <th className="px-6 py-3 font-medium">Nombre</th>
                <th className="px-6 py-3 font-medium">Fecha Nac.</th>
                <th className="px-6 py-3 font-medium">Género</th>
                <th className="px-6 py-3 font-medium">Teléfono</th>
                <th className="px-6 py-3 font-medium">Casos</th>
                <th className="px-6 py-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p: any) => (
                <tr key={p.id} className="border-t hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">
                    <Link href={`/pacientes/${p.id}`} className="text-indigo-600 hover:underline">
                      {p.firstName} {p.lastName}
                    </Link>
                  </td>
                  <td className="px-6 py-4">{new Date(p.birthDate).toLocaleDateString("es-MX")}</td>
                  <td className="px-6 py-4">{p.gender}</td>
                  <td className="px-6 py-4">{p.phone || "-"}</td>
                  <td className="px-6 py-4">{p._count?.cases || 0}</td>
                  <td className="px-6 py-4">
                    <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-700 text-xs">
                      Eliminar
                    </button>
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
