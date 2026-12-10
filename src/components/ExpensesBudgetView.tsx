import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  Check,
  CheckCircle2,
  Clock,
  Pencil,
  PiggyBank,
  Plus,
  Repeat,
  Trash2,
  X,
} from 'lucide-react';
import { SIXTEEN_MONTHS } from '../data/defaults';
import { PlannerState } from '../types/planner';
import {
  EffectiveExpenseItem,
  getEffectiveIncomeBudgets,
  getEffectiveMonthBudgets,
  getEffectiveMonthExpenses,
  getEffectiveMonthIncomes,
  getIncomeCategories,
  removeExpenseCategoryAt,
  removeIncomeCategoryAt,
} from '../utils/budget';

interface ExpensesBudgetViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
  formatMoney: (amount: number) => string;
  currencySymbol: string;
  onGoToSettings: () => void;
}

export const ExpensesBudgetView: React.FC<ExpensesBudgetViewProps> = ({
  state,
  setState,
  formatMoney,
  currencySymbol,
  onGoToSettings,
}) => {
  const [activeLedgerTab, setActiveLedgerTab] = useState<'expense' | 'income'>('expense');
  const [activeMonthKey, setActiveMonthKey] = useState('2026-12');

  // Expense entry state
  const [txDate, setTxDate] = useState('2026-12-09');
  const [txCatIdx, setTxCatIdx] = useState(1);
  const [txDesc, setTxDesc] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txRecurring, setTxRecurring] = useState(true);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [editingAmount, setEditingAmount] = useState('');

  // Income entry state
  const [incDate, setIncDate] = useState('2026-12-09');
  const [incCatIdx, setIncCatIdx] = useState(0);
  const [incDesc, setIncDesc] = useState('');
  const [incAmount, setIncAmount] = useState('');
  const [incRecurring, setIncRecurring] = useState(true);
  const [newIncomeCategoryName, setNewIncomeCategoryName] = useState('');
  const [editingIncomeId, setEditingIncomeId] = useState<string | null>(null);
  const [editingIncomeAmount, setEditingIncomeAmount] = useState('');

  // Savings goal state
  const [newSavTitle, setNewSavTitle] = useState('');
  const [newSavTarget, setNewSavTarget] = useState('');
  const [newSavSaved, setNewSavSaved] = useState('');

  const monthObj =
    SIXTEEN_MONTHS.find((m) => m.key === activeMonthKey) || SIXTEEN_MONTHS[0];

  // Expense calculations
  const budgets = getEffectiveMonthBudgets(state, activeMonthKey);
  const monthTransactions = getEffectiveMonthExpenses(state, activeMonthKey);

  const actualsByCategory = state.settings.expenseCategories.map((_, idx) =>
    monthTransactions
      .filter((t) => t.categoryIndex === idx)
      .reduce((sum, t) => sum + t.amount, 0)
  );

  const totalBudget = budgets.reduce((sum, val) => sum + (Number(val) || 0), 0);
  const totalActual = actualsByCategory.reduce((sum, val) => sum + val, 0);
  const remaining = totalBudget - totalActual;

  // Income calculations
  const incomeCategories = getIncomeCategories(state);
  const incomeBudgets = getEffectiveIncomeBudgets(state, activeMonthKey);
  const monthIncomes = getEffectiveMonthIncomes(state, activeMonthKey);

  const actualsByIncomeCategory = incomeCategories.map((_, idx) =>
    monthIncomes
      .filter((t) => t.categoryIndex === idx)
      .reduce((sum, t) => sum + t.amount, 0)
  );

  const totalPlannedIncome = incomeBudgets.reduce((sum, val) => sum + (Number(val) || 0), 0);
  const totalActualIncome = actualsByIncomeCategory.reduce((sum, val) => sum + val, 0);
  const netCashFlow = totalActualIncome - totalActual;

  // --- Expense handlers ---
  const updateCategoryBudget = (idx: number, value: number) => {
    setState((prev) => {
      const catLen = prev.settings.expenseCategories.length;
      const existing = prev.monthBudgets[activeMonthKey];
      const nextArr: (number | null)[] = Array.from({ length: catLen }, (_, i) => {
        const raw = existing?.[i];
        return typeof raw === 'number' && !Number.isNaN(raw) ? raw : null;
      });
      nextArr[idx] = Math.max(0, Number.isFinite(value) ? value : 0);
      return {
        ...prev,
        monthBudgets: {
          ...prev.monthBudgets,
          [activeMonthKey]: nextArr,
        },
      };
    });
  };

  const addExpenseCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const newIndex = state.settings.expenseCategories.length;
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        expenseCategories: [...prev.settings.expenseCategories, trimmed],
      },
    }));
    setTxCatIdx(newIndex);
    setNewCategoryName('');
  };

  const deleteExpenseCategory = (idx: number) => {
    setState((prev) => removeExpenseCategoryAt(prev, idx));
    setTxCatIdx((prevIdx) => {
      if (prevIdx === idx) return 0;
      if (prevIdx > idx) return prevIdx - 1;
      return prevIdx;
    });
  };

  const addTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(txAmount);
    if (!txDesc.trim() || !Number.isFinite(amt) || amt <= 0) return;

    const safeCatIdx = Math.min(
      Math.max(0, txCatIdx),
      Math.max(0, state.settings.expenseCategories.length - 1)
    );

    if (txRecurring) {
      const dayNum = Number((txDate || '').split('-')[2]) || 1;
      setState((prev) => ({
        ...prev,
        recurringExpenses: [
          {
            id: `rec-${Date.now()}`,
            startMonthKey: activeMonthKey,
            dayOfMonth: Math.min(28, Math.max(1, dayNum)),
            categoryIndex: safeCatIdx,
            description: txDesc.trim(),
            amount: amt,
          },
          ...(prev.recurringExpenses || []),
        ],
      }));
    } else {
      setState((prev) => ({
        ...prev,
        expenseTransactions: [
          {
            id: `ex-${Date.now()}`,
            monthKey: activeMonthKey,
            date: txDate || `${activeMonthKey}-01`,
            categoryIndex: safeCatIdx,
            description: txDesc.trim(),
            amount: amt,
          },
          ...prev.expenseTransactions,
        ],
      }));
    }

    setTxDesc('');
    setTxAmount('');
  };

  const deleteExpenseItem = (item: EffectiveExpenseItem) => {
    if (!item.isRecurring || !item.ruleId) {
      setState((prev) => ({
        ...prev,
        expenseTransactions: prev.expenseTransactions.filter((t) => t.id !== item.id),
      }));
      return;
    }

    setState((prev) => {
      const rules = prev.recurringExpenses || [];
      return {
        ...prev,
        recurringExpenses: rules
          .map((rule) => {
            if (rule.id !== item.ruleId) return rule;
            if (activeMonthKey <= rule.startMonthKey) {
              return null;
            }
            return { ...rule, endMonthKey: activeMonthKey };
          })
          .filter((r): r is NonNullable<typeof r> => r !== null),
      };
    });
  };

  const startEditExpense = (item: EffectiveExpenseItem) => {
    setEditingExpenseId(item.id);
    setEditingAmount(String(item.amount));
  };

  const saveEditExpense = (item: EffectiveExpenseItem) => {
    const amt = Number(editingAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setEditingExpenseId(null);
      return;
    }

    if (!item.isRecurring || !item.ruleId) {
      setState((prev) => ({
        ...prev,
        expenseTransactions: prev.expenseTransactions.map((t) =>
          t.id === item.id ? { ...t, amount: amt } : t
        ),
      }));
      setEditingExpenseId(null);
      return;
    }

    setState((prev) => {
      const rules = prev.recurringExpenses || [];
      const target = rules.find((r) => r.id === item.ruleId);
      if (!target) return prev;

      if (activeMonthKey <= target.startMonthKey) {
        return {
          ...prev,
          recurringExpenses: rules.map((r) =>
            r.id === item.ruleId ? { ...r, amount: amt } : r
          ),
        };
      }

      const updatedRules = rules.map((r) =>
        r.id === item.ruleId ? { ...r, endMonthKey: activeMonthKey } : r
      );
      updatedRules.unshift({
        id: `rec-${Date.now()}`,
        startMonthKey: activeMonthKey,
        endMonthKey: target.endMonthKey,
        dayOfMonth: target.dayOfMonth,
        categoryIndex: target.categoryIndex,
        description: target.description,
        amount: amt,
      });

      return {
        ...prev,
        recurringExpenses: updatedRules,
      };
    });

    setEditingExpenseId(null);
  };

  // --- Income handlers ---
  const updateIncomeCategoryBudget = (idx: number, value: number) => {
    setState((prev) => {
      const cats = getIncomeCategories(prev);
      const existing = prev.monthIncomeBudgets?.[activeMonthKey];
      const nextArr: (number | null)[] = Array.from({ length: cats.length }, (_, i) => {
        const raw = existing?.[i];
        return typeof raw === 'number' && !Number.isNaN(raw) ? raw : null;
      });
      nextArr[idx] = Math.max(0, Number.isFinite(value) ? value : 0);
      return {
        ...prev,
        monthIncomeBudgets: {
          ...(prev.monthIncomeBudgets || {}),
          [activeMonthKey]: nextArr,
        },
      };
    });
  };

  const addIncomeCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newIncomeCategoryName.trim();
    if (!trimmed) return;
    const currentCats = getIncomeCategories(state);
    const newIndex = currentCats.length;
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        incomeCategories: [...getIncomeCategories(prev), trimmed],
      },
    }));
    setIncCatIdx(newIndex);
    setNewIncomeCategoryName('');
  };

  const deleteIncomeCategory = (idx: number) => {
    setState((prev) => removeIncomeCategoryAt(prev, idx));
    setIncCatIdx((prevIdx) => {
      if (prevIdx === idx) return 0;
      if (prevIdx > idx) return prevIdx - 1;
      return prevIdx;
    });
  };

  const addIncomeTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(incAmount);
    if (!incDesc.trim() || !Number.isFinite(amt) || amt <= 0) return;

    const safeCatIdx = Math.min(
      Math.max(0, incCatIdx),
      Math.max(0, incomeCategories.length - 1)
    );

    if (incRecurring) {
      const dayNum = Number((incDate || '').split('-')[2]) || 1;
      setState((prev) => ({
        ...prev,
        recurringIncomes: [
          {
            id: `rec-in-${Date.now()}`,
            startMonthKey: activeMonthKey,
            dayOfMonth: Math.min(28, Math.max(1, dayNum)),
            categoryIndex: safeCatIdx,
            description: incDesc.trim(),
            amount: amt,
          },
          ...(prev.recurringIncomes || []),
        ],
      }));
    } else {
      setState((prev) => ({
        ...prev,
        incomeTransactions: [
          {
            id: `in-${Date.now()}`,
            monthKey: activeMonthKey,
            date: incDate || `${activeMonthKey}-01`,
            categoryIndex: safeCatIdx,
            description: incDesc.trim(),
            amount: amt,
          },
          ...(prev.incomeTransactions || []),
        ],
      }));
    }

    setIncDesc('');
    setIncAmount('');
  };

  const deleteIncomeItem = (item: EffectiveExpenseItem) => {
    if (!item.isRecurring || !item.ruleId) {
      setState((prev) => ({
        ...prev,
        incomeTransactions: (prev.incomeTransactions || []).filter((t) => t.id !== item.id),
      }));
      return;
    }

    setState((prev) => {
      const rules = prev.recurringIncomes || [];
      return {
        ...prev,
        recurringIncomes: rules
          .map((rule) => {
            if (rule.id !== item.ruleId) return rule;
            if (activeMonthKey <= rule.startMonthKey) {
              return null;
            }
            return { ...rule, endMonthKey: activeMonthKey };
          })
          .filter((r): r is NonNullable<typeof r> => r !== null),
      };
    });
  };

  const startEditIncome = (item: EffectiveExpenseItem) => {
    setEditingIncomeId(item.id);
    setEditingIncomeAmount(String(item.amount));
  };

  const saveEditIncome = (item: EffectiveExpenseItem) => {
    const amt = Number(editingIncomeAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setEditingIncomeId(null);
      return;
    }

    if (!item.isRecurring || !item.ruleId) {
      setState((prev) => ({
        ...prev,
        incomeTransactions: (prev.incomeTransactions || []).map((t) =>
          t.id === item.id ? { ...t, amount: amt } : t
        ),
      }));
      setEditingIncomeId(null);
      return;
    }

    setState((prev) => {
      const rules = prev.recurringIncomes || [];
      const target = rules.find((r) => r.id === item.ruleId);
      if (!target) return prev;

      if (activeMonthKey <= target.startMonthKey) {
        return {
          ...prev,
          recurringIncomes: rules.map((r) =>
            r.id === item.ruleId ? { ...r, amount: amt } : r
          ),
        };
      }

      const updatedRules = rules.map((r) =>
        r.id === item.ruleId ? { ...r, endMonthKey: activeMonthKey } : r
      );
      updatedRules.unshift({
        id: `rec-in-${Date.now()}`,
        startMonthKey: activeMonthKey,
        endMonthKey: target.endMonthKey,
        dayOfMonth: target.dayOfMonth,
        categoryIndex: target.categoryIndex,
        description: target.description,
        amount: amt,
      });

      return {
        ...prev,
        recurringIncomes: updatedRules,
      };
    });

    setEditingIncomeId(null);
  };

  // --- Savings handlers ---
  const addSavingsGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(newSavTarget);
    const saved = Number(newSavSaved) || 0;
    if (!newSavTitle.trim() || !Number.isFinite(target) || target <= 0) return;
    setState((prev) => ({
      ...prev,
      savingsGoals: [
        ...prev.savingsGoals,
        {
          id: `sav-${Date.now()}`,
          title: newSavTitle.trim(),
          targetAmount: target,
          savedAmount: saved,
          targetDate: '',
        },
      ],
    }));
    setNewSavTitle('');
    setNewSavTarget('');
    setNewSavSaved('');
  };

  const updateSavingsAmount = (id: string, savedAmount: number) => {
    setState((prev) => ({
      ...prev,
      savingsGoals: prev.savingsGoals.map((s) =>
        s.id === id ? { ...s, savedAmount: Math.max(0, savedAmount) } : s
      ),
    }));
  };

  const deleteSavingsGoal = (id: string) => {
    setState((prev) => ({
      ...prev,
      savingsGoals: prev.savingsGoals.filter((s) => s.id !== id),
    }));
  };

  const renderExpenseStatusBadge = (b: number, a: number) => {
    if (a > b) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#9E3B42] whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          {b === 0 ? 'Bütçesiz Aşım' : 'Aşım'}
        </span>
      );
    }
    if (b === 0 && a === 0) {
      return <span className="text-xs text-[#8C8375] whitespace-nowrap">Planlanmadı</span>;
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2D5A47] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        Uygun
      </span>
    );
  };

  const renderIncomeStatusBadge = (planned: number, actual: number) => {
    if (planned === 0 && actual === 0) {
      return <span className="text-xs text-[#8C8375] whitespace-nowrap">Planlanmadı</span>;
    }
    if (actual >= planned) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2D5A47] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          Ulaşıldı
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B47B2B] whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        Bekleniyor
      </span>
    );
  };

  const savingsGoalsSection = (
    <section className="bg-white border border-[#E2DACB] rounded-xl p-4 sm:p-6 space-y-4">
      <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2">
        <PiggyBank className="w-4 h-4 text-[#B47B2B]" />
        Birikim Hedefleri
      </h2>

      <div className="space-y-4">
        {state.savingsGoals.map((goal) => {
          const pct =
            goal.targetAmount > 0
              ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
              : 0;
          return (
            <div
              key={goal.id}
              className="p-3.5 rounded-lg border border-[#E2DACB] bg-[#FAF8F2] space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#1E1C19] min-w-0 break-words">
                  {goal.title}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono tabular-nums text-[#2D5A47]">
                    %{pct}
                  </span>
                  <button
                    onClick={() => deleteSavingsGoal(goal.id)}
                    className="text-[#C5BBA5] hover:text-red-600 no-print"
                    aria-label="Hedefi sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="h-1.5 w-full bg-[#E5DEC9] rounded-full overflow-hidden">
                <div className="h-full bg-[#2D5A47]" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex flex-wrap items-center justify-between text-xs text-[#57524A] gap-2">
                <div className="flex items-center gap-1.5">
                  <span>Biriken:</span>
                  <input
                    type="number"
                    min={0}
                    value={goal.savedAmount}
                    onChange={(e) =>
                      updateSavingsAmount(goal.id, Number(e.target.value))
                    }
                    className="w-24 px-2 py-0.5 font-mono tabular-nums bg-white border border-[#DDD5C5] rounded"
                  />
                </div>
                <span className="font-mono tabular-nums">
                  Hedef: {formatMoney(goal.targetAmount)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={addSavingsGoal} className="flex flex-wrap gap-2 pt-2 no-print">
        <input
          type="text"
          value={newSavTitle}
          onChange={(e) => setNewSavTitle(e.target.value)}
          placeholder="Hedef adı..."
          className="flex-1 min-w-[120px] px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
        />
        <input
          type="number"
          value={newSavSaved}
          onChange={(e) => setNewSavSaved(e.target.value)}
          placeholder="Biriken"
          className="w-20 min-w-0 px-2.5 py-1.5 text-xs font-mono bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
        />
        <input
          type="number"
          value={newSavTarget}
          onChange={(e) => setNewSavTarget(e.target.value)}
          placeholder="Hedef"
          className="w-20 min-w-0 px-2.5 py-1.5 text-xs font-mono bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
        />
        <button
          type="submit"
          className="px-3 py-1.5 text-xs font-medium bg-[#1E1C19] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
        >
          Ekle
        </button>
      </form>
    </section>
  );

  return (
    <div className="space-y-8 min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DACB] pb-5">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#2D5A47]">Temel Bölümler · 03</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
            Gelir, Harcama & Bütçe Defteri
          </h1>
          <p className="text-sm text-[#70685D] mt-1">
            {incomeCategories.length} gelir ve {state.settings.expenseCategories.length} harcama kategoriniz ({currencySymbol}) tüm aylarda senkronizedir; siz değiştirmedikçe tutarlar sonraki aylarda da aynı kalır.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            onClick={onGoToSettings}
            className="px-3 py-2 text-xs font-medium border border-[#DDD5C5] bg-[#FAF8F2] text-[#1E1C19] rounded-lg hover:bg-[#EFEAE0] whitespace-nowrap shrink-0"
          >
            Kategorileri / Para Birimini Düzenle
          </button>
          <select
            value={activeMonthKey}
            onChange={(e) => {
              const nextMonth = e.target.value;
              const nextDefaultDate =
                nextMonth === '2026-12' ? '2026-12-09' : `${nextMonth}-01`;
              setActiveMonthKey(nextMonth);
              setTxDate(nextDefaultDate);
              setIncDate(nextDefaultDate);
              setEditingExpenseId(null);
              setEditingIncomeId(null);
            }}
            className="px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg font-medium"
          >
            {SIXTEEN_MONTHS.map((m) => (
              <option key={m.key} value={m.key}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4-Column Financial KPI Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-[#FAF8F2] border border-[#E2DACB] rounded-xl min-w-0">
          <p className="text-xs text-[#70685D]">{monthObj.name} — Toplam Gelir</p>
          <p className="mt-2 text-2xl font-bold text-[#2D5A47] font-mono tabular-nums">
            {formatMoney(totalActualIncome)}
          </p>
          <p className="mt-1 text-xs text-[#70685D] font-mono tabular-nums">
            Planlanan: {formatMoney(totalPlannedIncome)}
          </p>
        </div>

        <div className="p-5 bg-[#FAF8F2] border border-[#E2DACB] rounded-xl min-w-0">
          <p className="text-xs text-[#70685D]">Gerçekleşen Harcama</p>
          <p className="mt-2 text-2xl font-bold text-[#1E1C19] font-mono tabular-nums">
            {formatMoney(totalActual)}
          </p>
          <p className="mt-1 text-xs text-[#70685D] font-mono tabular-nums">
            Bütçe: {formatMoney(totalBudget)}
          </p>
        </div>

        <div className="p-5 bg-[#FAF8F2] border border-[#E2DACB] rounded-xl min-w-0">
          <p className="text-xs text-[#70685D]">Net Nakit Akışı</p>
          <p
            className={`mt-2 text-2xl font-bold font-mono tabular-nums ${
              netCashFlow >= 0 ? 'text-[#2D5A47]' : 'text-[#9E3B42]'
            }`}
          >
            {netCashFlow >= 0 ? `+${formatMoney(netCashFlow)}` : formatMoney(netCashFlow)}
          </p>
          <p className="mt-1 text-xs text-[#70685D]">Gelir − Harcama</p>
        </div>

        <div className="p-5 bg-[#FAF8F2] border border-[#E2DACB] rounded-xl min-w-0">
          <p className="text-xs text-[#70685D]">Kalan Harcama Bütçesi</p>
          <p
            className={`mt-2 text-2xl font-bold font-mono tabular-nums ${
              remaining >= 0 ? 'text-[#2D5A47]' : 'text-[#9E3B42]'
            }`}
          >
            {remaining >= 0 ? `+${formatMoney(remaining)}` : formatMoney(remaining)}
          </p>
          <p className="mt-1 text-xs text-[#70685D]">Bütçe − Harcama</p>
        </div>
      </section>

      {/* Visual Cash-Flow Proportion Bar */}
      {(totalActualIncome > 0 || totalActual > 0) && (
        <section className="p-4 bg-white border border-[#E2DACB] rounded-xl space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57524A]">
            <span className="font-semibold text-[#1E1C19]">
              {monthObj.name} — Gelir & Harcama Dengesi
            </span>
            <span className="font-mono tabular-nums">
              {totalActualIncome > 0
                ? `Harcama / Gelir oranı: %${Math.round((totalActual / totalActualIncome) * 100)}`
                : 'Henüz gelir kaydı yok'}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#EFEAE0] overflow-hidden flex">
            {(() => {
              const total = Math.max(1, totalActualIncome + totalActual);
              const incomePct = Math.round((totalActualIncome / total) * 100);
              const expensePct = 100 - incomePct;
              return (
                <>
                  <div
                    className="h-full bg-[#2D5A47] transition-all"
                    style={{ width: `${incomePct}%` }}
                    title={`Gelir: ${formatMoney(totalActualIncome)}`}
                  />
                  <div
                    className="h-full bg-[#B3543A] transition-all"
                    style={{ width: `${expensePct}%` }}
                    title={`Harcama: ${formatMoney(totalActual)}`}
                  />
                </>
              );
            })()}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#70685D]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#2D5A47]" />
              Gelir: <strong className="font-mono text-[#1E1C19]">{formatMoney(totalActualIncome)}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#B3543A]" />
              Harcama: <strong className="font-mono text-[#1E1C19]">{formatMoney(totalActual)}</strong>
            </span>
          </div>
        </section>
      )}

      {/* Ledger Switcher: Giderler & Bütçe vs Gelirler & Kategoriler */}
      <div className="inline-flex flex-wrap max-w-full bg-[#EAE4D7] p-1 rounded-lg gap-1 no-print">
        <button
          onClick={() => setActiveLedgerTab('expense')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeLedgerTab === 'expense'
              ? 'bg-white text-[#1E1C19] shadow-xs'
              : 'text-[#57524A] hover:text-[#1E1C19]'
          }`}
        >
          <ArrowUpCircle className="w-3.5 h-3.5 text-[#9E3B42]" />
          Giderler & Bütçe ({state.settings.expenseCategories.length})
        </button>
        <button
          onClick={() => setActiveLedgerTab('income')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeLedgerTab === 'income'
              ? 'bg-white text-[#1E1C19] shadow-xs'
              : 'text-[#57524A] hover:text-[#1E1C19]'
          }`}
        >
          <ArrowDownCircle className="w-3.5 h-3.5 text-[#2D5A47]" />
          Gelirler & Kategoriler ({incomeCategories.length})
        </button>
      </div>

      {activeLedgerTab === 'expense' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Expense Categories Auto-Calculating Ledger */}
          <section className="lg:col-span-7 min-w-0 bg-white border border-[#E2DACB] rounded-xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] pb-3">
              <div>
                <h2 className="text-lg font-semibold text-[#1E1C19] font-display">
                  {state.settings.expenseCategories.length} Harcama Kategorisi — Bütçe & Gerçekleşen
                </h2>
                <p className="text-xs text-[#70685D] mt-0.5">
                  Planladığınız tutarlar siz değiştirene kadar sonraki aylara otomatik aktarılır.
                </p>
              </div>
            </div>

            {/* Add New Expense Category Form */}
            <form onSubmit={addExpenseCategory} className="flex flex-wrap gap-2 no-print">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Yeni harcama kategorisi (ör. Abonelikler)..."
                className="flex-1 min-w-[160px] px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium bg-[#2D5A47] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                Kategori Ekle
              </button>
            </form>

            {/* Mobile Stacked Cards */}
            <div className="sm:hidden divide-y divide-[#EFEAE0]">
              {state.settings.expenseCategories.map((catName, idx) => {
                const b = Number(budgets[idx]) || 0;
                const a = actualsByCategory[idx] || 0;
                const over = a > b;
                const pct = b > 0 ? Math.min(100, Math.round((a / b) * 100)) : a > 0 ? 100 : 0;

                return (
                  <div key={idx} className="py-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm text-[#1E1C19] min-w-0 break-words">
                        {catName}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        {renderExpenseStatusBadge(b, a)}
                        {state.settings.expenseCategories.length > 1 && (
                          <button
                            onClick={() => deleteExpenseCategory(idx)}
                            className="p-1 text-[#C5BBA5] hover:text-red-600 no-print"
                            aria-label={`${catName} kategorisini sil`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="h-1.5 w-full bg-[#EFEAE0] rounded-full overflow-hidden">
                      <div
                        className={`h-full ${over ? 'bg-[#9E3B42]' : 'bg-[#2D5A47]'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <label className="flex items-center gap-1.5 text-[#70685D]">
                        <span>Plan ({currencySymbol}):</span>
                        <input
                          type="number"
                          min={0}
                          value={b || ''}
                          onChange={(e) => updateCategoryBudget(idx, Number(e.target.value))}
                          placeholder="0"
                          className="w-20 px-2 py-1 text-right font-mono tabular-nums text-sm border border-[#DDD5C5] rounded-md bg-[#FAF8F2] text-[#1E1C19] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
                        />
                      </label>
                      <div className="text-right">
                        <span className="text-[#70685D] mr-1">Harcanan:</span>
                        <span className="font-mono font-semibold tabular-nums text-sm text-[#1E1C19]">
                          {formatMoney(a)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className="pt-3 flex items-center justify-between text-sm font-semibold text-[#1E1C19]">
                <span>Toplam</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(totalActual)} / {formatMoney(totalBudget)}
                </span>
              </div>
            </div>

            {/* Desktop & Tablet Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2DACB] text-xs text-[#70685D]">
                    <th className="py-2 pr-3 font-medium">Kategori</th>
                    <th className="py-2 px-3 font-medium text-right">Bütçe ({currencySymbol})</th>
                    <th className="py-2 px-3 font-medium text-right">Gerçekleşen</th>
                    <th className="py-2 pl-3 font-medium text-right">Durum</th>
                    <th className="w-7 no-print" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAE0] text-sm">
                  {state.settings.expenseCategories.map((catName, idx) => {
                    const b = Number(budgets[idx]) || 0;
                    const a = actualsByCategory[idx] || 0;
                    const over = a > b;
                    const pct =
                      b > 0 ? Math.min(100, Math.round((a / b) * 100)) : a > 0 ? 100 : 0;

                    return (
                      <tr key={idx} className="hover:bg-[#FAF8F2]">
                        <td className="py-2.5 pr-3">
                          <div className="font-medium text-[#1E1C19]">{catName}</div>
                          <div className="mt-1 h-1.5 w-full max-w-[160px] bg-[#EFEAE0] rounded-full overflow-hidden">
                            <div
                              className={`h-full ${over ? 'bg-[#9E3B42]' : 'bg-[#2D5A47]'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            min={0}
                            value={b || ''}
                            onChange={(e) => updateCategoryBudget(idx, Number(e.target.value))}
                            placeholder="0"
                            className="w-24 px-2 py-1 text-right font-mono tabular-nums text-sm border border-[#DDD5C5] rounded-md bg-[#FAF8F2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#1E1C19]">
                          {formatMoney(a)}
                        </td>
                        <td className="py-2.5 pl-3 text-right">{renderExpenseStatusBadge(b, a)}</td>
                        <td className="py-2.5 pl-1 text-right no-print">
                          {state.settings.expenseCategories.length > 1 && (
                            <button
                              onClick={() => deleteExpenseCategory(idx)}
                              className="p-1 text-[#C5BBA5] hover:text-red-600"
                              aria-label={`${catName} kategorisini sil`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#DDD5C5] font-semibold text-sm">
                    <td className="py-3 pr-3 text-[#1E1C19]">Toplam</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#1E1C19]">
                      {formatMoney(totalBudget)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#1E1C19]">
                      {formatMoney(totalActual)}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono tabular-nums text-[#57524A]">
                      {totalBudget > 0 ? `%${Math.round((totalActual / totalBudget) * 100)}` : '—'}
                    </td>
                    <td className="no-print" />
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Right Column: Expense Entry & Log + Savings Goals */}
          <div className="lg:col-span-5 min-w-0 space-y-6">
            <section className="bg-white border border-[#E2DACB] rounded-xl p-4 sm:p-6 space-y-4">
              <h2 className="text-lg font-semibold text-[#1E1C19] font-display">
                Harcama Ekle & Döküm
              </h2>

              <form onSubmit={addTransaction} className="space-y-2.5 no-print">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full min-w-0 px-2.5 py-2 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
                  />
                  <select
                    value={txCatIdx}
                    onChange={(e) => setTxCatIdx(Number(e.target.value))}
                    className="w-full min-w-0 px-2.5 py-2 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
                  >
                    {state.settings.expenseCategories.map((c, idx) => (
                      <option key={idx} value={idx}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={txDesc}
                    onChange={(e) => setTxDesc(e.target.value)}
                    placeholder="Açıklama (ör. Kira, Market)..."
                    className="flex-1 min-w-[140px] w-full px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
                  />
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder={currencySymbol}
                    className="w-24 min-w-0 px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-[#2D5A47] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Ekle
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs text-[#57524A] cursor-pointer pt-0.5 select-none">
                  <input
                    type="checkbox"
                    checked={txRecurring}
                    onChange={(e) => setTxRecurring(e.target.checked)}
                    className="w-4 h-4 accent-[#2D5A47] rounded"
                  />
                  <span>Ben değiştirmedikçe sonraki aylarda da aynı kalsın</span>
                </label>
              </form>

              <div className="divide-y divide-[#EFEAE0] max-h-[300px] overflow-y-auto">
                {monthTransactions.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#8C8375]">
                    Bu ay için henüz harcama kaydı yok.
                  </p>
                ) : (
                  monthTransactions.map((tx) => {
                    const isEditing = editingExpenseId === tx.id;
                    return (
                      <div key={tx.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm text-[#1E1C19] truncate flex items-center gap-1.5">
                            <span className="truncate">{tx.description}</span>
                            {tx.isRecurring && (
                              <span
                                title="Değiştirilene kadar her ay tekrarlanır"
                                className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#2D5A47] shrink-0"
                              >
                                <Repeat className="w-3 h-3" />
                                Aylık
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#70685D]">
                            {state.settings.expenseCategories[tx.categoryIndex] || 'Diğer'} ·{' '}
                            <span className="font-mono tabular-nums">{tx.date}</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isEditing ? (
                            <div className="flex items-center gap-1 no-print">
                              <input
                                type="number"
                                min={0}
                                step="any"
                                value={editingAmount}
                                onChange={(e) => setEditingAmount(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && saveEditExpense(tx)}
                                className="w-20 px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#2D5A47] rounded"
                                autoFocus
                              />
                              <button
                                onClick={() => saveEditExpense(tx)}
                                className="p-1 text-[#2D5A47] hover:bg-[#FAF8F2] rounded"
                                aria-label="Kaydet"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setEditingExpenseId(null)}
                                className="p-1 text-[#70685D] hover:bg-[#FAF8F2] rounded"
                                aria-label="İptal"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <span className="text-sm font-semibold font-mono tabular-nums text-[#1E1C19]">
                                {formatMoney(tx.amount)}
                              </span>
                              <button
                                onClick={() => startEditExpense(tx)}
                                className="p-1 text-[#A89F91] hover:text-[#2D5A47] no-print"
                                aria-label="Tutarı düzenle"
                                title="Bu aydan itibaren tutarı değiştir"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deleteExpenseItem(tx)}
                                className="p-1 text-[#C5BBA5] hover:text-red-600 no-print"
                                aria-label="Harcamayı sil"
                                title={
                                  tx.isRecurring
                                    ? 'Bu aydan itibaren kaldır'
                                    : 'Harcamayı sil'
                                }
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {savingsGoalsSection}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Income Categories Auto-Calculating Ledger */}
          <section className="lg:col-span-7 min-w-0 bg-white border border-[#E2DACB] rounded-xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] pb-3">
              <div>
                <h2 className="text-lg font-semibold text-[#1E1C19] font-display">
                  {incomeCategories.length} Gelir Kategorisi — Planlanan & Gerçekleşen
                </h2>
                <p className="text-xs text-[#70685D] mt-0.5">
                  Beklediğiniz gelir tutarları siz değiştirene kadar sonraki aylara otomatik aktarılır.
                </p>
              </div>
            </div>

            {/* Add New Income Category Form */}
            <form onSubmit={addIncomeCategory} className="flex flex-wrap gap-2 no-print">
              <input
                type="text"
                value={newIncomeCategoryName}
                onChange={(e) => setNewIncomeCategoryName(e.target.value)}
                placeholder="Yeni gelir kategorisi (ör. Prim, Telif)..."
                className="flex-1 min-w-[160px] px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium bg-[#2D5A47] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                Kategori Ekle
              </button>
            </form>

            {/* Mobile Stacked Cards */}
            <div className="sm:hidden divide-y divide-[#EFEAE0]">
              {incomeCategories.map((catName, idx) => {
                const planned = Number(incomeBudgets[idx]) || 0;
                const actual = actualsByIncomeCategory[idx] || 0;
                const reached = actual >= planned && (planned > 0 || actual > 0);
                const pct =
                  planned > 0
                    ? Math.min(100, Math.round((actual / planned) * 100))
                    : actual > 0
                    ? 100
                    : 0;

                return (
                  <div key={idx} className="py-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm text-[#1E1C19] min-w-0 break-words">
                        {catName}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        {renderIncomeStatusBadge(planned, actual)}
                        {incomeCategories.length > 1 && (
                          <button
                            onClick={() => deleteIncomeCategory(idx)}
                            className="p-1 text-[#C5BBA5] hover:text-red-600 no-print"
                            aria-label={`${catName} kategorisini sil`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="h-1.5 w-full bg-[#EFEAE0] rounded-full overflow-hidden">
                      <div
                        className={`h-full ${reached ? 'bg-[#2D5A47]' : 'bg-[#B47B2B]'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <label className="flex items-center gap-1.5 text-[#70685D]">
                        <span>Plan ({currencySymbol}):</span>
                        <input
                          type="number"
                          min={0}
                          value={planned || ''}
                          onChange={(e) => updateIncomeCategoryBudget(idx, Number(e.target.value))}
                          placeholder="0"
                          className="w-20 px-2 py-1 text-right font-mono tabular-nums text-sm border border-[#DDD5C5] rounded-md bg-[#FAF8F2] text-[#1E1C19] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
                        />
                      </label>
                      <div className="text-right">
                        <span className="text-[#70685D] mr-1">Gelen:</span>
                        <span className="font-mono font-semibold tabular-nums text-sm text-[#2D5A47]">
                          {formatMoney(actual)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className="pt-3 flex items-center justify-between text-sm font-semibold text-[#1E1C19]">
                <span>Toplam</span>
                <span className="font-mono tabular-nums text-[#2D5A47]">
                  {formatMoney(totalActualIncome)} / {formatMoney(totalPlannedIncome)}
                </span>
              </div>
            </div>

            {/* Desktop & Tablet Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2DACB] text-xs text-[#70685D]">
                    <th className="py-2 pr-3 font-medium">Gelir Kategorisi</th>
                    <th className="py-2 px-3 font-medium text-right">Planlanan ({currencySymbol})</th>
                    <th className="py-2 px-3 font-medium text-right">Gerçekleşen</th>
                    <th className="py-2 pl-3 font-medium text-right">Durum</th>
                    <th className="w-7 no-print" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAE0] text-sm">
                  {incomeCategories.map((catName, idx) => {
                    const planned = Number(incomeBudgets[idx]) || 0;
                    const actual = actualsByIncomeCategory[idx] || 0;
                    const reached = actual >= planned && (planned > 0 || actual > 0);
                    const pct =
                      planned > 0
                        ? Math.min(100, Math.round((actual / planned) * 100))
                        : actual > 0
                        ? 100
                        : 0;

                    return (
                      <tr key={idx} className="hover:bg-[#FAF8F2]">
                        <td className="py-2.5 pr-3">
                          <div className="font-medium text-[#1E1C19]">{catName}</div>
                          <div className="mt-1 h-1.5 w-full max-w-[160px] bg-[#EFEAE0] rounded-full overflow-hidden">
                            <div
                              className={`h-full ${reached ? 'bg-[#2D5A47]' : 'bg-[#B47B2B]'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            min={0}
                            value={planned || ''}
                            onChange={(e) =>
                              updateIncomeCategoryBudget(idx, Number(e.target.value))
                            }
                            placeholder="0"
                            className="w-24 px-2 py-1 text-right font-mono tabular-nums text-sm border border-[#DDD5C5] rounded-md bg-[#FAF8F2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-[#2D5A47]">
                          {formatMoney(actual)}
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          {renderIncomeStatusBadge(planned, actual)}
                        </td>
                        <td className="py-2.5 pl-1 text-right no-print">
                          {incomeCategories.length > 1 && (
                            <button
                              onClick={() => deleteIncomeCategory(idx)}
                              className="p-1 text-[#C5BBA5] hover:text-red-600"
                              aria-label={`${catName} kategorisini sil`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#DDD5C5] font-semibold text-sm">
                    <td className="py-3 pr-3 text-[#1E1C19]">Toplam</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#1E1C19]">
                      {formatMoney(totalPlannedIncome)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#2D5A47]">
                      {formatMoney(totalActualIncome)}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono tabular-nums text-[#57524A]">
                      {totalPlannedIncome > 0
                        ? `%${Math.round((totalActualIncome / totalPlannedIncome) * 100)}`
                        : '—'}
                    </td>
                    <td className="no-print" />
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Right Column: Income Entry & Log + Savings Goals */}
          <div className="lg:col-span-5 min-w-0 space-y-6">
            <section className="bg-white border border-[#E2DACB] rounded-xl p-4 sm:p-6 space-y-4">
              <h2 className="text-lg font-semibold text-[#1E1C19] font-display">
                Gelir Ekle & Döküm
              </h2>

              <form onSubmit={addIncomeTransaction} className="space-y-2.5 no-print">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={incDate}
                    onChange={(e) => setIncDate(e.target.value)}
                    className="w-full min-w-0 px-2.5 py-2 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
                  />
                  <select
                    value={incCatIdx}
                    onChange={(e) => setIncCatIdx(Number(e.target.value))}
                    className="w-full min-w-0 px-2.5 py-2 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
                  >
                    {incomeCategories.map((c, idx) => (
                      <option key={idx} value={idx}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={incDesc}
                    onChange={(e) => setIncDesc(e.target.value)}
                    placeholder="Açıklama (ör. Maaş, Kira Geliri)..."
                    className="flex-1 min-w-[140px] w-full px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
                  />
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={incAmount}
                    onChange={(e) => setIncAmount(e.target.value)}
                    placeholder={currencySymbol}
                    className="w-24 min-w-0 px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-[#2D5A47] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Ekle
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs text-[#57524A] cursor-pointer pt-0.5 select-none">
                  <input
                    type="checkbox"
                    checked={incRecurring}
                    onChange={(e) => setIncRecurring(e.target.checked)}
                    className="w-4 h-4 accent-[#2D5A47] rounded"
                  />
                  <span>Ben değiştirmedikçe sonraki aylarda da aynı kalsın</span>
                </label>
              </form>

              <div className="divide-y divide-[#EFEAE0] max-h-[300px] overflow-y-auto">
                {monthIncomes.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#8C8375]">
                    Bu ay için henüz gelir kaydı yok.
                  </p>
                ) : (
                  monthIncomes.map((inc) => {
                    const isEditing = editingIncomeId === inc.id;
                    return (
                      <div key={inc.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm text-[#1E1C19] truncate flex items-center gap-1.5">
                            <span className="truncate">{inc.description}</span>
                            {inc.isRecurring && (
                              <span
                                title="Değiştirilene kadar her ay tekrarlanır"
                                className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#2D5A47] shrink-0"
                              >
                                <Repeat className="w-3 h-3" />
                                Aylık
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#70685D]">
                            {incomeCategories[inc.categoryIndex] || 'Diğer Gelirler'} ·{' '}
                            <span className="font-mono tabular-nums">{inc.date}</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isEditing ? (
                            <div className="flex items-center gap-1 no-print">
                              <input
                                type="number"
                                min={0}
                                step="any"
                                value={editingIncomeAmount}
                                onChange={(e) => setEditingIncomeAmount(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && saveEditIncome(inc)}
                                className="w-20 px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#2D5A47] rounded"
                                autoFocus
                              />
                              <button
                                onClick={() => saveEditIncome(inc)}
                                className="p-1 text-[#2D5A47] hover:bg-[#FAF8F2] rounded"
                                aria-label="Kaydet"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setEditingIncomeId(null)}
                                className="p-1 text-[#70685D] hover:bg-[#FAF8F2] rounded"
                                aria-label="İptal"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <span className="text-sm font-semibold font-mono tabular-nums text-[#2D5A47]">
                                +{formatMoney(inc.amount)}
                              </span>
                              <button
                                onClick={() => startEditIncome(inc)}
                                className="p-1 text-[#A89F91] hover:text-[#2D5A47] no-print"
                                aria-label="Tutarı düzenle"
                                title="Bu aydan itibaren tutarı değiştir"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deleteIncomeItem(inc)}
                                className="p-1 text-[#C5BBA5] hover:text-red-600 no-print"
                                aria-label="Geliri sil"
                                title={
                                  inc.isRecurring
                                    ? 'Bu aydan itibaren kaldır'
                                    : 'Geliri sil'
                                }
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {savingsGoalsSection}
          </div>
        </div>
      )}
    </div>
  );
};
