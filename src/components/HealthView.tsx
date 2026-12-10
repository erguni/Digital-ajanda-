import React, { useState } from 'react';
import { Activity, Check, Pill, Plus, Stethoscope, Trash2 } from 'lucide-react';
import { PlannerState } from '../types/planner';

interface HealthViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
}

export const HealthView: React.FC<HealthViewProps> = ({ state, setState }) => {
  const [aptDoc, setAptDoc] = useState('');
  const [aptSpec, setAptSpec] = useState('');
  const [aptDate, setAptDate] = useState('');
  const [aptTime, setAptTime] = useState('');
  const [aptNotes, setAptNotes] = useState('');

  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medSched, setMedSched] = useState('');

  const [newMetricLabel, setNewMetricLabel] = useState('');
  const [newMetricUnit, setNewMetricUnit] = useState('');

  const [logDate, setLogDate] = useState('2026-12-09');
  const [logMetricId, setLogMetricId] = useState(state.healthMetrics[0]?.id || 'hm-1');
  const [logValue, setLogValue] = useState('');
  const [logNote, setLogNote] = useState('');

  const addAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptDoc.trim()) return;
    setState((prev) => ({
      ...prev,
      appointments: [
        {
          id: `apt-${Date.now()}`,
          doctor: aptDoc.trim(),
          specialty: aptSpec.trim() || 'Genel',
          date: aptDate,
          time: aptTime,
          location: '',
          notes: aptNotes.trim(),
          completed: false,
        },
        ...prev.appointments,
      ],
    }));
    setAptDoc('');
    setAptSpec('');
    setAptNotes('');
  };

  const toggleAppointment = (id: string) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id ? { ...a, completed: !a.completed } : a
      ),
    }));
  };

  const deleteAppointment = (id: string) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.filter((a) => a.id !== id),
    }));
  };

  const addMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName.trim()) return;
    setState((prev) => ({
      ...prev,
      medications: [
        ...prev.medications,
        {
          id: `med-${Date.now()}`,
          name: medName.trim(),
          dosage: medDosage.trim(),
          schedule: medSched.trim(),
          notes: '',
          active: true,
        },
      ],
    }));
    setMedName('');
    setMedDosage('');
    setMedSched('');
  };

  const toggleMedication = (id: string) => {
    setState((prev) => ({
      ...prev,
      medications: prev.medications.map((m) =>
        m.id === id ? { ...m, active: !m.active } : m
      ),
    }));
  };

  const deleteMedication = (id: string) => {
    setState((prev) => ({
      ...prev,
      medications: prev.medications.filter((m) => m.id !== id),
    }));
  };

  const addCustomMetricDef = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMetricLabel.trim()) return;
    const id = `hm-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      healthMetrics: [
        ...prev.healthMetrics,
        { id, label: newMetricLabel.trim(), unit: newMetricUnit.trim() },
      ],
    }));
    setLogMetricId(id);
    setNewMetricLabel('');
    setNewMetricUnit('');
  };

  const renameMetricLabel = (id: string, label: string) => {
    setState((prev) => ({
      ...prev,
      healthMetrics: prev.healthMetrics.map((m) => (m.id === id ? { ...m, label } : m)),
    }));
  };

  const addHealthLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logValue.trim()) return;
    setState((prev) => ({
      ...prev,
      healthLogs: [
        {
          id: `hl-${Date.now()}`,
          date: logDate,
          metricId: logMetricId,
          value: logValue.trim(),
          note: logNote.trim(),
        },
        ...prev.healthLogs,
      ],
    }));
    setLogValue('');
    setLogNote('');
  };

  const deleteHealthLog = (id: string) => {
    setState((prev) => ({
      ...prev,
      healthLogs: prev.healthLogs.filter((l) => l.id !== id),
    }));
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E2DACB] pb-5">
        <p className="text-xs font-medium text-[#9E3B42]">Zamanınız · 11</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
          Sağlık Takibi
        </h1>
        <p className="text-sm text-[#70685D] mt-1">
          Doktor randevularınız, düzenli ilaç & takviyeleriniz ve etiketini kendi koyduğunuz kişisel sağlık ölçümleriniz.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Appointments */}
        <section className="lg:col-span-6 bg-white border border-[#E2DACB] rounded-xl p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-3">
            <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-[#9E3B42]" />
              Doktor Randevuları
            </h2>
            <span className="text-xs font-mono tabular-nums text-[#70685D]">
              {state.appointments.filter((a) => !a.completed).length} yaklaşan
            </span>
          </div>

          <form onSubmit={addAppointment} className="space-y-2.5 no-print">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={aptDoc}
                onChange={(e) => setAptDoc(e.target.value)}
                placeholder="Doktor / Klinik"
                className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
              />
              <input
                type="text"
                value={aptSpec}
                onChange={(e) => setAptSpec(e.target.value)}
                placeholder="Branş (Diş, Göz...)"
                className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
              />
              <input
                type="date"
                value={aptDate}
                onChange={(e) => setAptDate(e.target.value)}
                className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
              />
              <input
                type="time"
                value={aptTime}
                onChange={(e) => setAptTime(e.target.value)}
                className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={aptNotes}
                onChange={(e) => setAptNotes(e.target.value)}
                placeholder="Sorulacak sorular / notlar..."
                className="flex-1 min-w-0 px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium bg-[#9E3B42] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
              >
                Ekle
              </button>
            </div>
          </form>

          <div className="divide-y divide-[#EFEAE0]">
            {state.appointments.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#8C8375]">
                Henüz kayıtlı randevu bulunmuyor.
              </p>
            ) : (
              state.appointments.map((apt) => (
                <div key={apt.id} className="py-3 flex items-start justify-between gap-3">
                  <button
                    onClick={() => toggleAppointment(apt.id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0"
                  >
                    <span
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        apt.completed
                          ? 'bg-[#9E3B42] border-[#9E3B42] text-white'
                          : 'border-[#C9BFA9] bg-[#FCFBF7]'
                      }`}
                    >
                      {apt.completed && <Check className="w-3 h-3" />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          apt.completed ? 'line-through text-[#A89F91]' : 'text-[#1E1C19]'
                        }`}
                      >
                        {apt.doctor} — {apt.specialty}
                      </p>
                      <p className="text-xs text-[#70685D] font-mono tabular-nums mt-0.5">
                        {apt.date} {apt.time}
                      </p>
                      {apt.notes && <p className="text-xs text-[#57524A] mt-1">{apt.notes}</p>}
                    </div>
                  </button>
                  <button
                    onClick={() => deleteAppointment(apt.id)}
                    className="p-1 text-[#A89F91] hover:text-[#9E3B42] no-print"
                    aria-label="Randevuyu sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Medications & Supplements */}
        <section className="lg:col-span-6 bg-white border border-[#E2DACB] rounded-xl p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-3">
            <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2">
              <Pill className="w-4 h-4 text-[#9E3B42]" />
              İlaçlar & Takviyeler
            </h2>
            <span className="text-xs font-mono tabular-nums text-[#70685D]">
              {state.medications.filter((m) => m.active).length} aktif
            </span>
          </div>

          <form onSubmit={addMedication} className="space-y-2.5 no-print">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder="İlaç / Takviye adı"
                className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
              />
              <input
                type="text"
                value={medDosage}
                onChange={(e) => setMedDosage(e.target.value)}
                placeholder="Doz (ör. 1 tablet)"
                className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={medSched}
                onChange={(e) => setMedSched(e.target.value)}
                placeholder="Kullanım zamanı (Sabah tok vb.)"
                className="flex-1 min-w-0 px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium bg-[#9E3B42] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
              >
                Ekle
              </button>
            </div>
          </form>

          <div className="divide-y divide-[#EFEAE0]">
            {state.medications.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#8C8375]">
                Henüz kayıtlı ilaç veya takviye yok.
              </p>
            ) : (
              state.medications.map((med) => (
                <div key={med.id} className="py-3 flex items-center justify-between gap-3">
                  <button
                    onClick={() => toggleMedication(med.id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0"
                  >
                    <span
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        med.active
                          ? 'bg-[#9E3B42] border-[#9E3B42] text-white'
                          : 'border-[#C9BFA9] bg-[#FCFBF7]'
                      }`}
                    >
                      {med.active && <Check className="w-3 h-3" />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          med.active ? 'text-[#1E1C19]' : 'text-[#A89F91] line-through'
                        }`}
                      >
                        {med.name}{' '}
                        {med.dosage && (
                          <span className="font-normal text-xs text-[#70685D]">({med.dosage})</span>
                        )}
                      </p>
                      <p className="text-xs text-[#70685D] mt-0.5">
                        {med.schedule} · {med.active ? 'Aktif kullanım' : 'Durduruldu'}
                      </p>
                    </div>
                  </button>
                  <button
                    onClick={() => deleteMedication(med.id)}
                    className="p-1 text-[#A89F91] hover:text-[#9E3B42] no-print"
                    aria-label="İlacı sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Custom-labeled Health Measurements */}
      <section className="bg-white border border-[#E2DACB] rounded-xl p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFEAE0] pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#9E3B42]" />
              Özel Etiketli Sağlık Ölçümleri
            </h2>
            <p className="text-xs text-[#70685D] mt-0.5">
              Ölçüm etiketlerini doğrudan düzenleyebilir veya yeni ölçüm türü ekleyebilirsiniz.
            </p>
          </div>

          <form onSubmit={addCustomMetricDef} className="flex flex-wrap gap-2 no-print">
            <input
              type="text"
              value={newMetricLabel}
              onChange={(e) => setNewMetricLabel(e.target.value)}
              placeholder="Yeni ölçüm (ör. Tansiyon)"
              className="px-3 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
            />
            <input
              type="text"
              value={newMetricUnit}
              onChange={(e) => setNewMetricUnit(e.target.value)}
              placeholder="Birim (mmHg)"
              className="w-24 px-3 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#FAF8F2] border border-[#DDD5C5] text-[#1E1C19] rounded-lg hover:bg-[#EFEAE0] whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Etiket Ekle
            </button>
          </form>
        </div>

        {/* Editable Metric Labels */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {state.healthMetrics.map((m) => (
            <div
              key={m.id}
              className="p-3 rounded-lg border border-[#E5DEC9] bg-[#FAF8F2] space-y-1.5"
            >
              <label className="text-[11px] font-medium text-[#70685D] block">
                Ölçüm Etiketi ({m.unit || 'birimsiz'})
              </label>
              <input
                type="text"
                value={m.label}
                onChange={(e) => renameMetricLabel(m.id, e.target.value)}
                className="w-full px-2.5 py-1.5 text-sm font-medium text-[#1E1C19] bg-white border border-[#DDD5C5] rounded focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
              />
            </div>
          ))}
        </div>

        {/* Add Log */}
        <form onSubmit={addHealthLog} className="flex flex-wrap gap-2 no-print">
          <input
            type="date"
            value={logDate}
            onChange={(e) => setLogDate(e.target.value)}
            className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
          />
          <select
            value={logMetricId}
            onChange={(e) => setLogMetricId(e.target.value)}
            className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
          >
            {state.healthMetrics.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label} ({m.unit})
              </option>
            ))}
          </select>
          <input
            type="text"
            value={logValue}
            onChange={(e) => setLogValue(e.target.value)}
            placeholder="Ölçüm değeri"
            className="w-36 px-3 py-2 text-sm font-mono bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
          />
          <input
            type="text"
            value={logNote}
            onChange={(e) => setLogNote(e.target.value)}
            placeholder="Kısa not..."
            className="flex-1 min-w-[160px] px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E3B42]"
          />
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium bg-[#9E3B42] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
          >
            Kaydet
          </button>
        </form>

        <div className="divide-y divide-[#EFEAE0]">
          {state.healthLogs.length === 0 ? (
            <p className="py-5 text-center text-sm text-[#8C8375]">
              Henüz ölçüm kaydı girilmedi.
            </p>
          ) : (
            state.healthLogs.map((log) => {
              const def = state.healthMetrics.find((m) => m.id === log.metricId);
              return (
                <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                    <span className="text-xs font-mono tabular-nums text-[#70685D]">{log.date}</span>
                    <span className="font-medium text-[#1E1C19]">{def?.label || 'Ölçüm'}:</span>
                    <span className="font-mono font-semibold text-[#9E3B42]">
                      {log.value} {def?.unit}
                    </span>
                    {log.note && <span className="text-xs text-[#70685D]">— {log.note}</span>}
                  </div>
                  <button
                    onClick={() => deleteHealthLog(log.id)}
                    className="p-1 text-[#A89F91] hover:text-[#9E3B42] no-print shrink-0"
                    aria-label="Ölçümü sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
