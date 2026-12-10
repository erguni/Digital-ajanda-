import { DEFAULT_PLANNER_STATE, SIXTEEN_MONTHS } from '../data/defaults';
import { PlannerState } from '../types/planner';

export interface EffectiveExpenseItem {
  id: string;
  monthKey: string;
  date: string;
  categoryIndex: number;
  description: string;
  amount: number;
  isRecurring: boolean;
  ruleId?: string;
}

export function getIncomeCategories(state: PlannerState): string[] {
  if (
    Array.isArray(state.settings.incomeCategories) &&
    state.settings.incomeCategories.length > 0
  ) {
    return state.settings.incomeCategories;
  }
  return DEFAULT_PLANNER_STATE.settings.incomeCategories || ['Maaş & Aylık Gelir'];
}

/**
 * Resolves the planned budget/expected amount for a category in a specific month.
 * Carries forward the most recent earlier month's explicit value unless overridden.
 */
export function getEffectiveCategoryBudget(
  monthBudgets: Record<string, (number | null | undefined)[]>,
  monthKey: string,
  categoryIndex: number
): number {
  const direct = monthBudgets[monthKey]?.[categoryIndex];
  if (typeof direct === 'number' && !Number.isNaN(direct)) {
    return direct;
  }

  const mIdx = SIXTEEN_MONTHS.findIndex((m) => m.key === monthKey);
  if (mIdx > 0) {
    for (let i = mIdx - 1; i >= 0; i--) {
      const val = monthBudgets[SIXTEEN_MONTHS[i].key]?.[categoryIndex];
      if (typeof val === 'number' && !Number.isNaN(val)) {
        return val;
      }
    }
  }

  return 0;
}

export function getEffectiveMonthBudgets(state: PlannerState, monthKey: string): number[] {
  return state.settings.expenseCategories.map((_, idx) =>
    getEffectiveCategoryBudget(state.monthBudgets, monthKey, idx)
  );
}

export function getEffectiveIncomeBudgets(state: PlannerState, monthKey: string): number[] {
  const cats = getIncomeCategories(state);
  const map = state.monthIncomeBudgets || {};
  return cats.map((_, idx) => getEffectiveCategoryBudget(map, monthKey, idx));
}

/**
 * Combines single-month expense transactions with active recurring monthly expenses
 * (where startMonthKey <= monthKey and (!endMonthKey || monthKey < endMonthKey)).
 */
export function getEffectiveMonthExpenses(
  state: PlannerState,
  monthKey: string
): EffectiveExpenseItem[] {
  const oneTime: EffectiveExpenseItem[] = state.expenseTransactions
    .filter((t) => t.monthKey === monthKey)
    .map((t) => ({
      ...t,
      isRecurring: false,
    }));

  const recurringRules = state.recurringExpenses || [];
  const recurring: EffectiveExpenseItem[] = recurringRules
    .filter(
      (r) =>
        monthKey >= r.startMonthKey &&
        (!r.endMonthKey || monthKey < r.endMonthKey)
    )
    .map((r) => {
      const dayStr = String(Math.min(28, Math.max(1, r.dayOfMonth || 1))).padStart(2, '0');
      return {
        id: `rec-${r.id}-${monthKey}`,
        ruleId: r.id,
        monthKey,
        date: `${monthKey}-${dayStr}`,
        categoryIndex: r.categoryIndex,
        description: r.description,
        amount: r.amount,
        isRecurring: true,
      };
    });

  return [...recurring, ...oneTime];
}

/**
 * Combines single-month income transactions with active recurring monthly incomes.
 */
