import React, { useState } from 'react';
import { PlannerState } from '../types/planner';

interface ReviewsViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
}

export const ReviewsView: React.FC<ReviewsViewProps> = ({ state, setState }) => {
  const [selectedId, setSelectedId] = useState(state.reviews[3]?.id || 'Q4');
  const activeReview =
    state.reviews.find((r) => r.id === selectedId) || state.reviews[0];

  const updateField = (
    field: 'wins' | 'challenges' | 'lessons' | 'nextFocus',
    value: string
  ) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) =>
        r.id === activeReview.id ? { ...r, [field]: value } : r
      ),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DACB] pb-5">
        <div>
          <p className="text-xs font-medium text-[#7C5A3C]">Temel Bölümler · 05</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
            Çeyrek & Yıl Sonu Değerlendirmeleri
          </h1>
          <p className="text-sm text-[#70685D] mt-1">
            Her dönemi kapatırken kazandıklarınızı, öğrendiklerinizi ve bir sonraki adımınızı kaydedin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE4D7] rounded-lg no-print">
          {state.reviews.map((rev) => (
            <button
              key={rev.id}
              onClick={() => setSelectedId(rev.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedId === rev.id
                  ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                  : 'text-[#57524A] hover:text-[#1E1C19]'
              }`}
            >
              {rev.id === 'YEAR' ? 'Yıl Sonu' : rev.id}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-[#E2DACB] rounded-xl p-6 space-y-6">
        <h2 className="text-xl font-bold text-[#1E1C19] font-display border-b border-[#EFEAE0] pb-3">
          {activeReview.label}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#1E1C19]">
              Bu Dönemin En İyi Gelişmeleri & Kazanımları
            </label>
            <textarea
              rows={5}
              value={activeReview.wins}
              onChange={(e) => updateField('wins', e.target.value)}
              placeholder="Neler yolunda gitti? Nelerle gurur duyuyorsunuz?"
              className="w-full px-3 py-1.5 text-sm bg-[#FAF8F2] agenda-lined border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C5A3C]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#1E1C19]">
              Zorlanılan Alanlar & Aksayan Noktalar
            </label>
            <textarea
              rows={5}
              value={activeReview.challenges}
              onChange={(e) => updateField('challenges', e.target.value)}
              placeholder="Zamanınızı veya enerjinizi en çok neler aldı?"
              className="w-full px-3 py-1.5 text-sm bg-[#FAF8F2] agenda-lined border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C5A3C]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#1E1C19]">
              Çıkarılan Dersler & Alışkanlık Notları
            </label>
            <textarea
              rows={5}
              value={activeReview.lessons}
              onChange={(e) => updateField('lessons', e.target.value)}
              placeholder="Bir dahaki sefere neyi farklı yapacaksınız?"
              className="w-full px-3 py-1.5 text-sm bg-[#FAF8F2] agenda-lined border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C5A3C]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#1E1C19]">
              Gelecek Dönem İçin Ana Odak
            </label>
            <textarea
              rows={5}
              value={activeReview.nextFocus}
              onChange={(e) => updateField('nextFocus', e.target.value)}
              placeholder="Önümüzdeki dönemin 3 ana önceliği..."
              className="w-full px-3 py-1.5 text-sm bg-[#FAF8F2] agenda-lined border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C5A3C]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
