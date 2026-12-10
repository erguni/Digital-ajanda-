import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import {
  SIXTEEN_MONTHS,
  TURKISH_WEEKDAYS_FULL,
  TURKISH_WEEKDAYS_SHORT,
} from '../data/defaults';
import { DayKey, PlannerState, WeeklySpread } from '../types/planner';

interface CalendarViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
  initialMode?: 'monthly' | 'weekly';
  initialMonthKey?: string;
  initialWeekNumber?: number;
}

const DAY_KEYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const MONTH_TAB_COLORS = [
  '#2D5A47',
  '#B47B2B',
  '#9D4E5A',
  '#335C81',
  '#6B4C6E',
  '#A6523B',
  '#3E6E75',
  '#5B6B3B',
];

function getEmptyWeek(weekNumber: number): WeeklySpread {
  return {
    weekNumber,
    startDate: '',
    endDate: '',
    priorities: ['', '', ''],
    days: { mon: '', tue: '', wed: '', thu: '', fri: '', sat: '', sun: '' },
    notes: '',
  };
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  state,
  setState,
  initialMode = 'monthly',
  initialMonthKey,
  initialWeekNumber = 1,
}) => {
  const { todayStr, todayMonthKey, todayInCycle } = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const mKey = `${y}-${m}`;
    return {
      todayStr: `${mKey}-${d}`,
      todayMonthKey: mKey,
      todayInCycle: SIXTEEN_MONTHS.some((item) => item.key === mKey),
    };
  }, []);

  const defaultMonthKey =
    initialMonthKey && SIXTEEN_MONTHS.some((m) => m.key === initialMonthKey)
      ? initialMonthKey
      : todayInCycle
      ? todayMonthKey
      : SIXTEEN_MONTHS[0].key;

  const [mode, setMode] = useState<'monthly' | 'weekly'>(initialMode);
  const [activeMonthKey, setActiveMonthKey] = useState(defaultMonthKey);
  const [activeWeek, setActiveWeek] = useState<number>(initialWeekNumber);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventCat, setNewEventCat] = useState(
    state.settings.colorCategories[0]?.id || 'cat-1'
  );

  const monthObj =
    SIXTEEN_MONTHS.find((m) => m.key === activeMonthKey) || SIXTEEN_MONTHS[0];

  const monthWeeks = useMemo(() => {
    const firstDay = new Date(monthObj.year, monthObj.monthIndex, 1);
    const daysInMonth = new Date(monthObj.year, monthObj.monthIndex + 1, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells: (number | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);

    const rows: (number | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }
    return rows;
  }, [monthObj.year, monthObj.monthIndex]);

  const monthIdxIn16 = SIXTEEN_MONTHS.findIndex((m) => m.key === monthObj.key);
  const baseWeekNumberForMonth = monthIdxIn16 * 4 + 1;

  const meta = state.monthMeta[monthObj.key] || {
    monthKey: monthObj.key,
    importantNotes: '',
    dontForget: '',
    upcoming: '',
  };

  const updateMeta = (field: 'importantNotes' | 'dontForget' | 'upcoming', value: string) => {
    setState((prev) => ({
      ...prev,
      monthMeta: {
        ...prev.monthMeta,
        [monthObj.key]: {
          ...(prev.monthMeta[monthObj.key] || {
            monthKey: monthObj.key,
            importantNotes: '',
            dontForget: '',
            upcoming: '',
          }),
          [field]: value,
        },
      },
    }));
  };

  const addCalendarEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !newEventTitle.trim()) return;
    const ev = {
      id: `ev-${Date.now()}`,
      date: selectedDate,
      title: newEventTitle.trim(),
      colorCategoryId: newEventCat,
    };
    setState((prev) => ({
      ...prev,
      calendarEvents: [...prev.calendarEvents, ev],
    }));
    setNewEventTitle('');
  };

  const deleteCalendarEvent = (id: string) => {
    setState((prev) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.filter((ev) => ev.id !== id),
    }));
  };

  const currentWeekSpread = state.weeks[activeWeek] || getEmptyWeek(activeWeek);

  const updateWeekSpread = (updater: (w: WeeklySpread) => WeeklySpread) => {
    setState((prev) => {
      const existing = prev.weeks[activeWeek] || getEmptyWeek(activeWeek);
      return {
        ...prev,
        weeks: {
          ...prev.weeks,
          [activeWeek]: updater(existing),
        },
      };
    });
  };

  return (
    <div className="space-y-6">
      {/* Header + Segmented View Mode */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E1C19]">Takvim & Haftalık Ajanda</h1>
          <p className="text-sm text-[#70685D]">
            Tarihleri hazır 16 aylık ajanda yaprakları ve istediğiniz gün başlatabileceğiniz 70 tarihsiz hafta sayfası.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE4D7] rounded-lg max-w-full no-print">
          <button
            onClick={() => setMode('monthly')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              mode === 'monthly'
                ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                : 'text-[#57524A] hover:text-[#1E1C19]'
            }`}
          >
            16 Aylık Görünüm
          </button>
          <button
            onClick={() => setMode('weekly')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              mode === 'weekly'
                ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                : 'text-[#57524A] hover:text-[#1E1C19]'
            }`}
          >
            Tarihsiz Haftalık (70 Hafta)
          </button>
        </div>
      </div>

      {mode === 'monthly' ? (
        <div className="flex flex-col xl:flex-row gap-3 items-stretch">
          {/* Main Monthly Sheet */}
          <div className="flex-1 bg-white border border-[#E2DACB] rounded-xl p-5 lg:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE0] pb-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    const prevIdx = Math.max(0, monthIdxIn16 - 1);
                    setActiveMonthKey(SIXTEEN_MONTHS[prevIdx].key);
                    setSelectedDate(null);
                  }}
                  disabled={monthIdxIn16 === 0}
                  className="p-2 rounded-lg border border-[#DDD5C5] text-[#57524A] hover:bg-[#FAF8F2] disabled:opacity-40 no-print"
                  aria-label="Önceki ay"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h2 className="text-2xl font-bold text-[#1E1C19] font-display">{monthObj.name}</h2>
                <button
                  onClick={() => {
                    const nextIdx = Math.min(SIXTEEN_MONTHS.length - 1, monthIdxIn16 + 1);
                    setActiveMonthKey(SIXTEEN_MONTHS[nextIdx].key);
                    setSelectedDate(null);
                  }}
                  disabled={monthIdxIn16 === SIXTEEN_MONTHS.length - 1}
                  className="p-2 rounded-lg border border-[#DDD5C5] text-[#57524A] hover:bg-[#FAF8F2] disabled:opacity-40 no-print"
                  aria-label="Sonraki ay"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {todayInCycle && (
                  <button
                    onClick={() => {
                      setActiveMonthKey(todayMonthKey);
                      setSelectedDate(todayStr);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors no-print ${
                      activeMonthKey === todayMonthKey && selectedDate === todayStr
                        ? 'bg-[#B45309] text-white border-[#B45309]'
                        : 'bg-[#FEF3C7]/70 text-[#92400E] border-[#F59E0B]/50 hover:bg-[#FEF3C7]'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-current" />
                    Bugüne Git
                  </button>
                )}
                <span className="text-xs text-[#70685D] hidden sm:inline">
                  Hafta sonundaki oka tıklayarak haftalık ajandaya geçin
                </span>
              </div>
            </div>

            {/* Calendar Grid with Week Arrow Column */}
            <div className="overflow-x-auto">
              <div className="min-w-[740px]">
                <div className="grid grid-cols-[repeat(7,minmax(0,1fr))_56px] gap-1.5 mb-2">
                  {TURKISH_WEEKDAYS_SHORT.map((day, idx) => (
                    <div
                      key={day}
                      className={`text-xs font-semibold text-center py-1 ${
                        idx >= 5 ? 'text-[#9E3B42]' : 'text-[#57524A]'
                      }`}
                    >
                      {day}
                    </div>
                  ))}
                  <div className="text-xs font-medium text-[#8C8375] text-center py-1">Hafta</div>
                </div>

                <div className="space-y-1.5">
                  {monthWeeks.map((weekRow, wIdx) => {
                    const targetWeekNum = Math.min(70, baseWeekNumberForMonth + wIdx);
                    const weekContainsToday = weekRow.some(
                      (dayNum) =>
                        dayNum !== null &&
                        `${monthObj.key}-${String(dayNum).padStart(2, '0')}` === todayStr
                    );
                    return (
                      <div
                        key={wIdx}
                        className="grid grid-cols-[repeat(7,minmax(0,1fr))_56px] gap-1.5"
                      >
                        {weekRow.map((dayNum, dIdx) => {
                          if (!dayNum) {
                            return (
                              <div
                                key={dIdx}
                                className="min-h-[92px] rounded-lg bg-[#F7F4EC]/70 border border-[#EFEAE0]"
                              />
                            );
                          }
                          const dateStr = `${monthObj.key}-${String(dayNum).padStart(2, '0')}`;
                          const dayEvents = state.calendarEvents.filter((e) => e.date === dateStr);
                          const isSelected = selectedDate === dateStr;
                          const isToday = dateStr === todayStr;
                          const isWeekend = dIdx >= 5;

                          return (
                            <div
                              key={dIdx}
                              onClick={() => setSelectedDate(dateStr)}
                              className={`min-h-[92px] p-2 rounded-lg border transition-colors cursor-pointer flex flex-col justify-between ${
                                isToday && isSelected
                                  ? 'border-2 border-[#2D5A47] bg-[#FEF3C7]/60 ring-2 ring-[#B45309]/40'
                                  : isToday
                                  ? 'border-2 border-[#B45309] bg-[#FEF3C7]/45 shadow-xs'
                                  : isSelected
                                  ? 'border-[#2D5A47] bg-[#2D5A47]/5'
                                  : isWeekend
                                  ? 'border-[#E5DEC9] bg-[#FAF7EF] hover:border-[#C5BBA5]'
                                  : 'border-[#E5DEC9] bg-white hover:border-[#C5BBA5]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <div className="flex items-center gap-1 min-w-0">
                                  <span
                                    className={`text-xs font-semibold font-mono tabular-nums ${
                                      isToday
                                        ? 'w-6 h-6 rounded-full bg-[#B45309] text-white inline-flex items-center justify-center shadow-xs'
                                        : isWeekend
                                        ? 'text-[#9E3B42]'
                                        : 'text-[#3F3A32]'
                                    }`}
                                  >
                                    {dayNum}
                                  </span>
                                  {isToday && (
                                    <span className="text-[10px] font-bold text-[#92400E] uppercase tracking-tight">
                                      Bugün
                                    </span>
                                  )}
                                </div>
                                {dayEvents.length > 0 && (
                                  <span className="text-[11px] text-[#8C8375] font-mono">
                                    {dayEvents.length}
                                  </span>
                                )}
                              </div>
                              <div className="mt-1 space-y-1">
                                {dayEvents.slice(0, 3).map((ev) => {
                                  const cat = state.settings.colorCategories.find(
                                    (c) => c.id === ev.colorCategoryId
                                  );
                                  return (
                                    <div
                                      key={ev.id}
                                      className="text-[11px] leading-tight px-1.5 py-0.5 rounded truncate text-white"
                                      style={{ backgroundColor: cat?.hex || '#2D5A47' }}
                                      title={ev.title}
                                    >
                                      {ev.title}
                                    </div>
                                  );
                                })}
                                {dayEvents.length > 3 && (
                                  <div className="text-[10px] text-[#70685D]">
                                    +{dayEvents.length - 3} daha
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}

                        <button
                          onClick={() => {
                            setActiveWeek(targetWeekNum);
                            setMode('weekly');
                          }}
                          title={`Hafta ${targetWeekNum} sayfasını aç`}
                          className={`min-h-[92px] rounded-lg border transition-colors flex flex-col items-center justify-center gap-1 no-print ${
                            weekContainsToday
                              ? 'border-[#B45309] bg-[#FEF3C7]/60 text-[#92400E] hover:bg-[#B45309] hover:text-white'
                              : 'border-[#DDD5C5] bg-[#F4F0E7] hover:bg-[#2D5A47] hover:text-white hover:border-[#2D5A47] text-[#57524A]'
                          }`}
                        >
                          <ArrowRight className="w-4 h-4" />
                          <span className="text-[10px] font-mono tabular-nums">H{targetWeekNum}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {selectedDate && (
              <div className="p-4 rounded-xl border border-[#DDD5C5] bg-[#FAF8F2] space-y-3 no-print">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#1E1C19] font-mono tabular-nums flex items-center gap-2">
                    <span>Seçili Gün: {selectedDate}</span>
                    {selectedDate === todayStr && (
                      <span className="px-2 py-0.5 text-[10px] font-sans font-semibold rounded bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40">
                        Bugün
                      </span>
                    )}
                  </h3>
                  <button
                    onClick={() => setSelectedDate(null)}
                    className="text-xs text-[#70685D] hover:text-[#1E1C19]"
                  >
                    Kapat
                  </button>
                </div>

                <form onSubmit={addCalendarEvent} className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    placeholder="Etkinlik, randevu veya not ekleyin..."
                    className="flex-1 min-w-[200px] px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
                  />
                  <select
                    value={newEventCat}
                    onChange={(e) => setNewEventCat(e.target.value)}
                    className="px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg focus:outline-none"
                  >
                    {state.settings.colorCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#2D5A47] text-white rounded-lg hover:bg-[#234738] whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Ekle
                  </button>
                </form>

                <div className="space-y-1.5">
                  {state.calendarEvents
                    .filter((e) => e.date === selectedDate)
                    .map((ev) => {
                      const cat = state.settings.colorCategories.find(
                        (c) => c.id === ev.colorCategoryId
                      );
                      return (
                        <div
                          key={ev.id}
                          className="flex items-center justify-between px-3 py-2 bg-white border border-[#E5DEC9] rounded-lg"
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-2.5 h-2.5 rounded-sm shrink-0"
                              style={{ backgroundColor: cat?.hex || '#2D5A47' }}
                            />
                            <span className="text-sm text-[#1E1C19]">{ev.title}</span>
                            <span className="text-xs text-[#8C8375]">({cat?.name})</span>
                          </div>
                          <button
                            onClick={() => deleteCalendarEvent(ev.id)}
                            className="p-1 text-[#A09788] hover:text-red-600"
                            aria-label="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Monthly Notes: Ruled Notebook Style */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#EFEAE0]">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#57524A]">
                  Ayın Notları (Önemli Olanlar)
                </label>
                <textarea
                  rows={4}
                  value={meta.importantNotes}
                  onChange={(e) => updateMeta('importantNotes', e.target.value)}
                  placeholder="Bu ay önceliğiniz olan konular..."
                  className="w-full px-3 py-1.5 text-sm bg-[#FAF8F2] agenda-lined border border-[#E2DACB] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#57524A]">
                  Unutulmaması Gerekenler
                </label>
                <textarea
                  rows={4}
                  value={meta.dontForget}
                  onChange={(e) => updateMeta('dontForget', e.target.value)}
                  placeholder="Ödemeler, başvurular, aramalar..."
                  className="w-full px-3 py-1.5 text-sm bg-[#FAF8F2] agenda-lined border border-[#E2DACB] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#57524A]">
                  Yaklaşanlar
                </label>
                <textarea
                  rows={4}
                  value={meta.upcoming}
                  onChange={(e) => updateMeta('upcoming', e.target.value)}
                  placeholder="Gelecek aya sarkan hazırlıklar..."
                  className="w-full px-3 py-1.5 text-sm bg-[#FAF8F2] agenda-lined border border-[#E2DACB] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
                />
              </div>
            </div>
          </div>

          {/* 16 Month Edge Cardstock Tabs */}
          <aside
            aria-label="16 Ay Sekmeleri"
            className="xl:w-20 flex xl:flex-col flex-wrap gap-1.5 no-print"
          >
            {SIXTEEN_MONTHS.map((m, idx) => {
              const active = m.key === activeMonthKey;
              const isCurrentMonth = m.key === todayMonthKey;
              const tabColor = MONTH_TAB_COLORS[idx % MONTH_TAB_COLORS.length];
              return (
                <button
                  key={m.key}
                  onClick={() => {
                    setActiveMonthKey(m.key);
                    setSelectedDate(null);
                  }}
                  style={
                    active
                      ? { backgroundColor: tabColor, borderColor: tabColor, color: '#FFFFFF' }
                      : undefined
                  }
                  className={`relative px-2.5 py-2 rounded-lg text-xs font-semibold font-mono transition-all text-center border ${
                    active
                      ? 'shadow-sm scale-[1.03]'
                      : isCurrentMonth
                      ? 'bg-[#FEF3C7]/70 text-[#92400E] border-[#B45309] hover:bg-[#FEF3C7]'
                      : 'bg-[#F4F0E7] text-[#57524A] border-[#DDD5C5] hover:bg-white'
                  }`}
                  title={isCurrentMonth ? `${m.name} (Bu Ay)` : m.name}
                >
                  {isCurrentMonth && (
                    <span
                      className={`absolute top-1 right-1 w-1.5 h-1.5 rounded-full ${
                        active ? 'bg-white' : 'bg-[#B45309]'
                      }`}
                    />
                  )}
                  <div>{m.shortLabel}</div>
                  <div className={`text-[10px] ${active ? 'text-white/85' : 'text-[#8C8375]'}`}>
                    {String(m.year).slice(2)}
                  </div>
                </button>
              );
            })}
          </aside>
        </div>
      ) : (
        /* Two-Page Open Weekly Agenda Spread (70 Hafta) */
        <div className="bg-white border border-[#DDD5C5] rounded-xl overflow-hidden shadow-sm">
          {/* Weekly Spread Header */}
          <div className="p-5 border-b border-[#EFEAE0] bg-[#FAF8F2] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveWeek((w) => Math.max(1, w - 1))}
                disabled={activeWeek === 1}
                className="p-2 rounded-lg border border-[#DDD5C5] bg-white text-[#57524A] hover:bg-[#F4F0E7] disabled:opacity-40 no-print"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div>
                <h2 className="text-xl font-bold text-[#1E1C19] font-display">
                  Hafta {activeWeek} <span className="text-sm font-mono font-normal text-[#70685D]">/ 70</span>
                </h2>
                <p className="text-xs text-[#70685D]">
                  Tarihsiz açık haftalık ajanda sayfası — tarihleri kendiniz yazın.
                </p>
              </div>
              <button
                onClick={() => setActiveWeek((w) => Math.min(70, w + 1))}
                disabled={activeWeek === 70}
                className="p-2 rounded-lg border border-[#DDD5C5] bg-white text-[#57524A] hover:bg-[#F4F0E7] disabled:opacity-40 no-print"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={currentWeekSpread.startDate}
                onChange={(e) =>
                  updateWeekSpread((w) => ({ ...w, startDate: e.target.value }))
                }
                placeholder="Başlangıç (örn. 14 Aralık)"
                className="px-3 py-1.5 text-sm bg-white border border-[#DDD5C5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
              />
              <span className="text-[#8C8375]">—</span>
              <input
                type="text"
                value={currentWeekSpread.endDate}
                onChange={(e) =>
                  updateWeekSpread((w) => ({ ...w, endDate: e.target.value }))
                }
                placeholder="Bitiş (örn. 20 Aralık)"
                className="px-3 py-1.5 text-sm bg-white border border-[#DDD5C5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
              />
              <select
                value={activeWeek}
                onChange={(e) => setActiveWeek(Number(e.target.value))}
                className="px-3 py-1.5 text-sm bg-white border border-[#DDD5C5] rounded-lg font-mono no-print"
              >
                {Array.from({ length: 70 }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    Hafta {num}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Two-Page Open Spread Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_28px_1fr]">
            {/* Left Page: Priorities + Mon, Tue, Wed */}
            <div className="p-5 lg:p-6 space-y-5 agenda-dot-grid">
              <div className="p-4 rounded-xl border border-[#E2DACB] bg-[#FAF7EE] space-y-2.5">
                <h3 className="text-sm font-semibold text-[#1E1C19] font-display">
                  Haftanın Öncelikleri
                </h3>
                <div className="space-y-1.5">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-xs font-mono text-[#B47B2B] font-semibold w-4">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        value={currentWeekSpread.priorities[idx] || ''}
                        onChange={(e) =>
                          updateWeekSpread((w) => {
                            const next = [...w.priorities];
                            while (next.length < 5) next.push('');
                            next[idx] = e.target.value;
                            return { ...w, priorities: next };
                          })
                        }
                        placeholder="Öncelikli hedef..."
                        className="flex-1 px-2 py-1 text-sm bg-transparent border-b border-[#DDD5C5] focus:border-[#2D5A47] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {DAY_KEYS.slice(0, 3).map((dayKey, idx) => (
                <div
                  key={dayKey}
                  className="p-4 rounded-xl border border-[#E2DACB] bg-white space-y-2"
                >
                  <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-1.5">
                    <span className="text-sm font-semibold text-[#1E1C19] font-display">
                      {TURKISH_WEEKDAYS_FULL[idx]}
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    value={currentWeekSpread.days[dayKey]}
                    onChange={(e) =>
                      updateWeekSpread((w) => ({
                        ...w,
                        days: { ...w.days, [dayKey]: e.target.value },
                      }))
                    }
                    placeholder={`${TURKISH_WEEKDAYS_FULL[idx]} planı...`}
                    className="w-full px-2 py-1 text-sm bg-transparent agenda-lined focus:outline-none"
                  />
                </div>
              ))}
            </div>

            {/* Center Spiral Ring Spine */}
            <div
              aria-hidden="true"
              className="hidden lg:flex flex-col justify-between py-6 agenda-spine-crease border-x border-[#EAE4D7] select-none"
            >
              {Array.from({ length: 12 }).map((_, idx) => (
                <div key={idx} className="relative flex items-center justify-center h-6">
                  <div className="w-2 h-2 rounded-full bg-[#3B362F]/35 absolute left-0.5" />
                  <div className="w-8 h-2.5 rounded-full bg-gradient-to-b from-[#ECE2CA] via-[#BFA368] to-[#8A6D38] border border-[#6E5629]/50 shadow-xs z-10" />
                  <div className="w-2 h-2 rounded-full bg-[#3B362F]/35 absolute right-0.5" />
                </div>
              ))}
            </div>

            {/* Right Page: Thu, Fri, Sat, Sun + Free Notes */}
            <div className="p-5 lg:p-6 space-y-5 agenda-dot-grid">
              {DAY_KEYS.slice(3, 7).map((dayKey, offset) => {
                const idx = offset + 3;
                const isWeekend = idx >= 5;
                return (
                  <div
                    key={dayKey}
                    className={`p-4 rounded-xl border border-[#E2DACB] space-y-2 ${
                      isWeekend ? 'bg-[#FAF7EF]' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-1.5">
                      <span
                        className={`text-sm font-semibold font-display ${
                          isWeekend ? 'text-[#9E3B42]' : 'text-[#1E1C19]'
                        }`}
                      >
                        {TURKISH_WEEKDAYS_FULL[idx]}
                      </span>
                    </div>
                    <textarea
                      rows={isWeekend ? 3 : 4}
                      value={currentWeekSpread.days[dayKey]}
                      onChange={(e) =>
                        updateWeekSpread((w) => ({
                          ...w,
                          days: { ...w.days, [dayKey]: e.target.value },
                        }))
                      }
                      placeholder={`${TURKISH_WEEKDAYS_FULL[idx]} planı...`}
                      className="w-full px-2 py-1 text-sm bg-transparent agenda-lined focus:outline-none"
                    />
                  </div>
                );
              })}

              <div className="p-4 rounded-xl border border-[#E2DACB] bg-[#FAF8F2] space-y-1.5">
                <label className="block text-sm font-semibold text-[#1E1C19] font-display">
                  Boş Alan & Haftalık Notlar
                </label>
                <textarea
                  rows={4}
                  value={currentWeekSpread.notes}
                  onChange={(e) =>
                    updateWeekSpread((w) => ({ ...w, notes: e.target.value }))
                  }
                  placeholder="Aklınıza gelenler, hatırlatmalar, haftalık değerlendirme..."
                  className="w-full px-2 py-1 text-sm bg-transparent agenda-lined focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
