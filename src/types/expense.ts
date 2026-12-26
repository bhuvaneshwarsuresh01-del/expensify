export type ExpenseCategory =
  | 'Food'
  | 'Travel'
  | 'Shopping'
  | 'Education'
  | 'Other';

export const EXPENSE_CATEGORIES: readonly ExpenseCategory[] = [
  'Food',
  'Travel',
  'Shopping',
  'Education',
  'Other',
] as const;

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  /** Local ISO date formatted as YYYY-MM-DD */
  date: string;
  /** Timestamp used for deterministic tie-breaking when sorting */
  createdAt: number;
}

export type SortOption =
  | 'date_desc'
  | 'date_asc'
  | 'amount_desc'
  | 'amount_asc'
  | 'desc_asc';

export type ScopeOption = 'all' | 'current_month';

export type BudgetStatus = 'on_track' | 'warning' | 'exceeded';

export interface CategoryMeta {
  color: string;
  darkColor: string;
  dotClass: string;
  textClass: string;
  softBgClass: string;
  barClass: string;
}

export const CATEGORY_META: Record<ExpenseCategory, CategoryMeta> = {
  Food: {
    color: '#4f46e5',
    darkColor: '#818cf8',
    dotClass: 'bg-indigo-600 dark:bg-indigo-400',
    textClass: 'text-indigo-700 dark:text-indigo-300',
    softBgClass: 'bg-indigo-50 dark:bg-indigo-950/60',
    barClass: 'bg-indigo-600 dark:bg-indigo-400',
  },
  Travel: {
    color: '#2563eb',
    darkColor: '#60a5fa',
    dotClass: 'bg-blue-600 dark:bg-blue-400',
    textClass: 'text-blue-700 dark:text-blue-300',
    softBgClass: 'bg-blue-50 dark:bg-blue-950/60',
    barClass: 'bg-blue-600 dark:bg-blue-400',
  },
  Shopping: {
    color: '#7c3aed',
    darkColor: '#a78bfa',
    dotClass: 'bg-violet-600 dark:bg-violet-400',
    textClass: 'text-violet-700 dark:text-violet-300',
    softBgClass: 'bg-violet-50 dark:bg-violet-950/60',
    barClass: 'bg-violet-600 dark:bg-violet-400',
  },
  Education: {
    color: '#0284c7',
    darkColor: '#38bdf8',
    dotClass: 'bg-sky-600 dark:bg-sky-400',
    textClass: 'text-sky-700 dark:text-sky-300',
    softBgClass: 'bg-sky-50 dark:bg-sky-950/60',
    barClass: 'bg-sky-600 dark:bg-sky-400',
  },
  Other: {
    color: '#64748b',
    darkColor: '#94a3b8',
    dotClass: 'bg-slate-500 dark:bg-slate-400',
    textClass: 'text-slate-700 dark:text-slate-300',
    softBgClass: 'bg-slate-100 dark:bg-slate-800',
    barClass: 'bg-slate-500 dark:bg-slate-400',
  },
};

export interface ValidationResult<T> {
  valid: boolean;
  value?: T;
  error?: string;
}
