import { getCurrentMonthKey } from '../data/sampleExpenses';
import {
  BudgetStatus,
  EXPENSE_CATEGORIES,
  Expense,
  ExpenseCategory,
  ScopeOption,
  SortOption,
} from '../types/expense';

export interface CategoryBreakdownItem {
  category: ExpenseCategory;
  amount: number;
  count: number;
  percentage: number;
}

export interface ExpenseSummary {
  totalSpent: number;
  entryCount: number;
  averageExpense: number;
  topCategory: CategoryBreakdownItem | null;
  currentMonthSpent: number;
  currentMonthCount: number;
}

export interface BudgetMetrics {
  budget: number;
  spent: number;
  remaining: number;
  overBy: number;
  percentUsed: number;
  barWidthPercent: number;
  status: BudgetStatus;
  monthEntryCount: number;
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function isCurrentMonth(dateStr: string, monthKey = getCurrentMonthKey()): boolean {
  return dateStr.startsWith(`${monthKey}-`);
}

function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function computeCategoryBreakdown(
  expenses: Expense[]
): CategoryBreakdownItem[] {
  const totals = new Map<ExpenseCategory, { amount: number; count: number }>();
  for (const cat of EXPENSE_CATEGORIES) {
    totals.set(cat, { amount: 0, count: 0 });
  }

  let grandTotal = 0;
  for (const expense of expenses) {
    const existing = totals.get(expense.category);
    if (existing) {
      existing.amount = roundCents(existing.amount + expense.amount);
      existing.count += 1;
    }
    grandTotal = roundCents(grandTotal + expense.amount);
  }

  return EXPENSE_CATEGORIES.map((category) => {
    const bucket = totals.get(category)!;
    const percentage =
      grandTotal > 0 ? Math.round((bucket.amount / grandTotal) * 1000) / 10 : 0;
    return {
      category,
      amount: bucket.amount,
      count: bucket.count,
      percentage,
    };
  }).sort((a, b) => b.amount - a.amount);
}

export function computeExpenseSummary(
  expenses: Expense[],
  monthKey = getCurrentMonthKey()
): ExpenseSummary {
  const totalSpent = roundCents(
    expenses.reduce((sum, item) => sum + item.amount, 0)
  );
  const entryCount = expenses.length;
  const averageExpense = entryCount > 0 ? roundCents(totalSpent / entryCount) : 0;

  const breakdown = computeCategoryBreakdown(expenses);
  const topCategory =
    breakdown.length > 0 && breakdown[0].amount > 0 ? breakdown[0] : null;

  const currentMonthExpenses = expenses.filter((item) =>
    isCurrentMonth(item.date, monthKey)
  );
  const currentMonthSpent = roundCents(
    currentMonthExpenses.reduce((sum, item) => sum + item.amount, 0)
  );

  return {
    totalSpent,
    entryCount,
    averageExpense,
    topCategory,
    currentMonthSpent,
    currentMonthCount: currentMonthExpenses.length,
  };
}

export function computeBudgetMetrics(
  expenses: Expense[],
  monthlyBudget: number,
  monthKey = getCurrentMonthKey()
): BudgetMetrics {
  const monthExpenses = expenses.filter((item) =>
    isCurrentMonth(item.date, monthKey)
  );
  const spent = roundCents(
    monthExpenses.reduce((sum, item) => sum + item.amount, 0)
  );
  const rawDiff = roundCents(monthlyBudget - spent);
  const remaining = Math.max(0, rawDiff);
  const overBy = rawDiff < 0 ? Math.abs(rawDiff) : 0;
  const percentUsed =
    monthlyBudget > 0 ? Math.round((spent / monthlyBudget) * 100) : 0;
  const barWidthPercent = Math.min(100, Math.max(0, (spent / monthlyBudget) * 100));

  let status: BudgetStatus = 'on_track';
  if (spent > monthlyBudget) {
    status = 'exceeded';
  } else if (spent >= monthlyBudget * 0.8) {
    status = 'warning';
  }

  return {
    budget: monthlyBudget,
    spent,
    remaining,
    overBy,
    percentUsed,
    barWidthPercent,
    status,
    monthEntryCount: monthExpenses.length,
  };
}

export function filterAndSortExpenses(
  expenses: Expense[],
  options: {
    searchQuery: string;
    category: ExpenseCategory | 'All';
    scope: ScopeOption;
    sort: SortOption;
  },
  monthKey = getCurrentMonthKey()
): Expense[] {
  const query = options.searchQuery.trim().toLowerCase();

  const filtered = expenses.filter((item) => {
    if (options.scope === 'current_month' && !isCurrentMonth(item.date, monthKey)) {
      return false;
    }
    if (options.category !== 'All' && item.category !== options.category) {
      return false;
    }
    if (query) {
      const matchesDesc = item.description.toLowerCase().includes(query);
      const matchesCategory = item.category.toLowerCase().includes(query);
      if (!matchesDesc && !matchesCategory) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (options.sort) {
      case 'date_desc':
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return b.createdAt - a.createdAt;
      case 'date_asc':
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.createdAt - b.createdAt;
      case 'amount_desc':
        if (b.amount !== a.amount) return b.amount - a.amount;
        return b.createdAt - a.createdAt;
      case 'amount_asc':
        if (a.amount !== b.amount) return a.amount - b.amount;
        return b.createdAt - a.createdAt;
      case 'desc_asc':
        return a.description.localeCompare(b.description);
    }
  });
}
