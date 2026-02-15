"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function NuevoCasoPage() {
  const router = useRouter();
  const [patients, setPatients] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [form, setForm] = useState({
    patientId: "", studentId: "", tooth: "", diagnosis: "", treatmentPlan: "", notes: "",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/patients").then((r) => r.json()),
      fetch("/api/students").then((r) => r.json()),
    ]).then(([p, s]) => {
      setPatients(p);
      setStudents(s.filter((st: any) => st.active));
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    router.push(`/casos/${data.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Nuevo Caso Clínico</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Paciente</label>
          <select required value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
            <option value="">Seleccionar paciente...</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Estudiante Responsable</label>
          <select required value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
            <option value="">Seleccionar estudiante...</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.enrollmentYear}-{s.graduationYear})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Diente (nomenclatura)</label>
          <input type="text" required value={form.tooth}
            onChange={(e) => setForm({ ...form, tooth: e.target.value })}
            placeholder="Ej: 1.1, 2.6, 4.8"
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Diagnóstico</label>
          <textarea required value={form.diagnosis}
            onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
            rows={3} placeholder="Diagnóstico pulpar y periapical..."
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Plan de Tratamiento</label>
          <textarea required value={form.treatmentPlan}
            onChange={(e) => setForm({ ...form, treatmentPlan: e.target.value })}
            rows={3} placeholder="Descripción del plan de tratamiento endodóntico..."
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notas Adicionales</label>
          <textarea value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            rows={2} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
        </div>
        <div className="flex gap-3 pt-4">
          <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-indigo-700 transition">
            Crear Caso
          </button>
          <button type="button" onClick={() => router.back()} className="bg-gray-100 text-gray-700 px-6 py-2 rounded-lg text-sm hover:bg-gray-200 transition">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