export function getEffectiveMonthIncomes(
  state: PlannerState,
  monthKey: string
): EffectiveExpenseItem[] {
  const oneTime: EffectiveExpenseItem[] = (state.incomeTransactions || [])
    .filter((t) => t.monthKey === monthKey)
    .map((t) => ({
      ...t,
      isRecurring: false,
    }));

  const recurringRules = state.recurringIncomes || [];
  const recurring: EffectiveExpenseItem[] = recurringRules
    .filter(
      (r) =>
        monthKey >= r.startMonthKey &&
        (!r.endMonthKey || monthKey < r.endMonthKey)
    )
    .map((r) => {
      const dayStr = String(Math.min(28, Math.max(1, r.dayOfMonth || 1))).padStart(2, '0');
      return {
        id: `rec-in-${r.id}-${monthKey}`,
        ruleId: r.id,
        monthKey,
        date: `${monthKey}-${dayStr}`,
        categoryIndex: r.categoryIndex,
        description: r.description,
        amount: r.amount,
        isRecurring: true,
      };
    });

  return [...recurring, ...oneTime];
}

/**
 * Helper to remove an expense category index globally and remap remaining indices.
 */
export function removeExpenseCategoryAt(prev: PlannerState, idxToRemove: number): PlannerState {
  if (prev.settings.expenseCategories.length <= 1) return prev;

  const nextCategories = prev.settings.expenseCategories.filter((_, i) => i !== idxToRemove);

  const nextBudgets: Record<string, (number | null)[]> = {};
  for (const [mKey, arr] of Object.entries(prev.monthBudgets)) {
    nextBudgets[mKey] = arr
      .map((v) => (typeof v === 'number' && !Number.isNaN(v) ? v : null))
      .filter((_, i) => i !== idxToRemove);
  }

  const nextTransactions = prev.expenseTransactions
    .filter((t) => t.categoryIndex !== idxToRemove)
    .map((t) => ({
      ...t,
      categoryIndex: t.categoryIndex > idxToRemove ? t.categoryIndex - 1 : t.categoryIndex,
    }));

  const nextRecurring = (prev.recurringExpenses || [])
    .filter((r) => r.categoryIndex !== idxToRemove)
    .map((r) => ({
      ...r,
      categoryIndex: r.categoryIndex > idxToRemove ? r.categoryIndex - 1 : r.categoryIndex,
    }));

  return {
    ...prev,
    settings: {
      ...prev.settings,
      expenseCategories: nextCategories,
    },
    monthBudgets: nextBudgets,
    expenseTransactions: nextTransactions,
    recurringExpenses: nextRecurring,
  };
}

/**
 * Helper to remove an income category index globally and remap remaining indices.
 */
export function removeIncomeCategoryAt(prev: PlannerState, idxToRemove: number): PlannerState {
  const currentCats = getIncomeCategories(prev);
  if (currentCats.length <= 1) return prev;

  const nextCategories = currentCats.filter((_, i) => i !== idxToRemove);

  const nextBudgets: Record<string, (number | null)[]> = {};
  for (const [mKey, arr] of Object.entries(prev.monthIncomeBudgets || {})) {
    nextBudgets[mKey] = arr
      .map((v) => (typeof v === 'number' && !Number.isNaN(v) ? v : null))
      .filter((_, i) => i !== idxToRemove);
  }

  const nextTransactions = (prev.incomeTransactions || [])
    .filter((t) => t.categoryIndex !== idxToRemove)
    .map((t) => ({
      ...t,
      categoryIndex: t.categoryIndex > idxToRemove ? t.categoryIndex - 1 : t.categoryIndex,
    }));

  const nextRecurring = (prev.recurringIncomes || [])
    .filter((r) => r.categoryIndex !== idxToRemove)
    .map((r) => ({
      ...r,
      categoryIndex: r.categoryIndex > idxToRemove ? r.categoryIndex - 1 : r.categoryIndex,
    }));

  return {
    ...prev,
    settings: {
      ...prev.settings,
      incomeCategories: nextCategories,
    },
    monthIncomeBudgets: nextBudgets,
    incomeTransactions: nextTransactions,
    recurringIncomes: nextRecurring,
  };
}
