"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function PacienteDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [patient, setPatient] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    fetch(`/api/patients/${id}`).then((r) => r.json()).then((data) => {
      setPatient(data);
      setForm(data);
    });
  }, [id]);

  const handleSave = async () => {
    const { id: _id, cases: _cases, _count: _c, createdAt: _ca, updatedAt: _ua, ...data } = form;
    if (typeof data.birthDate === "string" && !data.birthDate.includes("T")) {
      data.birthDate = new Date(data.birthDate).toISOString();
    }
    await fetch(`/api/patients/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setPatient({ ...patient, ...data });
    setEditing(false);
  };

  if (!patient) return <p className="text-center py-12 text-gray-400">Cargando...</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{patient.firstName} {patient.lastName}</h1>
        <div className="flex gap-2">
          <button onClick={() => setEditing(!editing)}
            className="bg-amber-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-amber-600 transition">
            {editing ? "Cancelar" : "Editar"}
          </button>
          <button onClick={() => router.back()}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-200 transition">
            Volver
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Información Personal</h2>
          {editing ? (
            <div className="space-y-3">
              <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Nombre" />
              <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Apellido" />
              <input type="date" value={form.birthDate?.split("T")[0] || ""}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" />
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm">
                <option>Masculino</option><option>Femenino</option><option>Otro</option>
              </select>
              <input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Teléfono" />
              <input value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Email" />
              <textarea value={form.medicalHistory || ""} onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" rows={3} placeholder="Historial médico" />
              <textarea value={form.allergies || ""} onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" rows={2} placeholder="Alergias" />
              <button onClick={handleSave} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm w-full hover:bg-indigo-700">
                Guardar Cambios
              </button>
            </div>
          ) : (
            <dl className="space-y-2 text-sm">
              <div><dt className="text-gray-500">Fecha de Nacimiento</dt><dd className="font-medium">{new Date(patient.birthDate).toLocaleDateString("es-MX")}</dd></div>
              <div><dt className="text-gray-500">Género</dt><dd className="font-medium">{patient.gender}</dd></div>
              <div><dt className="text-gray-500">Teléfono</dt><dd className="font-medium">{patient.phone || "-"}</dd></div>
              <div><dt className="text-gray-500">Email</dt><dd className="font-medium">{patient.email || "-"}</dd></div>
              <div><dt className="text-gray-500">Dirección</dt><dd className="font-medium">{patient.address || "-"}</dd></div>
              <div><dt className="text-gray-500">Historial Médico</dt><dd className="font-medium">{patient.medicalHistory || "-"}</dd></div>
              <div><dt className="text-gray-500">Alergias</dt><dd className="font-medium">{patient.allergies || "-"}</dd></div>
            </dl>
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Casos Clínicos ({patient.cases?.length || 0})</h2>
          {!patient.cases?.length ? (
            <p className="text-gray-400 text-center py-8">Sin casos clínicos.</p>
          ) : (
            <div className="space-y-4">
              {patient.cases.map((c: any) => (
                <div key={c.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <Link href={`/casos/${c.id}`} className="text-indigo-600 hover:underline font-medium">{c.caseNumber}</Link>
                      <p className="text-sm text-gray-500 mt-1">Diente: {c.tooth} | Dx: {c.diagnosis}</p>
                      <p className="text-sm text-gray-500">Estudiante: {c.student?.firstName} {c.student?.lastName}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      c.status === "active" ? "bg-green-100 text-green-700" :
                      c.status === "follow_up" ? "bg-amber-100 text-amber-700" :
                      "bg-blue-100 text-blue-700"}`}>
                      {c.status === "active" ? "Activo" : c.status === "follow_up" ? "Seguimiento" : "Completado"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
