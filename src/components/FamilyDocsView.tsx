import React, { useState } from 'react';
import { FileClock, Plus, Trash2, Users } from 'lucide-react';
import { PlannerState } from '../types/planner';

interface FamilyDocsViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
}

export const FamilyDocsView: React.FC<FamilyDocsViewProps> = ({ state, setState }) => {
  const [memName, setMemName] = useState('');
  const [memRel, setMemRel] = useState('');
  const [memBirth, setMemBirth] = useState('');
  const [memBlood, setMemBlood] = useState('');
  const [memAllergy, setMemAllergy] = useState('');
  const [memSizes, setMemSizes] = useState('');
  const [memNotes, setMemNotes] = useState('');

  const [docTitle, setDocTitle] = useState('');
  const [docOwner, setDocOwner] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [docExpiry, setDocExpiry] = useState('');
  const [docNotes, setDocNotes] = useState('');

  const addFamilyMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memName.trim()) return;
    setState((prev) => ({
      ...prev,
      familyMembers: [
        ...prev.familyMembers,
        {
          id: `fam-${Date.now()}`,
          name: memName.trim(),
          relation: memRel.trim() || 'Aile Üyesi',
          birthDate: memBirth.trim(),
          bloodType: memBlood.trim(),
          allergies: memAllergy.trim() || 'Yok',
          sizes: memSizes.trim(),
          notes: memNotes.trim(),
        },
      ],
    }));
    setMemName('');
    setMemRel('');
    setMemBirth('');
    setMemBlood('');
    setMemAllergy('');
    setMemSizes('');
    setMemNotes('');
  };

  const deleteMember = (id: string) => {
    setState((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.filter((m) => m.id !== id),
    }));
  };

  const addDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docExpiry) return;
    setState((prev) => ({
      ...prev,
      expiringDocs: [
        ...prev.expiringDocs,
        {
          id: `doc-${Date.now()}`,
          title: docTitle.trim(),
          ownerName: docOwner.trim() || state.settings.ownerName,
          docNumber: docNumber.trim(),
          expiryDate: docExpiry,
          notes: docNotes.trim(),
        },
      ],
    }));
    setDocTitle('');
    setDocOwner('');
    setDocNumber('');
    setDocExpiry('');
    setDocNotes('');
  };

  const deleteDoc = (id: string) => {
    setState((prev) => ({
      ...prev,
      expiringDocs: prev.expiringDocs.filter((d) => d.id !== id),
    }));
  };

  const getDaysRemaining = (dateStr: string) => {
    const target = new Date(dateStr);
    const now = new Date('2026-12-09');
    return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E2DACB] pb-5">
        <p className="text-xs font-medium text-[#7B543E]">Ev · 09</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
          Aile Bilgi Kartları & Belgeler
        </h1>
        <p className="text-sm text-[#70685D] mt-1">
          Her aile üyesi için temel bilgiler ve pasaport, sigorta, ehliyet gibi süresi dolan belgelerin takibi.
        </p>
      </div>

      {/* Family Member Cards */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2">
          <Users className="w-4 h-4 text-[#7B543E]" />
          Aile Üyeleri Bilgi Kartları
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.familyMembers.map((mem) => (
            <div
              key={mem.id}
              className="bg-white border border-[#E2DACB] rounded-xl p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2 border-b border-[#EFEAE0] pb-2">
                <div>
                  <span className="text-xs text-[#70685D]">{mem.relation}</span>
                  <h3 className="text-lg font-semibold text-[#1E1C19] font-display">{mem.name}</h3>
                </div>
                <button
                  onClick={() => deleteMember(mem.id)}
                  className="p-1 text-[#C5BBA5] hover:text-red-600 no-print"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <dl className="grid grid-cols-2 gap-y-2 text-xs">
                <dt className="text-[#70685D]">Doğum Tarihi:</dt>
                <dd className="text-[#1E1C19] font-medium">{mem.birthDate || '—'}</dd>
                <dt className="text-[#70685D]">Kan Grubu:</dt>
                <dd className="text-[#1E1C19] font-medium font-mono">{mem.bloodType || '—'}</dd>
                <dt className="text-[#70685D]">Alerjiler:</dt>
                <dd className="text-[#1E1C19] font-medium">{mem.allergies || 'Yok'}</dd>
                <dt className="text-[#70685D]">Beden / Ayakkabı:</dt>
                <dd className="text-[#1E1C19] font-medium">{mem.sizes || '—'}</dd>
              </dl>
              {mem.notes && (
                <p className="text-xs text-[#57524A] pt-2 border-t border-[#EFEAE0]">{mem.notes}</p>
              )}
            </div>
          ))}

          <form
            onSubmit={addFamilyMember}
            className="bg-[#FAF8F2] border border-dashed border-[#C5BBA5] rounded-xl p-5 space-y-2.5 no-print"
          >
            <h3 className="text-sm font-semibold text-[#1E1C19] font-display">
              Yeni Aile Üyesi Ekle
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={memName}
                onChange={(e) => setMemName(e.target.value)}
                placeholder="Ad Soyad"
                className="w-full min-w-0 px-2.5 py-1.5 text-xs bg-white border border-[#DDD5C5] rounded-lg"
              />
              <input
                type="text"
                value={memRel}
                onChange={(e) => setMemRel(e.target.value)}
                placeholder="Yakınlık (Eş/Çocuk)"
                className="w-full min-w-0 px-2.5 py-1.5 text-xs bg-white border border-[#DDD5C5] rounded-lg"
              />
              <input
                type="text"
                value={memBirth}
                onChange={(e) => setMemBirth(e.target.value)}
                placeholder="Doğum (ör. 10 Mart)"
                className="w-full min-w-0 px-2.5 py-1.5 text-xs bg-white border border-[#DDD5C5] rounded-lg"
              />
              <input
                type="text"
                value={memBlood}
                onChange={(e) => setMemBlood(e.target.value)}
                placeholder="Kan Grubu"
                className="w-full min-w-0 px-2.5 py-1.5 text-xs bg-white border border-[#DDD5C5] rounded-lg"
              />
              <input
                type="text"
                value={memAllergy}
                onChange={(e) => setMemAllergy(e.target.value)}
                placeholder="Alerjiler"
                className="px-2.5 py-1.5 text-xs bg-white border border-[#DDD5C5] rounded-lg"
              />
              <input
                type="text"
                value={memSizes}
                onChange={(e) => setMemSizes(e.target.value)}
                placeholder="Beden / No"
                className="px-2.5 py-1.5 text-xs bg-white border border-[#DDD5C5] rounded-lg"
              />
            </div>
            <input
              type="text"
              value={memNotes}
              onChange={(e) => setMemNotes(e.target.value)}
              placeholder="Acil durum veya ekstra not..."
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DDD5C5] rounded-lg"
            />
            <button
              type="submit"
              className="w-full py-1.5 text-xs font-medium bg-[#7B543E] text-white rounded-lg hover:opacity-90"
            >
              Kartı Ekle
            </button>
          </form>
        </div>
      </section>

      {/* Expiring Documents */}
      <section className="bg-white border border-[#E2DACB] rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2">
          <FileClock className="w-4 h-4 text-[#7B543E]" />
          Süresi Dolan Belgeler Takibi
        </h2>

        <form onSubmit={addDoc} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 no-print">
          <input
            type="text"
            value={docTitle}
            onChange={(e) => setDocTitle(e.target.value)}
            placeholder="Belge (Pasaport, Kasko...)"
            className="lg:col-span-2 px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
          />
          <input
            type="text"
            value={docOwner}
            onChange={(e) => setDocOwner(e.target.value)}
            placeholder="Kişi"
            className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
          />
          <input
            type="text"
            value={docNumber}
            onChange={(e) => setDocNumber(e.target.value)}
            placeholder="Belge No"
            className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg font-mono"
          />
          <input
            type="date"
            value={docExpiry}
            onChange={(e) => setDocExpiry(e.target.value)}
            className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 px-3 py-2 text-sm font-medium bg-[#7B543E] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Ekle
          </button>
        </form>

        {/* Mobile Stacked Document Cards */}
        <div className="sm:hidden divide-y divide-[#EFEAE0]">
          {state.expiringDocs.map((doc) => {
            const daysLeft = getDaysRemaining(doc.expiryDate);
            const urgent = daysLeft <= 60;
            return (
              <div key={doc.id} className="py-3.5 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-[#1E1C19]">{doc.title}</p>
                    <p className="text-xs text-[#70685D]">
                      {doc.ownerName}
                      {doc.docNumber ? ` · ${doc.docNumber}` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteDoc(doc.id)}
                    className="p-1 text-[#C5BBA5] hover:text-red-600 no-print shrink-0"
                    aria-label="Belgeyi sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono tabular-nums text-[#3F3A32]">
                    Son: {doc.expiryDate}
                  </span>
                  <span
                    className={`font-medium font-mono tabular-nums ${
                      daysLeft < 0
                        ? 'text-[#9E3B42]'
                        : urgent
                        ? 'text-[#B47B2B]'
                        : 'text-[#2D5A47]'
                    }`}
                  >
                    {daysLeft < 0
                      ? `Süresi doldu (${Math.abs(daysLeft)} gün)`
                      : `${daysLeft} gün kaldı`}
                  </span>
                </div>
                {doc.notes && <p className="text-xs text-[#8C8375]">{doc.notes}</p>}
              </div>
            );
          })}
        </div>

        {/* Desktop & Tablet Table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2DACB] text-xs text-[#70685D]">
                <th className="py-2 pr-3 font-medium">Belge</th>
                <th className="py-2 px-3 font-medium">Sahibi</th>
                <th className="py-2 px-3 font-medium">Belge No</th>
                <th className="py-2 px-3 font-medium">Son Geçerlilik</th>
                <th className="py-2 px-3 font-medium">Durum</th>
                <th className="w-8 no-print" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0] text-sm">
              {state.expiringDocs.map((doc) => {
                const daysLeft = getDaysRemaining(doc.expiryDate);
                const urgent = daysLeft <= 60;
                return (
                  <tr key={doc.id} className="hover:bg-[#FAF8F2]">
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-[#1E1C19]">{doc.title}</div>
                      {doc.notes && <div className="text-xs text-[#8C8375]">{doc.notes}</div>}
                    </td>
                    <td className="py-2.5 px-3 text-[#3F3A32]">{doc.ownerName}</td>
                    <td className="py-2.5 px-3 font-mono text-xs text-[#70685D]">
                      {doc.docNumber || '—'}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-[#3F3A32]">
                      {doc.expiryDate}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`text-xs font-medium font-mono tabular-nums ${
                          daysLeft < 0
                            ? 'text-[#9E3B42]'
                            : urgent
                            ? 'text-[#B47B2B]'
                            : 'text-[#2D5A47]'
                        }`}
                      >
                        {daysLeft < 0
                          ? `Süresi doldu (${Math.abs(daysLeft)} gün)`
                          : `${daysLeft} gün kaldı`}
                      </span>
                    </td>
                    <td className="py-2.5 text-right no-print">
                      <button
                        onClick={() => deleteDoc(doc.id)}
                        className="p-1 text-[#C5BBA5] hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
