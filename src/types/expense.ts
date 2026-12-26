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
  dotClass: string;
  textClass: string;
  softBgClass: string;
  barClass: string;
}

export const CATEGORY_META: Record<ExpenseCategory, CategoryMeta> = {
  Food: {
    color: '#4f46e5',
    dotClass: 'bg-indigo-600',
    textClass: 'text-indigo-700',
    softBgClass: 'bg-indigo-50',
    barClass: 'bg-indigo-600',
  },
  Travel: {
    color: '#2563eb',
    dotClass: 'bg-blue-600',
    textClass: 'text-blue-700',
    softBgClass: 'bg-blue-50',
    barClass: 'bg-blue-600',
  },
  Shopping: {
    color: '#7c3aed',
    dotClass: 'bg-violet-600',
    textClass: 'text-violet-700',
    softBgClass: 'bg-violet-50',
    barClass: 'bg-violet-600',
  },
  Education: {
    color: '#0284c7',
    dotClass: 'bg-sky-600',
    textClass: 'text-sky-700',
    softBgClass: 'bg-sky-50',
    barClass: 'bg-sky-600',
  },
  Other: {
    color: '#64748b',
    dotClass: 'bg-slate-500',
    textClass: 'text-slate-700',
    softBgClass: 'bg-slate-100',
    barClass: 'bg-slate-500',
  },
};

export interface ValidationResult<T> {
  valid: boolean;
  value?: T;
  error?: string;
}
