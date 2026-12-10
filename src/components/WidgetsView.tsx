import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  Calendar,
  Check,
  CheckSquare,
  Clock,
  Compass,
  Eye,
  EyeOff,
  LayoutGrid,
  Link2,
  Maximize2,
  NotebookPen,
  Plus,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Target,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react';
import {
  SIXTEEN_MONTHS,
  TURKISH_MONTH_NAMES,
  TURKISH_WEEKDAYS_FULL,
} from '../data/defaults';
import { DayKey, PlannerState, SectionId, ToggleableSectionId } from '../types/planner';
import {
  getEffectiveMonthBudgets,
  getEffectiveMonthExpenses,
  getEffectiveMonthIncomes,
} from '../utils/budget';

export type WidgetSectionId = Exclude<SectionId, 'home' | 'widgets' | 'settings'>;

const ALL_WIDGET_IDS: WidgetSectionId[] = [
  'calendar',
  'tasks',
  'goals',
  'expenses',
  'notes',
  'reviews',
  'menus',
  'shopping',
  'cleaning',
  'family',
  'schedule',
  'health',
  'travel',
];

const WIDGET_META: Record<
  WidgetSectionId,
  {
    title: string;
    color: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  calendar: { title: 'Bugün & Takvim', color: '#C27D2C', Icon: Calendar },
  tasks: { title: 'Görevler & Projeler', color: '#335C81', Icon: CheckSquare },
  goals: { title: 'Hedefler & Alışkanlıklar', color: '#6B4C6E', Icon: Target },
  expenses: { title: 'Bütçe & Nakit Akışı', color: '#2D5A47', Icon: Wallet },
  notes: { title: 'Hızlı Notlar', color: '#B3543A', Icon: NotebookPen },
  reviews: { title: 'Dönem Değerlendirmesi', color: '#7C5A3C', Icon: Award },
  menus: { title: 'Günün Menüsü', color: '#8E4468', Icon: Utensils },
  shopping: { title: 'Alışveriş Listesi', color: '#4B6B50', Icon: ShoppingCart },
  cleaning: { title: 'Temizlik Rutini', color: '#3E6E75', Icon: Sparkles },
  family: { title: 'Aile & Belgeler', color: '#7B543E', Icon: Users },
  schedule: { title: 'Program & Aidatlar', color: '#455473', Icon: Clock },
  health: { title: 'Sağlık Takibi', color: '#B83B44', Icon: Activity },
  travel: { title: 'Seyahat & Doğum Günleri', color: '#2B7285', Icon: Compass },
};

const JS_DAY_TO_KEY: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const JS_DAY_TO_TURKISH_IDX = [6, 0, 1, 2, 3, 4, 5];

function useTodayContext() {
  return useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const mIdx = now.getMonth();
    const d = now.getDate();
    const monthKey = `${y}-${String(mIdx + 1).padStart(2, '0')}`;
    const todayStr = `${monthKey}-${String(d).padStart(2, '0')}`;
    const dayKey = JS_DAY_TO_KEY[now.getDay()];
    const dayName = TURKISH_WEEKDAYS_FULL[JS_DAY_TO_TURKISH_IDX[now.getDay()]];
    const formattedDate = `${d} ${TURKISH_MONTH_NAMES[mIdx]} ${y}, ${dayName}`;
    const effectiveMonthKey = SIXTEEN_MONTHS.some((m) => m.key === monthKey)
      ? monthKey
      : '2026-12';
    return { todayStr, monthKey, effectiveMonthKey, dayNum: d, dayKey, dayName, formattedDate };
  }, []);
}

interface SingleWidgetCardProps {
  id: WidgetSectionId;
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
  formatMoney: (amount: number) => string;
  currencySymbol: string;
  onOpenSection: (section: SectionId, opts?: { monthKey?: string; weekNumber?: number }) => void;
  onOpenStandalone?: (id: WidgetSectionId) => void;
  standalone?: boolean;
  editMode?: boolean;
  isHidden?: boolean;
  onToggleHidden?: () => void;
  onMove?: (dir: -1 | 1) => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
}

