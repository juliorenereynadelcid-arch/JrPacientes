"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function CasoDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [caso, setCaso] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("notes");
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [showFollowUpForm, setShowFollowUpForm] = useState(false);
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);

  const [noteForm, setNoteForm] = useState({ description: "", treatment: "", findings: "", nextSteps: "" });
  const [followUpForm, setFollowUpForm] = useState({ scheduledDate: "", observations: "" });
  const [transferForm, setTransferForm] = useState({ toStudentId: "", reason: "", notes: "" });

  const reload = () => {
    fetch(`/api/cases/${id}`).then((r) => r.json()).then(setCaso);
  };

  useEffect(() => {
    reload();
    fetch("/api/students").then((r) => r.json()).then((s) => setStudents(s.filter((st: any) => st.active)));
  }, [id]);

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/cases/${id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(noteForm),
    });
    setNoteForm({ description: "", treatment: "", findings: "", nextSteps: "" });
    setShowNoteForm(false);
    reload();
  };

  const addFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/cases/${id}/followups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...followUpForm, scheduledDate: new Date(followUpForm.scheduledDate).toISOString() }),
    });
    setFollowUpForm({ scheduledDate: "", observations: "" });
    setShowFollowUpForm(false);
    reload();
  };

  const completeFollowUp = async (followUpId: string) => {
    await fetch(`/api/cases/${id}/followups`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ followUpId, status: "completed", completedDate: new Date().toISOString() }),
    });
    reload();
  };

  const transferCase = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/cases/${id}/transfer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...transferForm, fromStudentId: caso.studentId }),
    });
    setTransferForm({ toStudentId: "", reason: "", notes: "" });
    setShowTransferForm(false);
    reload();
  };

  const updateStatus = async (status: string) => {
    await fetch(`/api/cases/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, endDate: status === "completed" ? new Date().toISOString() : null }),
    });
    reload();
  };

  const uploadImage = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    formData.set("caseId", id as string);
    await fetch("/api/upload", { method: "POST", body: formData });
    setShowImageUpload(false);
    form.reset();
    reload();
  };

  const uploadNoteImage = async (noteId: string, file: File) => {
    const formData = new FormData();
    formData.set("file", file);
    formData.set("caseId", id as string);
    formData.set("noteId", noteId);
    await fetch("/api/upload", { method: "POST", body: formData });
    reload();
  };

  if (!caso) return <p className="text-center py-12 text-gray-400">Cargando...</p>;

  const tabs = [
    { key: "notes", label: `Notas de Evolución (${caso.evolutionNotes?.length || 0})` },
    { key: "followups", label: `Seguimientos (${caso.followUps?.length || 0})` },
    { key: "images", label: `Imágenes (${caso.images?.length || 0})` },
    { key: "transfers", label: `Transferencias (${caso.transfers?.length || 0})` },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Caso {caso.caseNumber}</h1>
          <p className="text-gray-500 mt-1">Diente {caso.tooth} | Inicio: {new Date(caso.startDate).toLocaleDateString("es-MX")}</p>
        </div>
        <div className="flex gap-2">
          <select value={caso.status} onChange={(e) => updateStatus(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm">
            <option value="active">Activo</option>
            <option value="follow_up">En Seguimiento</option>
            <option value="completed">Completado</option>
          </select>
          <button onClick={() => setShowTransferForm(true)}
            className="bg-amber-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-amber-600 transition">
            Transferir
          </button>
          <button onClick={() => router.back()}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-200 transition">
            Volver
          </button>
        </div>
      </div>

      {/* Case Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Paciente</h3>
          <Link href={`/pacientes/${caso.patient?.id}`} className="text-indigo-600 hover:underline font-semibold">
            {caso.patient?.firstName} {caso.patient?.lastName}
          </Link>
          <p className="text-sm text-gray-500 mt-1">{caso.patient?.phone || "Sin teléfono"}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Estudiante Responsable</h3>
          <Link href={`/estudiantes/${caso.student?.id}`} className="text-indigo-600 hover:underline font-semibold">
            {caso.student?.firstName} {caso.student?.lastName}
          </Link>
          <p className="text-sm text-gray-500 mt-1">{caso.student?.enrollmentYear}-{caso.student?.graduationYear}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Diagnóstico</h3>
          <p className="text-sm text-gray-800">{caso.diagnosis}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <h3 className="text-sm font-medium text-gray-500 mb-2">Plan de Tratamiento</h3>
        <p className="text-sm text-gray-800">{caso.treatmentPlan}</p>
        {caso.notes && (
          <>
            <h3 className="text-sm font-medium text-gray-500 mb-2 mt-4">Notas</h3>
            <p className="text-sm text-gray-800">{caso.notes}</p>
          </>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 border-b">
        {tabs.map((tab) => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-3 text-sm font-medium transition border-b-2 -mb-px ${
              activeTab === tab.key ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Evolution Notes Tab */}
      {activeTab === "notes" && (
        <div>
          <button onClick={() => setShowNoteForm(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition mb-4">
            + Nueva Nota de Evolución
          </button>

          {showNoteForm && (
            <form onSubmit={addNote} className="bg-white rounded-xl border border-gray-200 p-6 mb-4 space-y-3">
              <h3 className="font-semibold text-gray-800">Nueva Nota de Evolución</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción del procedimiento</label>
                <textarea required value={noteForm.description} onChange={(e) => setNoteForm({ ...noteForm, description: e.target.value })}
                  rows={3} className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tratamiento realizado</label>
                <textarea value={noteForm.treatment} onChange={(e) => setNoteForm({ ...noteForm, treatment: e.target.value })}
                  rows={2} className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hallazgos</label>
                <textarea value={noteForm.findings} onChange={(e) => setNoteForm({ ...noteForm, findings: e.target.value })}
                  rows={2} className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Próximos pasos</label>
                <textarea value={noteForm.nextSteps} onChange={(e) => setNoteForm({ ...noteForm, nextSteps: e.target.value })}
                  rows={2} className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm">Guardar</button>
                <button type="button" onClick={() => setShowNoteForm(false)} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm">Cancelar</button>
              </div>
            </form>
          )}

          <div className="space-y-4">
            {caso.evolutionNotes?.map((note: any) => (
              <div key={note.id} className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-sm text-gray-500">{new Date(note.date).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" })}</span>
                  <label className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg text-xs cursor-pointer hover:bg-indigo-100">
                    + Imagen
                    <input type="file" accept="image/*" className="hidden"
                      onChange={(e) => e.target.files?.[0] && uploadNoteImage(note.id, e.target.files[0])} />
                  </label>
                </div>
                <p className="text-sm text-gray-800 mb-2"><strong>Procedimiento:</strong> {note.description}</p>
                {note.treatment && <p className="text-sm text-gray-700 mb-1"><strong>Tratamiento:</strong> {note.treatment}</p>}
                {note.findings && <p className="text-sm text-gray-700 mb-1"><strong>Hallazgos:</strong> {note.findings}</p>}
                {note.nextSteps && <p className="text-sm text-gray-700 mb-1"><strong>Próximos pasos:</strong> {note.nextSteps}</p>}
                {note.images?.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {note.images.map((img: any) => (
                      <a key={img.id} href={img.path} target="_blank" rel="noopener noreferrer">
                        <img src={img.path} alt={img.description || img.filename} className="w-24 h-24 object-cover rounded-lg border" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {!caso.evolutionNotes?.length && <p className="text-gray-400 text-center py-8">Sin notas de evolución.</p>}
          </div>
        </div>
      )}

      {/* Follow-ups Tab */}
      {activeTab === "followups" && (
        <div>
          <button onClick={() => setShowFollowUpForm(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition mb-4">
            + Programar Seguimiento
          </button>

          {showFollowUpForm && (
            <form onSubmit={addFollowUp} className="bg-white rounded-xl border border-gray-200 p-6 mb-4 space-y-3">
              <h3 className="font-semibold text-gray-800">Nuevo Seguimiento</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha programada</label>
                <input type="date" required value={followUpForm.scheduledDate}
                  onChange={(e) => setFollowUpForm({ ...followUpForm, scheduledDate: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
                <textarea value={followUpForm.observations}
                  onChange={(e) => setFollowUpForm({ ...followUpForm, observations: e.target.value })}
                  rows={2} className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm">Guardar</button>
                <button type="button" onClick={() => setShowFollowUpForm(false)} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm">Cancelar</button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {caso.followUps?.map((fu: any) => (
              <div key={fu.id} className="bg-white rounded-xl border border-gray-100 p-5 flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-800">{new Date(fu.scheduledDate).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" })}</p>
                  {fu.observations && <p className="text-sm text-gray-500 mt-1">{fu.observations}</p>}
                  {fu.completedDate && <p className="text-xs text-gray-400 mt-1">Completado: {new Date(fu.completedDate).toLocaleDateString("es-MX")}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    fu.status === "pending" ? "bg-amber-100 text-amber-700" :
                    fu.status === "completed" ? "bg-green-100 text-green-700" :
                    "bg-red-100 text-red-700"
                  }`}>
                    {fu.status === "pending" ? "Pendiente" : fu.status === "completed" ? "Completado" : "No asistió"}
                  </span>
                  {fu.status === "pending" && (
                    <button onClick={() => completeFollowUp(fu.id)}
                      className="bg-green-500 text-white px-3 py-1 rounded-lg text-xs hover:bg-green-600">
                      Marcar completado
                    </button>
                  )}
                </div>
              </div>
            ))}
            {!caso.followUps?.length && <p className="text-gray-400 text-center py-8">Sin seguimientos programados.</p>}
          </div>
        </div>
      )}

      {/* Images Tab */}
      {activeTab === "images" && (
        <div>
          <button onClick={() => setShowImageUpload(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition mb-4">
            + Subir Imagen
          </button>

          {showImageUpload && (
            <form onSubmit={uploadImage} className="bg-white rounded-xl border border-gray-200 p-6 mb-4 space-y-3">
              <h3 className="font-semibold text-gray-800">Subir Imagen</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Archivo</label>
                <input type="file" name="file" accept="image/*" required className="w-full text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de imagen</label>
                <select name="imageType" className="w-full border rounded-lg px-3 py-2 text-sm">
                  <option value="radiograph">Radiografía</option>
                  <option value="photo">Fotografía clínica</option>
                  <option value="cbct">CBCT</option>
                  <option value="other">Otro</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <input type="text" name="description" className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="Ej: Radiografía periapical inicial" />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm">Subir</button>
                <button type="button" onClick={() => setShowImageUpload(false)} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm">Cancelar</button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {caso.images?.map((img: any) => (
              <a key={img.id} href={img.path} target="_blank" rel="noopener noreferrer"
                className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition">
                <img src={img.path} alt={img.description || img.filename} className="w-full h-40 object-cover" />
                <div className="p-3">
                  <p className="text-xs font-medium text-gray-800 truncate">{img.description || img.filename}</p>
                  <p className="text-xs text-gray-400">{img.imageType === "radiograph" ? "Radiografía" : img.imageType === "photo" ? "Foto" : img.imageType === "cbct" ? "CBCT" : img.imageType}</p>
                  <p className="text-xs text-gray-400">{new Date(img.uploadedAt).toLocaleDateString("es-MX")}</p>
                </div>
              </a>
            ))}
          </div>
          {!caso.images?.length && <p className="text-gray-400 text-center py-8">Sin imágenes.</p>}
        </div>
      )}

      {/* Transfers Tab */}
      {activeTab === "transfers" && (
        <div>
          <div className="space-y-3">
            {caso.transfers?.map((t: any) => (
              <div key={t.id} className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-800">
                      {t.fromStudent?.firstName} {t.fromStudent?.lastName} → {t.toStudent?.firstName} {t.toStudent?.lastName}
                    </p>
                    <p className="text-sm text-gray-500 mt-1"><strong>Motivo:</strong> {t.reason}</p>
                    {t.notes && <p className="text-sm text-gray-500 mt-1"><strong>Notas:</strong> {t.notes}</p>}
                  </div>
                  <span className="text-sm text-gray-400">{new Date(t.transferDate).toLocaleDateString("es-MX")}</span>
                </div>
              </div>
            ))}
            {!caso.transfers?.length && <p className="text-gray-400 text-center py-8">Sin transferencias registradas.</p>}
          </div>
        </div>
      )}

      {/* Transfer Modal */}
      {showTransferForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <form onSubmit={transferCase} className="bg-white rounded-xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-bold text-gray-800 text-lg">Transferir Caso</h3>
            <p className="text-sm text-gray-500">
              Estudiante actual: <strong>{caso.student?.firstName} {caso.student?.lastName}</strong>
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nuevo estudiante responsable</label>
              <select required value={transferForm.toStudentId}
                onChange={(e) => setTransferForm({ ...transferForm, toStudentId: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm">
                <option value="">Seleccionar...</option>
                {students.filter((s) => s.id !== caso.studentId).map((s) => (
                  <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.enrollmentYear}-{s.graduationYear})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Motivo de transferencia</label>
              <textarea required value={transferForm.reason}
                onChange={(e) => setTransferForm({ ...transferForm, reason: e.target.value })}
                rows={2} className="w-full border rounded-lg px-3 py-2 text-sm"
                placeholder="Ej: Egreso del estudiante, cambio de rotación..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notas adicionales</label>
              <textarea value={transferForm.notes}
                onChange={(e) => setTransferForm({ ...transferForm, notes: e.target.value })}
                rows={2} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="bg-amber-500 text-white px-4 py-2 rounded-lg text-sm flex-1">Transferir</button>
              <button type="button" onClick={() => setShowTransferForm(false)} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm flex-1">Cancelar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
