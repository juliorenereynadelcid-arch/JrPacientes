"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function EstudianteDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [student, setStudent] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    fetch(`/api/students/${id}`).then((r) => r.json()).then((data) => {
      setStudent(data);
      setForm(data);
    });
  }, [id]);

  const handleSave = async () => {
    const { id: _id, cases: _cases, _count: _c, createdAt: _ca, updatedAt: _ua, ...data } = form;
    await fetch(`/api/students/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setStudent({ ...student, ...data });
    setEditing(false);
  };

  if (!student) return <p className="text-center py-12 text-gray-400">Cargando...</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          {student.firstName} {student.lastName}
        </h1>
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
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Email" />
              <input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Teléfono" />
              <input type="number" value={form.enrollmentYear} onChange={(e) => setForm({ ...form, enrollmentYear: parseInt(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Año ingreso" />
              <input type="number" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: parseInt(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Año egreso" />
              <button onClick={handleSave} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm w-full hover:bg-indigo-700">
                Guardar Cambios
              </button>
            </div>
          ) : (
            <dl className="space-y-2 text-sm">
              <div><dt className="text-gray-500">Email</dt><dd className="font-medium">{student.email}</dd></div>
              <div><dt className="text-gray-500">Teléfono</dt><dd className="font-medium">{student.phone || "-"}</dd></div>
              <div><dt className="text-gray-500">Año de Ingreso</dt><dd className="font-medium">{student.enrollmentYear}</dd></div>
              <div><dt className="text-gray-500">Año de Egreso</dt><dd className="font-medium">{student.graduationYear}</dd></div>
              <div><dt className="text-gray-500">Estado</dt>
                <dd><span className={`px-2 py-1 rounded-full text-xs font-medium ${student.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                  {student.active ? "Activo" : "Inactivo"}</span></dd>
              </div>
            </dl>
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Casos Asignados ({student.cases?.length || 0})</h2>
          {!student.cases?.length ? (
            <p className="text-gray-400 text-center py-8">Sin casos asignados.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-3 font-medium">Caso</th>
                  <th className="pb-3 font-medium">Paciente</th>
                  <th className="pb-3 font-medium">Diente</th>
                  <th className="pb-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody>
                {student.cases.map((c: any) => (
                  <tr key={c.id} className="border-b last:border-0">
                    <td className="py-3"><Link href={`/casos/${c.id}`} className="text-indigo-600 hover:underline">{c.caseNumber}</Link></td>
                    <td className="py-3">{c.patient?.firstName} {c.patient?.lastName}</td>
                    <td className="py-3">{c.tooth}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        c.status === "active" ? "bg-green-100 text-green-700" :
                        c.status === "follow_up" ? "bg-amber-100 text-amber-700" :
                        "bg-blue-100 text-blue-700"}`}>
                        {c.status === "active" ? "Activo" : c.status === "follow_up" ? "Seguimiento" : "Completado"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
