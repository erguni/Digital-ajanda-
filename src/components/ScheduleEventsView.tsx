import React, { useState } from 'react';
import { CalendarClock, Check, Plus, Trash2 } from 'lucide-react';
import { TURKISH_WEEKDAYS_FULL, TURKISH_WEEKDAYS_SHORT } from '../data/defaults';
import { DayKey, EventDueItem, PlannerState } from '../types/planner';

interface ScheduleEventsViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
  formatMoney: (amount: number) => string;
  currencySymbol: string;
}

const DAY_KEYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const ScheduleEventsView: React.FC<ScheduleEventsViewProps> = ({
  state,
  setState,
  formatMoney,
  currencySymbol,
}) => {
  const [mobileDay, setMobileDay] = useState<DayKey>('mon');
  const [evTitle, setEvTitle] = useState('');
  const [evKind, setEvKind] = useState<EventDueItem['kind']>('Aidat');
  const [evDate, setEvDate] = useState('');
  const [evAmount, setEvAmount] = useState('');
  const [evCat, setEvCat] = useState(state.settings.colorCategories[2]?.id || 'cat-3');

  const updateSlotTime = (slotId: string, timeLabel: string) => {
    setState((prev) => ({
      ...prev,
      scheduleSlots: prev.scheduleSlots.map((s) =>
        s.id === slotId ? { ...s, timeLabel } : s
      ),
    }));
  };

  const updateSlotDay = (slotId: string, dayKey: DayKey, val: string) => {
    setState((prev) => ({
      ...prev,
      scheduleSlots: prev.scheduleSlots.map((s) =>
        s.id === slotId ? { ...s, days: { ...s.days, [dayKey]: val } } : s
      ),
    }));
  };

  const addSlotRow = () => {
    setState((prev) => ({
      ...prev,
      scheduleSlots: [
        ...prev.scheduleSlots,
        {
          id: `slot-${Date.now()}`,
          timeLabel: '21:30 - 23:00',
          days: { mon: '', tue: '', wed: '', thu: '', fri: '', sat: '', sun: '' },
        },
      ],
    }));
  };

  const deleteSlotRow = (id: string) => {
    setState((prev) => ({
      ...prev,
      scheduleSlots: prev.scheduleSlots.filter((s) => s.id !== id),
    }));
  };

  const addEventDue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      eventsAndDues: [
        {
          id: `ed-${Date.now()}`,
          title: evTitle.trim(),
          kind: evKind,
          date: evDate,
          amount: Number(evAmount) || 0,
          paid: false,
          colorCategoryId: evCat,
        },
        ...prev.eventsAndDues,
      ],
    }));
    setEvTitle('');
    setEvAmount('');
  };

  const togglePaid = (id: string) => {
    setState((prev) => ({
      ...prev,
      eventsAndDues: prev.eventsAndDues.map((i) =>
        i.id === id ? { ...i, paid: !i.paid } : i
      ),
    }));
  };

  const deleteEventDue = (id: string) => {
    setState((prev) => ({
      ...prev,
      eventsAndDues: prev.eventsAndDues.filter((i) => i.id !== id),
    }));
  };

  const activeMobileDayIndex = DAY_KEYS.indexOf(mobileDay);

  return (
    <div className="space-y-8 min-w-0">
      <div className="border-b border-[#E2DACB] pb-5">
        <p className="text-xs font-medium text-[#455473]">Zamanınız · 10</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
          Haftalık Program, Etkinlikler & Aidatlar
        </h1>
        <p className="text-sm text-[#70685D] mt-1">
          Saat dilimlerini kendi yaşam düzeninize göre yazabileceğiniz haftalık program ve kayıt/aidat takibi.
        </p>
      </div>

      {/* Custom Time-Slot Weekly Schedule */}
      <section className="bg-white border border-[#E2DACB] rounded-xl p-4 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE0] pb-3">
          <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-[#455473] shrink-0" />
            <span>Haftalık Program (Saat Dilimlerini Kendiniz Yazın)</span>
          </h2>
          <button
            onClick={addSlotRow}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#FAF8F2] border border-[#DDD5C5] text-[#1E1C19] rounded-lg hover:bg-[#EFEAE0] no-print whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Saat Satırı Ekle
          </button>
        </div>

        {/* Mobile Day-Tabbed Daily Program (zero clipping) */}
        <div className="md:hidden space-y-4">
          <div className="grid grid-cols-7 gap-1 p-1 bg-[#EAE4D7] rounded-lg no-print">
            {DAY_KEYS.map((dk, idx) => {
              const active = mobileDay === dk;
              return (
                <button
                  key={dk}
                  onClick={() => setMobileDay(dk)}
                  className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors ${
                    active
                      ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                      : 'text-[#57524A] hover:text-[#1E1C19]'
                  }`}
                >
                  {TURKISH_WEEKDAYS_SHORT[idx]}
                </button>
              );
            })}
          </div>

          <p className="text-xs font-semibold text-[#455473]">
            {TURKISH_WEEKDAYS_FULL[activeMobileDayIndex]} Programı
          </p>

          <div className="space-y-2.5">
            {state.scheduleSlots.map((slot) => (
              <div
                key={slot.id}
                className="p-3 rounded-lg border border-[#E5DEC9] bg-[#FAF8F2] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={slot.timeLabel}
                    onChange={(e) => updateSlotTime(slot.id, e.target.value)}
                    className="flex-1 min-w-0 px-2.5 py-1 text-xs font-mono font-semibold text-[#1E1C19] bg-white border border-[#DDD5C5] rounded-md focus:outline-none focus:ring-2 focus:ring-[#455473]"
                  />
                  <button
                    onClick={() => deleteSlotRow(slot.id)}
                    className="p-1 text-[#A89F91] hover:text-[#9E3B42] no-print shrink-0"
                    aria-label="Saat satırını sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={slot.days[mobileDay]}
                  onChange={(e) => updateSlotDay(slot.id, mobileDay, e.target.value)}
                  placeholder="Plan / etkinlik yazın..."
                  className="w-full min-w-0 px-2.5 py-1.5 text-sm text-[#1E1C19] bg-white border border-[#DDD5C5] rounded-md focus:outline-none focus:ring-2 focus:ring-[#455473]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Desktop & Tablet Full 7-Day Matrix */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-[#E2DACB] text-xs font-semibold text-[#70685D]">
                <th className="py-2.5 pr-3 w-36">Saat Dilimi</th>
                {TURKISH_WEEKDAYS_SHORT.map((d, idx) => (
                  <th
                    key={d}
                    className={`py-2.5 px-1.5 ${idx >= 5 ? 'text-[#455473]' : ''}`}
                  >
                    {d}
                  </th>
                ))}
                <th className="w-8 no-print" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0]">
              {state.scheduleSlots.map((slot) => (
                <tr key={slot.id}>
                  <td className="py-2 pr-2">
                    <input
                      type="text"
                      value={slot.timeLabel}
                      onChange={(e) => updateSlotTime(slot.id, e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-mono font-semibold text-[#1E1C19] bg-[#F5F0E4] border border-[#DDD5C5] rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#455473]"
                    />
                  </td>
                  {DAY_KEYS.map((dk, idx) => (
                    <td
                      key={dk}
                      className={`py-2 px-1 ${idx >= 5 ? 'bg-[#FAF7F0]/60' : ''}`}
                    >
                      <input
                        type="text"
                        value={slot.days[dk]}
                        onChange={(e) => updateSlotDay(slot.id, dk, e.target.value)}
                        placeholder="—"
                        className="w-full px-2 py-1.5 text-xs text-[#1E1C19] bg-[#FAF8F2] border border-[#E5DEC9] rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#455473]"
                      />
                    </td>
                  ))}
                  <td className="py-2 text-right no-print">
                    <button
                      onClick={() => deleteSlotRow(slot.id)}
                      className="p-1 text-[#A89F91] hover:text-[#9E3B42]"
                      aria-label="Saat satırını sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Events, Registrations & Dues */}
      <section className="bg-white border border-[#E2DACB] rounded-xl p-4 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] pb-3">
          <h2 className="text-lg font-semibold text-[#1E1C19] font-display">
            Etkinlikler, Kayıtlar & Aidatlar
          </h2>
          <span className="text-xs font-mono tabular-nums text-[#70685D] whitespace-nowrap">
            {state.eventsAndDues.filter((i) => !i.paid).length} bekleyen
          </span>
        </div>

        <form onSubmit={addEventDue} className="flex flex-wrap gap-2 no-print">
          <input
            type="text"
            value={evTitle}
            onChange={(e) => setEvTitle(e.target.value)}
            placeholder="Başlık (Aidat, Kurs, Bilet...)"
            className="flex-1 min-w-[180px] w-full px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#455473]"
          />
          <select
            value={evKind}
            onChange={(e) => setEvKind(e.target.value as EventDueItem['kind'])}
            className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#455473]"
          >
            <option value="Aidat">Aidat</option>
            <option value="Kayıt">Kayıt</option>
            <option value="Etkinlik">Etkinlik</option>
          </select>
          <input
            type="date"
            value={evDate}
            onChange={(e) => setEvDate(e.target.value)}
            className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#455473]"
          />
          <input
            type="number"
            min={0}
            value={evAmount}
            onChange={(e) => setEvAmount(e.target.value)}
            placeholder={`Tutar (${currencySymbol})`}
            className="w-28 min-w-0 px-3 py-2 text-sm font-mono bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#455473]"
          />
          <select
            value={evCat}
            onChange={(e) => setEvCat(e.target.value)}
            className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#455473]"
          >
            {state.settings.colorCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium bg-[#455473] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Ekle
          </button>
        </form>

        <div className="divide-y divide-[#EFEAE0]">
          {state.eventsAndDues.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#8C8375]">
              Henüz kayıtlı etkinlik veya aidat bulunmuyor.
            </p>
          ) : (
            state.eventsAndDues.map((item) => {
              const cat = state.settings.colorCategories.find(
                (c) => c.id === item.colorCategoryId
              );
              return (
                <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <button
                    onClick={() => togglePaid(item.id)}
                    className="flex items-start gap-3 text-left w-full sm:flex-1 min-w-0"
                  >
                    <span
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        item.paid
                          ? 'bg-[#455473] border-[#455473] text-white'
                          : 'border-[#C9BFA9] bg-[#FCFBF7]'
                      }`}
                    >
                      {item.paid && <Check className="w-3 h-3" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium break-words ${
                          item.paid ? 'line-through text-[#A89F91]' : 'text-[#1E1C19]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-xs text-[#70685D] flex flex-wrap items-center gap-1.5 mt-0.5">
                        {cat && (
                          <span
                            className="w-2 h-2 rounded-sm inline-block shrink-0"
                            style={{ backgroundColor: cat.hex }}
                          />
                        )}
                        <span>
                          {item.kind} · {cat?.name}
                          {item.date && ` · ${item.date}`}
                        </span>
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center justify-between sm:justify-end gap-3 pl-7 sm:pl-0 shrink-0">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-semibold font-mono tabular-nums text-[#1E1C19]">
                        {item.amount > 0 ? formatMoney(item.amount) : '—'}
                      </span>
                      <span
                        className={`text-xs ${
                          item.paid ? 'text-[#455473] font-medium' : 'text-[#70685D]'
                        }`}
                      >
                        {item.paid ? 'Ödendi / Tamam' : 'Bekliyor'}
                      </span>
                    </div>
                    <button
                      onClick={() => deleteEventDue(item.id)}
                      className="p-1 text-[#A89F91] hover:text-[#9E3B42] no-print"
                      aria-label="Kaydı sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