export const SectionWidgetCard: React.FC<SingleWidgetCardProps> = ({
  id,
  state,
  setState,
  formatMoney,
  currencySymbol,
  onOpenSection,
  onOpenStandalone,
  standalone = false,
  editMode = false,
  isHidden = false,
  onToggleHidden,
  onMove,
  canMoveUp,
  canMoveDown,
}) => {
  const today = useTodayContext();
  const meta = WIDGET_META[id];
  const { Icon } = meta;

  // Quick-add local inputs per widget
  const [quickInput, setQuickInput] = useState('');
  const [quickAmount, setQuickAmount] = useState('');
  const [budgetKind, setBudgetKind] = useState<'expense' | 'income'>('expense');
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyWidgetLink = async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('widget', id);
      await navigator.clipboard?.writeText(url.toString());
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      onOpenStandalone?.(id);
    }
  };

  const renderWidgetBody = () => {
    switch (id) {
      case 'calendar': {
        const todaysEvents = state.calendarEvents.filter((ev) => ev.date === today.todayStr);
        const upcomingEvents = state.calendarEvents
          .filter((ev) => ev.date > today.todayStr)
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(0, 3);

        const handleAddTodayEvent = (e: React.FormEvent) => {
          e.preventDefault();
          const title = quickInput.trim();
          if (!title) return;
          setState((prev) => ({
            ...prev,
            calendarEvents: [
              ...prev.calendarEvents,
              {
                id: `ev-${Date.now()}`,
                date: today.todayStr,
                title,
                colorCategoryId: prev.settings.colorCategories[0]?.id || 'cat-1',
              },
            ],
          }));
          setQuickInput('');
        };

        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#FEF3C7]/60 border border-[#F59E0B]/40">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#92400E] block">
                  Bugün
                </span>
                <span className="text-sm font-semibold text-[#1E1C19] font-display">
                  {today.formattedDate}
                </span>
              </div>
              <span className="text-xs font-mono tabular-nums px-2 py-0.5 rounded bg-white/80 text-[#92400E] border border-[#F59E0B]/30">
                {todaysEvents.length} etkinlik
              </span>
            </div>

            <form onSubmit={handleAddTodayEvent} className="flex gap-1.5">
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Bugüne etkinlik ekle..."
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C27D2C]"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 text-xs font-medium bg-[#C27D2C] text-white rounded-lg hover:opacity-90 shrink-0 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Ekle
              </button>
            </form>

            <div className="space-y-1.5">
              {todaysEvents.length === 0 ? (
                <p className="text-xs text-[#70685D] italic">Bugün için kayıtlı etkinlik yok.</p>
              ) : (
                todaysEvents.map((ev) => {
                  const cat = state.settings.colorCategories.find((c) => c.id === ev.colorCategoryId);
                  return (
                    <div
                      key={ev.id}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#FAF8F2] border border-[#EFEAE0] text-xs"
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: cat?.hex || '#C27D2C' }}
                      />
                      <span className="truncate text-[#1E1C19] font-medium">{ev.title}</span>
                    </div>
                  );
                })
              )}
              {upcomingEvents.length > 0 && (
                <div className="pt-1.5 border-t border-[#EFEAE0] space-y-1">
                  <span className="text-[11px] font-medium text-[#8C8375]">Yaklaşanlar</span>
                  {upcomingEvents.map((ev) => (
                    <div key={ev.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-[#57524A]">{ev.title}</span>
                      <span className="font-mono text-[11px] text-[#8C8375] shrink-0">
                        {ev.date.slice(5)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'tasks': {
        const openTasks = state.quickTasks.filter((t) => !t.done);
        const doneCount = state.quickTasks.filter((t) => t.done).length;

        const handleAddTask = (e: React.FormEvent) => {
          e.preventDefault();
          const title = quickInput.trim();
          if (!title) return;
          setState((prev) => ({
            ...prev,
            quickTasks: [
              {
                id: `qt-${Date.now()}`,
                title,
                dueDate: today.todayStr,
                colorCategoryId: prev.settings.colorCategories[0]?.id || 'cat-1',
                done: false,
              },
              ...prev.quickTasks,
            ],
          }));
          setQuickInput('');
        };

        const toggleTask = (taskId: string) => {
          setState((prev) => ({
            ...prev,
            quickTasks: prev.quickTasks.map((t) =>
              t.id === taskId ? { ...t, done: !t.done } : t
            ),
          }));
        };

        return (
          <div className="space-y-3">
            <form onSubmit={handleAddTask} className="flex gap-1.5">
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Hızlı görev ekle..."
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#335C81]"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 text-xs font-medium bg-[#335C81] text-white rounded-lg hover:opacity-90 shrink-0 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Ekle
              </button>
            </form>

            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
              {state.quickTasks.slice(0, standalone ? 15 : 5).map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="w-full flex items-center gap-2 text-left px-2 py-1.5 rounded-lg hover:bg-[#FAF8F2] transition-colors"
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      task.done
                        ? 'bg-[#335C81] border-[#335C81] text-white'
                        : 'border-[#C5BBA5] bg-white'
                    }`}
                  >
                    {task.done && <Check className="w-3 h-3" />}
                  </span>
                  <span
                    className={`text-xs flex-1 min-w-0 truncate ${
                      task.done ? 'line-through text-[#8C8375]' : 'text-[#1E1C19]'
                    }`}
                  >
                    {task.title}
                  </span>
                  {task.dueDate && (
                    <span className="text-[10px] font-mono text-[#8C8375] shrink-0">
                      {task.dueDate.slice(5)}
                    </span>
                  )}
                </button>
              ))}
              {state.quickTasks.length === 0 && (
                <p className="text-xs text-[#70685D] italic">Henüz görev yok.</p>
              )}
            </div>

            <div className="pt-1.5 border-t border-[#EFEAE0] flex items-center justify-between text-[11px] text-[#70685D]">
              <span>{openTasks.length} açık görev</span>
              <span>
                {doneCount} tamamlandı · {state.projects.length} proje
              </span>
            </div>
          </div>
        );
      }

      case 'goals': {
        const toggleHabitToday = (habitId: string) => {
          setState((prev) => ({
            ...prev,
            habits: prev.habits.map((h) => {
              if (h.id !== habitId) return h;
              const arr = h.completedDays[today.effectiveMonthKey] || [];
              const exists = arr.includes(today.dayNum);
              const nextArr = exists
                ? arr.filter((d) => d !== today.dayNum)
                : [...arr, today.dayNum];
              return {
                ...h,
                completedDays: {
                  ...h.completedDays,
                  [today.effectiveMonthKey]: nextArr,
                },
              };
            }),
          }));
        };

        return (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#6B4C6E] block">
                Bugünkü Alışkanlıklar ({today.dayNum}. Gün)
              </span>
              {state.habits.slice(0, standalone ? 10 : 4).map((h) => {
                const days = h.completedDays[today.effectiveMonthKey] || [];
                const checked = days.includes(today.dayNum);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => toggleHabitToday(h.id)}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#FAF8F2] border border-[#EFEAE0] hover:border-[#6B4C6E]/40 text-left"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          checked
                            ? 'bg-[#6B4C6E] border-[#6B4C6E] text-white'
                            : 'bg-white border-[#C5BBA5]'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                      <span className="text-xs text-[#1E1C19] truncate">{h.name}</span>
                    </div>
                    <span className="text-[11px] font-mono text-[#70685D] shrink-0">
                      {days.length} gün
                    </span>
                  </button>
                );
              })}
            </div>

            {state.goals.slice(0, standalone ? 5 : 2).map((g) => (
              <div key={g.id} className="space-y-1 pt-1 border-t border-[#EFEAE0]">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#1E1C19] truncate">{g.title}</span>
                  <span className="font-mono text-[#6B4C6E] font-semibold shrink-0">
                    %{g.progress}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#EAE4D7] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#6B4C6E]"
                    style={{ width: `${Math.min(100, Math.max(0, g.progress))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        );
      }

      case 'expenses': {
        const mKey = today.effectiveMonthKey;
        const spent = getEffectiveMonthExpenses(state, mKey).reduce((s, t) => s + t.amount, 0);
        const income = getEffectiveMonthIncomes(state, mKey).reduce((s, t) => s + t.amount, 0);
        const budget = getEffectiveMonthBudgets(state, mKey).reduce((a, b) => a + b, 0);
        const net = income - spent;

        const handleAddFinance = (e: React.FormEvent) => {
          e.preventDefault();
          const desc = quickInput.trim();
          const amt = Number(quickAmount);
          if (!desc || !Number.isFinite(amt) || amt <= 0) return;

          if (budgetKind === 'expense') {
            setState((prev) => ({
              ...prev,
              expenseTransactions: [
                {
                  id: `exp-${Date.now()}`,
                  monthKey: mKey,
                  date: today.todayStr,
                  categoryIndex: 0,
                  description: desc,
                  amount: amt,
                },
                ...prev.expenseTransactions,
              ],
            }));
          } else {
            setState((prev) => ({
              ...prev,
              incomeTransactions: [
                {
                  id: `inc-${Date.now()}`,
                  monthKey: mKey,
                  date: today.todayStr,
                  categoryIndex: 0,
                  description: desc,
                  amount: amt,
                },
                ...(prev.incomeTransactions || []),
              ],
            }));
          }
          setQuickInput('');
          setQuickAmount('');
        };

        return (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2 rounded-lg bg-[#F2F6F3] border border-[#D4E2D8]">
                <span className="text-[10px] text-[#57524A] block">Gelir</span>
                <span className="text-xs font-bold font-mono tabular-nums text-[#2D5A47]">
                  {formatMoney(income)}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-[#FAF4F2] border border-[#EBDAD5]">
                <span className="text-[10px] text-[#57524A] block">Harcama</span>
                <span className="text-xs font-bold font-mono tabular-nums text-[#9E3B42]">
                  {formatMoney(spent)}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-[#FAF8F2] border border-[#E5DEC9]">
                <span className="text-[10px] text-[#57524A] block">Net Akış</span>
                <span
                  className={`text-xs font-bold font-mono tabular-nums ${
                    net >= 0 ? 'text-[#2D5A47]' : 'text-[#9E3B42]'
                  }`}
                >
                  {net >= 0 ? `+${formatMoney(net)}` : formatMoney(net)}
                </span>
              </div>
            </div>

            <form onSubmit={handleAddFinance} className="space-y-1.5">
              <div className="flex gap-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setBudgetKind('expense')}
                  className={`px-2 py-1 rounded font-medium ${
                    budgetKind === 'expense'
                      ? 'bg-[#9E3B42] text-white'
                      : 'bg-[#F4F0E7] text-[#57524A]'
                  }`}
                >
                  Harcama Ekle
                </button>
                <button
                  type="button"
                  onClick={() => setBudgetKind('income')}
                  className={`px-2 py-1 rounded font-medium ${
                    budgetKind === 'income'
                      ? 'bg-[#2D5A47] text-white'
                      : 'bg-[#F4F0E7] text-[#57524A]'
                  }`}
                >
                  Gelir Ekle
                </button>
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  placeholder="Açıklama..."
                  className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none"
                />
                <input
                  type="number"
                  min="1"
                  value={quickAmount}
                  onChange={(e) => setQuickAmount(e.target.value)}
                  placeholder={currencySymbol}
                  className="w-20 px-2 py-1.5 text-xs font-mono bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 text-xs font-medium bg-[#2D5A47] text-white rounded-lg hover:opacity-90 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>

            <p className="text-[11px] text-[#70685D] font-mono">
              Aylık Bütçe Limiti: {formatMoney(budget)}
            </p>
          </div>
        );
      }

      case 'notes': {
        const handleAddNote = (e: React.FormEvent) => {
          e.preventDefault();
          const content = quickInput.trim();
          if (!content) return;
          setState((prev) => ({
            ...prev,
            notes: [
              {
                id: `note-${Date.now()}`,
                category: 'notlar',
                title: content.slice(0, 36),
                content,
                colorCategoryId: prev.settings.colorCategories[0]?.id || 'cat-1',
                updatedAt: today.todayStr,
              },
              ...prev.notes,
            ],
          }));
          setQuickInput('');
        };

        return (
          <div className="space-y-3">
            <form onSubmit={handleAddNote} className="flex gap-1.5">
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Hızlı not düş..."
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B3543A]"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 text-xs font-medium bg-[#B3543A] text-white rounded-lg hover:opacity-90 shrink-0 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Ekle
              </button>
            </form>

            <div className="space-y-1.5 max-h-44 overflow-y-auto">
              {state.notes.slice(0, standalone ? 8 : 3).map((n) => (
                <div
                  key={n.id}
                  className="p-2 rounded-lg bg-[#FAF8F2] border border-[#EFEAE0] space-y-0.5"
                >
                  <p className="text-xs font-semibold text-[#1E1C19] truncate">{n.title}</p>
                  <p className="text-[11px] text-[#57524A] line-clamp-2">{n.content}</p>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'reviews': {
        const activeReview = state.reviews[0];
        if (!activeReview) {
          return <p className="text-xs text-[#70685D]">Henüz değerlendirme kaydı yok.</p>;
        }
        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#7C5A3C]">{activeReview.label}</span>
              <span className="text-[11px] text-[#8C8375] font-mono">{activeReview.id}</span>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-[#57524A] block">
                Kazanımlar & İyi Gidenler
              </label>
              <textarea
                rows={2}
                value={activeReview.wins}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    reviews: prev.reviews.map((r) =>
                      r.id === activeReview.id ? { ...r, wins: e.target.value } : r
                    ),
                  }))
                }
                placeholder="Bu dönemin öne çıkan kazanımları..."
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-[#57524A] block">
                Bir Sonraki Odak
              </label>
              <input
                type="text"
                value={activeReview.nextFocus}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    reviews: prev.reviews.map((r) =>
                      r.id === activeReview.id ? { ...r, nextFocus: e.target.value } : r
                    ),
                  }))
                }
                placeholder="Önümüzdeki dönemin ana hedefi..."
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        );
      }

      case 'menus': {
        const dayMenu = state.weeklyMenu[today.dayKey];
        const updateMeal = (meal: 'breakfast' | 'lunch' | 'dinner', val: string) => {
          setState((prev) => ({
            ...prev,
            weeklyMenu: {
              ...prev.weeklyMenu,
              [today.dayKey]: {
                ...prev.weeklyMenu[today.dayKey],
                [meal]: val,
              },
            },
          }));
        };
        return (
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-[#8E4468]">
              {today.dayName} Öğün Planı
            </p>
            {(
              [
                ['breakfast', 'Kahvaltı'],
                ['lunch', 'Öğle'],
                ['dinner', 'Akşam'],
              ] as const
            ).map(([field, label]) => (
              <div key={field} className="flex items-center gap-2">
                <span className="text-[11px] text-[#70685D] w-14 shrink-0">{label}</span>
                <input
                  type="text"
                  value={dayMenu?.[field] || ''}
                  onChange={(e) => updateMeal(field, e.target.value)}
                  placeholder={`${label}...`}
                  className="flex-1 min-w-0 px-2.5 py-1 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none"
                />
              </div>
            ))}
          </div>
        );
      }

      case 'shopping': {
        const handleAddItem = (e: React.FormEvent) => {
          e.preventDefault();
          const name = quickInput.trim();
          if (!name) return;
          setState((prev) => ({
            ...prev,
            shoppingList: [
              {
                id: `shop-${Date.now()}`,
                name,
                quantity: '1',
                aisle: 'Manav',
                checked: false,
              },
              ...prev.shoppingList,
            ],
          }));
          setQuickInput('');
        };

        const toggleItem = (itemId: string) => {
          setState((prev) => ({
            ...prev,
            shoppingList: prev.shoppingList.map((s) =>
              s.id === itemId ? { ...s, checked: !s.checked } : s
            ),
          }));
        };

        const remaining = state.shoppingList.filter((s) => !s.checked).length;

        return (
          <div className="space-y-3">
            <form onSubmit={handleAddItem} className="flex gap-1.5">
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Alınacak ürün ekle..."
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4B6B50]"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 text-xs font-medium bg-[#4B6B50] text-white rounded-lg hover:opacity-90 shrink-0 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Ekle
              </button>
            </form>

            <div className="space-y-1 max-h-44 overflow-y-auto">
              {state.shoppingList.slice(0, standalone ? 20 : 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className="w-full flex items-center gap-2 text-left px-2 py-1 rounded-lg hover:bg-[#FAF8F2]"
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      item.checked
                        ? 'bg-[#4B6B50] border-[#4B6B50] text-white'
                        : 'border-[#C5BBA5] bg-white'
                    }`}
                  >
                    {item.checked && <Check className="w-3 h-3" />}
                  </span>
                  <span
                    className={`text-xs flex-1 min-w-0 truncate ${
                      item.checked ? 'line-through text-[#8C8375]' : 'text-[#1E1C19]'
                    }`}
                  >
                    {item.name}
                  </span>
                  <span className="text-[10px] text-[#8C8375] shrink-0">{item.quantity}</span>
                </button>
              ))}
            </div>

            <p className="text-[11px] text-[#70685D] border-t border-[#EFEAE0] pt-1.5">
              {remaining} ürün alınmayı bekliyor
            </p>
          </div>
        );
      }

      case 'cleaning': {
        const toggleClean = (taskId: string) => {
          setState((prev) => ({
            ...prev,
            cleaningTasks: prev.cleaningTasks.map((t) =>
              t.id === taskId ? { ...t, done: !t.done } : t
            ),
          }));
        };
        const remaining = state.cleaningTasks.filter((t) => !t.done).length;

        return (
          <div className="space-y-2.5">
            <div className="space-y-1 max-h-44 overflow-y-auto">
              {state.cleaningTasks.slice(0, standalone ? 15 : 5).map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleClean(task.id)}
                  className="w-full flex items-center justify-between gap-2 text-left px-2 py-1.5 rounded-lg hover:bg-[#FAF8F2]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                        task.done
                          ? 'bg-[#3E6E75] border-[#3E6E75] text-white'
                          : 'border-[#C5BBA5] bg-white'
                      }`}
                    >
                      {task.done && <Check className="w-3 h-3" />}
                    </span>
                    <span
                      className={`text-xs truncate ${
                        task.done ? 'line-through text-[#8C8375]' : 'text-[#1E1C19]'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#8C8375] shrink-0">{task.room}</span>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#70685D] border-t border-[#EFEAE0] pt-1.5">
              {remaining} temizlik görevi kaldı
            </p>
          </div>
        );
      }

      case 'family': {
        const sortedDocs = [...state.expiringDocs].sort((a, b) =>
          a.expiryDate.localeCompare(b.expiryDate)
        );
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {state.familyMembers.map((m) => (
                <span
                  key={m.id}
                  className="px-2 py-1 rounded-md bg-[#FAF8F2] border border-[#E5DEC9] text-xs text-[#1E1C19]"
                >
                  {m.name} <span className="text-[#8C8375]">({m.relation})</span>
                </span>
              ))}
            </div>
            <div className="space-y-1.5 border-t border-[#EFEAE0] pt-2">
              <span className="text-[11px] font-semibold text-[#7B543E] block">
                Takip Edilen Belgeler ({sortedDocs.length})
              </span>
              {sortedDocs.slice(0, standalone ? 8 : 3).map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between gap-2 text-xs px-2 py-1 rounded bg-[#FAF8F2]"
                >
                  <span className="truncate text-[#1E1C19]">{doc.title}</span>
                  <span className="font-mono text-[11px] text-[#8C8375] shrink-0">
                    {doc.expiryDate}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'schedule': {
        const togglePaid = (itemId: string) => {
          setState((prev) => ({
            ...prev,
            eventsAndDues: prev.eventsAndDues.map((it) =>
              it.id === itemId ? { ...it, paid: !it.paid } : it
            ),
          }));
        };
        return (
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {state.eventsAndDues.slice(0, standalone ? 12 : 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => togglePaid(item.id)}
                className="w-full flex items-center justify-between gap-2 text-left px-2.5 py-1.5 rounded-lg bg-[#FAF8F2] border border-[#EFEAE0] hover:border-[#455473]/40"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      item.paid
                        ? 'bg-[#455473] border-[#455473] text-white'
                        : 'bg-white border-[#C5BBA5]'
                    }`}
                  >
                    {item.paid && <Check className="w-3 h-3" />}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-xs truncate ${
                        item.paid ? 'line-through text-[#8C8375]' : 'text-[#1E1C19] font-medium'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="text-[10px] text-[#8C8375]">
                      {item.kind} · {item.date}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-semibold text-[#1E1C19] shrink-0">
                  {formatMoney(item.amount)}
                </span>
              </button>
            ))}
          </div>
        );
      }

      case 'health': {
        const upcomingAppts = state.appointments
          .filter((a) => !a.completed)
          .sort((a, b) => a.date.localeCompare(b.date));
        const activeMeds = state.medications.filter((m) => m.active);

        const toggleAppt = (apptId: string) => {
          setState((prev) => ({
            ...prev,
            appointments: prev.appointments.map((a) =>
              a.id === apptId ? { ...a, completed: !a.completed } : a
            ),
          }));
        };

        return (
          <div className="space-y-2.5">
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#B83B44] block">
                Yaklaşan Randevular ({upcomingAppts.length})
              </span>
              {upcomingAppts.slice(0, standalone ? 8 : 3).map((appt) => (
                <button
                  key={appt.id}
                  type="button"
                  onClick={() => toggleAppt(appt.id)}
                  className="w-full flex items-center justify-between gap-2 text-left px-2.5 py-1.5 rounded-lg bg-[#FAF8F2] border border-[#EFEAE0]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#1E1C19] truncate">
                      {appt.doctor} ({appt.specialty})
                    </p>
                    <p className="text-[10px] text-[#70685D] font-mono">
                      {appt.date} {appt.time}
                    </p>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white border border-[#E5DEC9] text-[#57524A] shrink-0">
                    Tamamla
                  </span>
                </button>
              ))}
              {upcomingAppts.length === 0 && (
                <p className="text-xs text-[#70685D] italic">Açık doktor randevusu yok.</p>
              )}
            </div>

            {activeMeds.length > 0 && (
              <div className="pt-1.5 border-t border-[#EFEAE0] flex flex-wrap gap-1.5">
                {activeMeds.map((m) => (
                  <span
                    key={m.id}
                    className="px-2 py-0.5 rounded bg-[#FFF5F5] border border-[#F5D0D3] text-[11px] text-[#9E3B42]"
                  >
                    {m.name} · {m.dosage}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'travel': {
        const nextTrip = state.trips[0];
        const toggleGift = (bdId: string) => {
          setState((prev) => ({
            ...prev,
            birthdays: prev.birthdays.map((b) =>
              b.id === bdId ? { ...b, giftBought: !b.giftBought } : b
            ),
          }));
        };
        return (
          <div className="space-y-3">
            {nextTrip && (
              <div className="p-2.5 rounded-lg bg-[#F2F8FA] border border-[#CFE3EA] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#1E1C19] truncate">
                    {nextTrip.destination}
                  </span>
                  <span className="text-[11px] font-mono text-[#2B7285] shrink-0">
                    {nextTrip.dateRange}
                  </span>
                </div>
                <p className="text-[11px] text-[#57524A]">
                  Bavul: {nextTrip.packingList.filter((p) => p.packed).length}/
                  {nextTrip.packingList.length} hazır
                </p>
              </div>
            )}

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#2B7285] block">
                Doğum Günleri
              </span>
              {state.birthdays.slice(0, standalone ? 10 : 3).map((bd) => (
                <button
                  key={bd.id}
                  type="button"
                  onClick={() => toggleGift(bd.id)}
                  className="w-full flex items-center justify-between gap-2 px-2 py-1 rounded-lg hover:bg-[#FAF8F2] text-xs"
                >
                  <span className="truncate text-[#1E1C19]">
                    {bd.personName} ({bd.day} {TURKISH_MONTH_NAMES[bd.month - 1]})
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                      bd.giftBought
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : 'bg-[#FAF4E8] text-[#92400E]'
                    }`}
                  >
                    {bd.giftBought ? 'Hediye Hazır' : 'Hediye Bekliyor'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      }
    }
  };

  return (
    <article
      className={`bg-white border rounded-xl overflow-hidden shadow-xs flex flex-col justify-between transition-opacity ${
        isHidden && editMode ? 'opacity-55 border-dashed border-[#C5BBA5]' : 'border-[#E2DACB]'
      }`}
    >
      {/* Colored Cardstock Header Strip */}
      <div>
        <div
          style={{ backgroundColor: meta.color }}
          className="px-3.5 py-2.5 text-white flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Icon className="w-4 h-4 shrink-0" />
            <h2 className="text-sm font-semibold font-display truncate">{meta.title}</h2>
          </div>

          <div className="flex items-center gap-1 shrink-0 no-print">
            {editMode ? (
              <>
                <button
                  type="button"
                  onClick={() => onMove?.(-1)}
                  disabled={!canMoveUp}
                  className="p-1 rounded bg-white/15 hover:bg-white/25 disabled:opacity-35"
                  title="Yukarı taşı"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onMove?.(1)}
                  disabled={!canMoveDown}
                  className="p-1 rounded bg-white/15 hover:bg-white/25 disabled:opacity-35"
                  title="Aşağı taşı"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onToggleHidden}
                  className="p-1 rounded bg-white/15 hover:bg-white/25"
                  title={isHidden ? 'Widgetı göster' : 'Widgetı gizle'}
                >
                  {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </>
            ) : (
              <>
                {!standalone && onOpenStandalone && (
                  <button
                    type="button"
                    onClick={() => onOpenStandalone(id)}
                    title="Bu bölümü tek başına ayrı widget olarak aç"
                    className="px-2 py-1 rounded bg-white/15 hover:bg-white/25 text-[11px] font-medium inline-flex items-center gap-1"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span className="hidden sm:inline">Tek Aç</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyWidgetLink}
                  title="Bu widgetın doğrudan bağlantısını kopyala"
                  className="px-2 py-1 rounded bg-white/15 hover:bg-white/25 text-[11px] font-medium inline-flex items-center gap-1"
                >
                  <Link2 className="w-3 h-3" />
                  <span>{copiedId ? 'Kopyalandı' : 'Bağlantı'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Interactive Body */}
        <div className="p-3.5 sm:p-4">{renderWidgetBody()}</div>
      </div>

      {/* Footer Jump to Full Page */}
      <div className="px-3.5 py-2 bg-[#FAF8F2] border-t border-[#EFEAE0] flex items-center justify-between gap-2 no-print">
        <span className="text-[11px] text-[#8C8375]">Etkileşimli Bölüm Widgetı</span>
        <button
          type="button"
          onClick={() =>
            onOpenSection(id, id === 'calendar' ? { monthKey: today.effectiveMonthKey } : undefined)
          }
          style={{ color: meta.color }}
          className="inline-flex items-center gap-1 text-xs font-semibold hover:underline shrink-0"
        >
          <span>Tam Sayfaya Git</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
};

interface WidgetsViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
  formatMoney: (amount: number) => string;
  currencySymbol: string;
  onOpenSection: (section: SectionId, opts?: { monthKey?: string; weekNumber?: number }) => void;
  onOpenStandalone: (widgetId: WidgetSectionId) => void;
}

export const WidgetsView: React.FC<WidgetsViewProps> = ({
  state,
  setState,
  formatMoney,
  currencySymbol,
  onOpenSection,
  onOpenStandalone,
}) => {
  const [editMode, setEditMode] = useState(false);

  const enabledWidgetIds = useMemo(() => {
    const base = ALL_WIDGET_IDS.filter(
      (id) => id === 'calendar' || state.settings.enabledSections[id as ToggleableSectionId]
    );
    const savedOrder = (state.settings.widgetPrefs?.order || []).filter((id): id is WidgetSectionId =>
      base.includes(id as WidgetSectionId)
    );
    const missing = base.filter((id) => !savedOrder.includes(id));
    return [...savedOrder, ...missing];
  }, [state.settings.enabledSections, state.settings.widgetPrefs?.order]);

  const hiddenSet = new Set(state.settings.widgetPrefs?.hiddenIds || []);
  const displayedWidgets = editMode
    ? enabledWidgetIds
    : enabledWidgetIds.filter((id) => !hiddenSet.has(id));

  const toggleHidden = (id: WidgetSectionId) => {
    setState((prev) => {
      const currentHidden = prev.settings.widgetPrefs?.hiddenIds || [];
      const exists = currentHidden.includes(id);
      const nextHidden = exists
        ? currentHidden.filter((item) => item !== id)
        : [...currentHidden, id];
      return {
        ...prev,
        settings: {
          ...prev.settings,
          widgetPrefs: {
            ...prev.settings.widgetPrefs,
            hiddenIds: nextHidden,
          },
        },
      };
    });
  };

  const moveWidget = (id: WidgetSectionId, dir: -1 | 1) => {
    const idx = enabledWidgetIds.indexOf(id);
    const targetIdx = idx + dir;
    if (idx === -1 || targetIdx < 0 || targetIdx >= enabledWidgetIds.length) return;
    const nextOrder = [...enabledWidgetIds];
    [nextOrder[idx], nextOrder[targetIdx]] = [nextOrder[targetIdx], nextOrder[idx]];
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        widgetPrefs: {
          ...prev.settings.widgetPrefs,
          order: nextOrder,
        },
      },
    }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DACB] pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#2D5A47]">
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Bölüm Widgetları</span>
          </div>
          <h1 className="text-2xl font-bold text-[#1E1C19] font-display mt-0.5">
            Her Bölüm İçin Ayrı Widget Panosu
          </h1>
          <p className="text-xs sm:text-sm text-[#70685D] mt-0.5">
            Her bölümü ayrı kart olarak doğrudan düzenleyebilir veya «Tek Aç» ile sadece o widgetı ana ekrana sabitleyebilirsiniz.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditMode((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors shrink-0 no-print ${
            editMode
              ? 'bg-[#1E1C19] text-white border-[#1E1C19]'
              : 'bg-white text-[#1E1C19] border-[#DDD5C5] hover:bg-[#FAF8F2]'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{editMode ? 'Düzenlemeyi Bitir' : 'Widgetları Sırala / Gizle'}</span>
        </button>
      </div>

      {displayedWidgets.length === 0 ? (
        <div className="p-8 rounded-xl border border-dashed border-[#DDD5C5] bg-white text-center space-y-2">
          <p className="text-sm font-medium text-[#1E1C19]">Görüntülenen widget kalmadı.</p>
          <button
            type="button"
            onClick={() => setEditMode(true)}
            className="px-3.5 py-2 text-xs font-semibold bg-[#2D5A47] text-white rounded-lg"
          >
            Gizli Widgetları Aç
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
          {displayedWidgets.map((wId, idx) => (
            <SectionWidgetCard
              key={wId}
              id={wId}
              state={state}
              setState={setState}
              formatMoney={formatMoney}
              currencySymbol={currencySymbol}
              onOpenSection={onOpenSection}
              onOpenStandalone={onOpenStandalone}
              editMode={editMode}
              isHidden={hiddenSet.has(wId)}
              onToggleHidden={() => toggleHidden(wId)}
              onMove={(dir) => moveWidget(wId, dir)}
              canMoveUp={idx > 0}
              canMoveDown={idx < displayedWidgets.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};
