import React, { useState } from 'react';
import { Check, ClipboardList, Plus, Sparkles, Trash2 } from 'lucide-react';
import { CleaningTask, PlannerState } from '../types/planner';

interface CleaningChecklistsViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
}

const FREQUENCIES: CleaningTask['frequency'][] = ['Günlük', 'Haftalık', 'Aylık', 'Mevsimlik'];
const ROOMS: CleaningTask['room'][] = [
  'Mutfak',
  'Salon',
  'Yatak Odası',
  'Banyo',
  'Antre & Balkon',
];

export const CleaningChecklistsView: React.FC<CleaningChecklistsViewProps> = ({
  state,
  setState,
}) => {
  const [tab, setTab] = useState<'cleaning' | 'recurring'>('cleaning');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskFreq, setTaskFreq] = useState<CleaningTask['frequency']>('Haftalık');
  const [taskRoom, setTaskRoom] = useState<CleaningTask['room']>('Mutfak');

  const [checklistItemInputs, setChecklistItemInputs] = useState<Record<string, string>>({});

  const addCleaningTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      cleaningTasks: [
        {
          id: `cl-${Date.now()}`,
          title: taskTitle.trim(),
          frequency: taskFreq,
          room: taskRoom,
          done: false,
        },
        ...prev.cleaningTasks,
      ],
    }));
    setTaskTitle('');
  };

  const toggleCleaningTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      cleaningTasks: prev.cleaningTasks.map((t) =>
        t.id === id ? { ...t, done: !t.done } : t
      ),
    }));
  };

  const resetCleaningByFreq = (freq: CleaningTask['frequency']) => {
    setState((prev) => ({
      ...prev,
      cleaningTasks: prev.cleaningTasks.map((t) =>
        t.frequency === freq ? { ...t, done: false } : t
      ),
    }));
  };

  const deleteCleaningTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      cleaningTasks: prev.cleaningTasks.filter((t) => t.id !== id),
    }));
  };

  const toggleChecklistItem = (checklistId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      recurringChecklists: prev.recurringChecklists.map((rc) =>
        rc.id === checklistId
          ? {
              ...rc,
              items: rc.items.map((it) =>
                it.id === itemId ? { ...it, done: !it.done } : it
              ),
            }
          : rc
      ),
    }));
  };

  const addChecklistItem = (checklistId: string) => {
    const text = (checklistItemInputs[checklistId] || '').trim();
    if (!text) return;
    setState((prev) => ({
      ...prev,
      recurringChecklists: prev.recurringChecklists.map((rc) =>
        rc.id === checklistId
          ? {
              ...rc,
              items: [...rc.items, { id: `rci-${Date.now()}`, text, done: false }],
            }
          : rc
      ),
    }));
    setChecklistItemInputs((prev) => ({ ...prev, [checklistId]: '' }));
  };

  const resetChecklist = (checklistId: string) => {
    setState((prev) => ({
      ...prev,
      recurringChecklists: prev.recurringChecklists.map((rc) =>
        rc.id === checklistId
          ? { ...rc, items: rc.items.map((it) => ({ ...it, done: false })) }
          : rc
      ),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DACB] pb-5">
        <div>
          <p className="text-xs font-medium text-[#3E6E75]">Ev · 08</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
            Temizlik & Kontrol Listeleri
          </h1>
          <p className="text-sm text-[#70685D] mt-1">
            Rutin temizlik görevleri, oda oda yapılacaklar ve taşınma/seyahat/misafir için hazır kontrol listeleri.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE4D7] rounded-lg max-w-full no-print">
          <button
            onClick={() => setTab('cleaning')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'cleaning'
                ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                : 'text-[#57524A] hover:text-[#1E1C19]'
            }`}
          >
            Temizlik & Oda Görevleri
          </button>
          <button
            onClick={() => setTab('recurring')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'recurring'
                ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                : 'text-[#57524A] hover:text-[#1E1C19]'
            }`}
          >
            Tekrar Eden Kontrol Listeleri
          </button>
        </div>
      </div>

      {tab === 'cleaning' ? (
        <div className="space-y-6">
          <form
            onSubmit={addCleaningTask}
            className="bg-[#FAF8F2] border border-[#E2DACB] rounded-xl p-5 flex flex-wrap gap-2 no-print"
          >
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Temizlik görevi yazın..."
              className="flex-1 min-w-[200px] px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg"
            />
            <select
              value={taskFreq}
              onChange={(e) => setTaskFreq(e.target.value as CleaningTask['frequency'])}
              className="px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg"
            >
              {FREQUENCIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <select
              value={taskRoom}
              onChange={(e) => setTaskRoom(e.target.value as CleaningTask['room'])}
              className="px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg"
            >
              {ROOMS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium bg-[#3E6E75] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Ekle
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FREQUENCIES.map((freq) => {
              const tasks = state.cleaningTasks.filter((t) => t.frequency === freq);
              return (
                <div
                  key={freq}
                  className="bg-white border border-[#E2DACB] rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-2">
                    <h2 className="text-base font-semibold text-[#1E1C19] font-display flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#3E6E75]" />
                      {freq} Rutinler
                    </h2>
                    <button
                      onClick={() => resetCleaningByFreq(freq)}
                      className="text-xs text-[#70685D] hover:text-[#1E1C19] no-print"
                    >
                      İşaretleri Sıfırla
                    </button>
                  </div>

                  {tasks.length === 0 ? (
                    <p className="text-sm text-[#8C8375] py-3">Bu sıklıkta görev yok.</p>
                  ) : (
                    <div className="divide-y divide-[#EFEAE0]">
                      {tasks.map((t) => (
                        <div key={t.id} className="py-2.5 flex items-center justify-between gap-2">
                          <button
                            onClick={() => toggleCleaningTask(t.id)}
                            className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                          >
                            <span
                              className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                t.done
                                  ? 'bg-[#3E6E75] border-[#3E6E75] text-white'
                                  : 'border-[#C5BBA5] bg-[#FAF8F2]'
                              }`}
                            >
                              {t.done && <Check className="w-3 h-3" />}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={`text-sm truncate ${
                                  t.done ? 'line-through text-[#A09788]' : 'text-[#1E1C19]'
                                }`}
                              >
                                {t.title}
                              </p>
                              <span className="text-xs text-[#8C8375]">{t.room}</span>
                            </div>
                          </button>
                          <button
                            onClick={() => deleteCleaningTask(t.id)}
                            className="p-1 text-[#C5BBA5] hover:text-red-600 no-print"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {state.recurringChecklists.map((rc) => {
            const doneCount = rc.items.filter((i) => i.done).length;
            return (
              <div
                key={rc.id}
                className="bg-white border border-[#E2DACB] rounded-xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3 border-b border-[#EFEAE0] pb-3">
                  <div>
                    <span className="text-xs text-[#70685D]">{rc.category}</span>
                    <h2 className="text-base font-semibold text-[#1E1C19] font-display flex items-center gap-2 mt-0.5">
                      <ClipboardList className="w-4 h-4 text-[#3E6E75]" />
                      {rc.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono tabular-nums text-[#70685D]">
                      {doneCount}/{rc.items.length}
                    </span>
                    <button
                      onClick={() => resetChecklist(rc.id)}
                      className="text-xs text-[#3E6E75] hover:underline no-print"
                    >
                      Sıfırla
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {rc.items.map((it) => (
                    <button
                      key={it.id}
                      onClick={() => toggleChecklistItem(rc.id, it.id)}
                      className="w-full flex items-center gap-2.5 text-left py-1"
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          it.done
                            ? 'bg-[#3E6E75] border-[#3E6E75] text-white'
                            : 'border-[#C5BBA5] bg-[#FAF8F2]'
                        }`}
                      >
                        {it.done && <Check className="w-3 h-3" />}
                      </span>
                      <span
                        className={`text-sm ${
                          it.done ? 'line-through text-[#A09788]' : 'text-[#1E1C19]'
                        }`}
                      >
                        {it.text}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex gap-2 pt-1 no-print">
                  <input
                    type="text"
                    value={checklistItemInputs[rc.id] || ''}
                    onChange={(e) =>
                      setChecklistItemInputs((prev) => ({ ...prev, [rc.id]: e.target.value }))
                    }
                    onKeyDown={(e) => e.key === 'Enter' && addChecklistItem(rc.id)}
                    placeholder="Madde ekle..."
                    className="flex-1 min-w-0 px-3 py-1.5 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
                  />
                  <button
                    onClick={() => addChecklistItem(rc.id)}
                    className="px-3 py-1.5 text-xs font-medium bg-[#EFEAE0] text-[#1E1C19] rounded-lg hover:bg-[#E2DACB] whitespace-nowrap shrink-0"
                  >
                    Ekle
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
