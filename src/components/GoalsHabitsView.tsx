import React, { useState } from 'react';
import { Plus, Target, Trash2 } from 'lucide-react';
import { SIXTEEN_MONTHS } from '../data/defaults';
import { PlannerState } from '../types/planner';

interface GoalsHabitsViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
}

export const GoalsHabitsView: React.FC<GoalsHabitsViewProps> = ({ state, setState }) => {
  const [activeMonthKey, setActiveMonthKey] = useState('2026-12');
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitCat, setNewHabitCat] = useState(state.settings.colorCategories[0]?.id || 'cat-1');

  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTime, setNewGoalTime] = useState('2027 Q1');
  const [newGoalNext, setNewGoalNext] = useState('');

  const monthObj =
    SIXTEEN_MONTHS.find((m) => m.key === activeMonthKey) || SIXTEEN_MONTHS[0];
  const daysInMonth = new Date(monthObj.year, monthObj.monthIndex + 1, 0).getDate();
  const dayNumbers = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const toggleHabitDay = (habitId: string, day: number) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const current = h.completedDays[activeMonthKey] || [];
        const exists = current.includes(day);
        const updated = exists ? current.filter((d) => d !== day) : [...current, day];
        return {
          ...h,
          completedDays: {
            ...h.completedDays,
            [activeMonthKey]: updated,
          },
        };
      }),
    }));
  };

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        {
          id: `hab-${Date.now()}`,
          name: newHabitName.trim(),
          colorCategoryId: newHabitCat,
          completedDays: {},
        },
      ],
    }));
    setNewHabitName('');
  };

  const deleteHabit = (id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  };

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      goals: [
        {
          id: `goal-${Date.now()}`,
          title: newGoalTitle.trim(),
          timeframe: newGoalTime.trim() || '2027',
          colorCategoryId: state.settings.colorCategories[0]?.id || 'cat-1',
          progress: 0,
          nextStep: newGoalNext.trim(),
        },
        ...prev.goals,
      ],
    }));
    setNewGoalTitle('');
    setNewGoalNext('');
  };

  const updateGoalProgress = (id: string, progress: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, progress } : g)),
    }));
  };

  const deleteGoal = (id: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== id),
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DACB] pb-5">
        <div>
          <p className="text-xs font-medium text-[#6B4C6E]">Temel Bölümler · 02</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
            Hedefler & Alışkanlık Çizelgesi
          </h1>
          <p className="text-sm text-[#70685D] mt-1">
            Alışkanlıklarınızı gün gün boyayın; aylık tamamlama oranlarınız otomatik hesaplanır.
          </p>
        </div>

        <select
          value={activeMonthKey}
          onChange={(e) => setActiveMonthKey(e.target.value)}
          className="px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg font-medium no-print"
        >
          {SIXTEEN_MONTHS.map((m) => (
            <option key={m.key} value={m.key}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* Interactive Monthly Habit Matrix */}
      <section className="bg-white border border-[#E2DACB] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFEAE0] pb-4">
          <h2 className="text-lg font-semibold text-[#1E1C19] font-display">
            {monthObj.name} — Alışkanlık Takibi
          </h2>
          <form onSubmit={addHabit} className="flex flex-wrap items-center gap-2 no-print">
            <input
              type="text"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              placeholder="Yeni alışkanlık..."
              className="px-3 py-1.5 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6B4C6E]"
            />
            <select
              value={newHabitCat}
              onChange={(e) => setNewHabitCat(e.target.value)}
              className="px-2.5 py-1.5 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
            >
              {state.settings.colorCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#6B4C6E] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Ekle
            </button>
          </form>
        </div>

        {/* Mobile Habit Cards (7-column compact month grid per habit) */}
        <div className="md:hidden space-y-4">
          {state.habits.map((habit) => {
            const completed = habit.completedDays[activeMonthKey] || [];
            const rate = Math.round((completed.length / daysInMonth) * 100);
            const cat = state.settings.colorCategories.find(
              (c) => c.id === habit.colorCategoryId
            );
            const color = cat?.hex || '#2D5A47';

            return (
              <div
                key={habit.id}
                className="p-3.5 rounded-xl border border-[#E5DEC9] bg-[#FAF8F2] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-sm font-semibold text-[#1E1C19] break-words">
                      {habit.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono tabular-nums text-[#3F3A32]">
                      %{rate} ({completed.length})
                    </span>
                    <button
                      onClick={() => deleteHabit(habit.id)}
                      className="p-1 text-[#C5BBA5] hover:text-red-600 no-print"
                      aria-label="Alışkanlığı sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-8 gap-1">
                  {dayNumbers.map((d) => {
                    const active = completed.includes(d);
                    return (
                      <button
                        key={d}
                        onClick={() => toggleHabitDay(habit.id, d)}
                        aria-label={`${habit.name} ${d}. gün`}
                        className={`h-7 rounded border text-[11px] font-mono tabular-nums flex items-center justify-center transition-colors ${
                          active
                            ? 'border-transparent text-white font-semibold'
                            : 'border-[#DDD5C5] bg-white text-[#70685D]'
                        }`}
                        style={active ? { backgroundColor: color } : undefined}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop & Tablet Full 31-Day Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-[#E2DACB] text-[11px] font-mono text-[#70685D]">
                <th className="py-2 pr-4 font-semibold text-[#3F3A32] w-52">Alışkanlık</th>
                {dayNumbers.map((d) => (
                  <th key={d} className="py-2 text-center font-normal w-6">
                    {d}
                  </th>
                ))}
                <th className="py-2 pl-3 text-right font-semibold text-[#3F3A32] w-20">Oran</th>
                <th className="w-8 no-print" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0]">
              {state.habits.map((habit) => {
                const completed = habit.completedDays[activeMonthKey] || [];
                const rate = Math.round((completed.length / daysInMonth) * 100);
                const cat = state.settings.colorCategories.find(
                  (c) => c.id === habit.colorCategoryId
                );
                const color = cat?.hex || '#2D5A47';

                return (
                  <tr key={habit.id} className="hover:bg-[#FAF8F2]">
                    <td className="py-2.5 pr-4 text-sm font-medium text-[#1E1C19]">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: color }}
                        />
                        <span className="truncate max-w-[170px]">{habit.name}</span>
                      </div>
                    </td>
                    {dayNumbers.map((d) => {
                      const active = completed.includes(d);
                      return (
                        <td key={d} className="py-1.5 text-center">
                          <button
                            onClick={() => toggleHabitDay(habit.id, d)}
                            aria-label={`${habit.name} ${d}. gün`}
                            className={`w-5 h-5 rounded border transition-colors mx-auto block ${
                              active
                                ? 'border-transparent'
                                : 'border-[#DDD5C5] bg-[#FAF8F2] hover:border-[#B47B2B]'
                            }`}
                            style={active ? { backgroundColor: color } : undefined}
                          />
                        </td>
                      );
                    })}
                    <td className="py-2.5 pl-3 text-right text-xs font-mono tabular-nums text-[#3F3A32]">
                      %{rate} ({completed.length})
                    </td>
                    <td className="py-2.5 text-right no-print">
                      <button
                        onClick={() => deleteHabit(habit.id)}
                        className="p-1 text-[#C5BBA5] hover:text-red-600"
                        aria-label="Alışkanlığı sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Goals Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={addGoal}
          className="lg:col-span-4 bg-[#FAF8F2] border border-[#E2DACB] rounded-xl p-6 space-y-3 no-print"
        >
          <h2 className="text-base font-semibold text-[#1E1C19] font-display flex items-center gap-2">
            <Target className="w-4 h-4 text-[#6B4C6E]" />
            Yeni Hedef Ekle
          </h2>
          <input
            type="text"
            value={newGoalTitle}
            onChange={(e) => setNewGoalTitle(e.target.value)}
            placeholder="Hedef tanımı..."
            className="w-full px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6B4C6E]"
          />
          <input
            type="text"
            value={newGoalTime}
            onChange={(e) => setNewGoalTime(e.target.value)}
            placeholder="Zaman dilimi (örn. 2027 Q2)"
            className="w-full px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg"
          />
          <input
            type="text"
            value={newGoalNext}
            onChange={(e) => setNewGoalNext(e.target.value)}
            placeholder="İlk somut adım..."
            className="w-full px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg"
          />
          <button
            type="submit"
            className="w-full py-2 text-sm font-medium bg-[#6B4C6E] text-white rounded-lg hover:opacity-90"
          >
            Hedefi Kaydet
          </button>
        </form>

        <div className="lg:col-span-8 space-y-4">
          {state.goals.map((goal) => (
            <div
              key={goal.id}
              className="bg-white border border-[#E2DACB] rounded-xl p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs text-[#70685D] font-mono">{goal.timeframe}</span>
                  <h3 className="text-lg font-semibold text-[#1E1C19] font-display">{goal.title}</h3>
                  {goal.nextStep && (
                    <p className="text-xs text-[#57524A] mt-1">Sonraki adım: {goal.nextStep}</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold font-mono tabular-nums text-[#6B4C6E]">
                    %{goal.progress}
                  </span>
                  <button
                    onClick={() => deleteGoal(goal.id)}
                    className="p-1 text-[#C5BBA5] hover:text-red-600 no-print"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={goal.progress}
                onChange={(e) => updateGoalProgress(goal.id, Number(e.target.value))}
                className="w-full accent-[#6B4C6E]"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
