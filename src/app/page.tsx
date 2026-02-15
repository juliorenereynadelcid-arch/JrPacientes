"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const [stats, setStats] = useState({ students: 0, patients: 0, activeCases: 0, pendingFollowUps: 0 });
  const [recentCases, setRecentCases] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/students").then((r) => r.json()),
      fetch("/api/patients").then((r) => r.json()),
      fetch("/api/cases").then((r) => r.json()),
    ]).then(([students, patients, cases]) => {
      setStats({
        students: students.length,
        patients: patients.length,
        activeCases: cases.filter((c: any) => c.status === "active" || c.status === "follow_up").length,
        pendingFollowUps: cases.reduce((acc: number, c: any) => acc + (c._count?.followUps || 0), 0),
      });
      setRecentCases(cases.slice(0, 5));
    });
  }, []);

  const cards = [
    { label: "Estudiantes", value: stats.students, href: "/estudiantes", color: "bg-blue-500" },
    { label: "Pacientes", value: stats.patients, href: "/pacientes", color: "bg-green-500" },
    { label: "Casos Activos", value: stats.activeCases, href: "/casos", color: "bg-amber-500" },
    { label: "Seguimientos", value: stats.pendingFollowUps, href: "/casos", color: "bg-purple-500" },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Panel de Control</h1>
      <p className="text-gray-500 mb-8">Sistema de Gestión de Casos Clínicos de Endodoncia</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="block">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition">
              <div className={`${card.color} w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl font-bold mb-4`}>
                {card.value}
              </div>
              <h3 className="text-gray-700 font-semibold">{card.label}</h3>
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Casos Recientes</h2>
          <Link href="/casos/nuevo" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition">
            + Nuevo Caso
          </Link>
        </div>
        {recentCases.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No hay casos registrados aún.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-3 font-medium">No. Caso</th>
                <th className="pb-3 font-medium">Paciente</th>
                <th className="pb-3 font-medium">Estudiante</th>
                <th className="pb-3 font-medium">Diente</th>
                <th className="pb-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody>
              {recentCases.map((c: any) => (
                <tr key={c.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-3">
                    <Link href={`/casos/${c.id}`} className="text-indigo-600 hover:underline font-medium">
                      {c.caseNumber}
                    </Link>
                  </td>
                  <td className="py-3">{c.patient?.firstName} {c.patient?.lastName}</td>
                  <td className="py-3">{c.student?.firstName} {c.student?.lastName}</td>
                  <td className="py-3">{c.tooth}</td>
                  <td className="py-3">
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
