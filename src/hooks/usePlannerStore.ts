import { useEffect, useState, useCallback } from 'react';
import { DEFAULT_PLANNER_STATE } from '../data/defaults';
import { CurrencyCode, PlannerState } from '../types/planner';

const STORAGE_KEY = 'dijital_planlayici_v1_state';

export function getCurrencySymbol(currency: CurrencyCode, customSymbol: string): string {
  switch (currency) {
    case 'TRY':
      return '₺';
    case 'EUR':
      return '€';
    case 'USD':
      return '$';
    case 'GBP':
      return '£';
    case 'CUSTOM':
      return customSymbol.trim() || '₺';
    default:
      return '₺';
  }
}

export function usePlannerStore() {
  const [state, setState] = useState<PlannerState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PLANNER_STATE;
      const parsed = JSON.parse(raw) as Partial<PlannerState>;
      return {
        ...DEFAULT_PLANNER_STATE,
        ...parsed,
        recurringExpenses: Array.isArray(parsed.recurringExpenses)
          ? parsed.recurringExpenses
          : [],
        monthIncomeBudgets:
          parsed.monthIncomeBudgets || DEFAULT_PLANNER_STATE.monthIncomeBudgets,
        incomeTransactions: Array.isArray(parsed.incomeTransactions)
          ? parsed.incomeTransactions
          : [],
        recurringIncomes: Array.isArray(parsed.recurringIncomes)
          ? parsed.recurringIncomes
          : [],
        settings: {
          ...DEFAULT_PLANNER_STATE.settings,
          ...(parsed.settings || {}),
          incomeCategories:
            Array.isArray(parsed.settings?.incomeCategories) &&
            parsed.settings.incomeCategories.length > 0
              ? parsed.settings.incomeCategories
              : DEFAULT_PLANNER_STATE.settings.incomeCategories,
          enabledSections: {
            ...DEFAULT_PLANNER_STATE.settings.enabledSections,
            ...(parsed.settings?.enabledSections || {}),
          },
        },
      };
    } catch {
      return DEFAULT_PLANNER_STATE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors safely
    }
  }, [state]);

  const currencySymbol = getCurrencySymbol(
    state.settings.currency,
    state.settings.customCurrencySymbol
  );

  const formatMoney = useCallback(
    (amount: number) => {
      const formatted = new Intl.NumberFormat('tr-TR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(Number.isFinite(amount) ? amount : 0);
      return `${formatted} ${currencySymbol}`;
    },
    [currencySymbol]
  );

  const exportBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dijital-planlayici-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importBackup = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<PlannerState>;
      if (!parsed || typeof parsed !== 'object' || !parsed.settings) {
        return false;
      }
      setState({
        ...DEFAULT_PLANNER_STATE,
        ...parsed,
        recurringExpenses: Array.isArray(parsed.recurringExpenses)
          ? parsed.recurringExpenses
          : [],
        monthIncomeBudgets:
          parsed.monthIncomeBudgets || DEFAULT_PLANNER_STATE.monthIncomeBudgets,
        incomeTransactions: Array.isArray(parsed.incomeTransactions)
          ? parsed.incomeTransactions
          : [],
        recurringIncomes: Array.isArray(parsed.recurringIncomes)
          ? parsed.recurringIncomes
          : [],
        settings: {
          ...DEFAULT_PLANNER_STATE.settings,
          ...parsed.settings,
          incomeCategories:
            Array.isArray(parsed.settings.incomeCategories) &&
            parsed.settings.incomeCategories.length > 0
              ? parsed.settings.incomeCategories
              : DEFAULT_PLANNER_STATE.settings.incomeCategories,
          enabledSections: {
            ...DEFAULT_PLANNER_STATE.settings.enabledSections,
            ...(parsed.settings.enabledSections || {}),
          },
        },
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetToDefaults = useCallback(() => {
    setState(DEFAULT_PLANNER_STATE);
  }, []);

  return {
    state,
    setState,
    currencySymbol,
    formatMoney,
    exportBackup,
    importBackup,
    resetToDefaults,
  };
}
