import {
  DEFAULT_MONTHLY_BUDGET,
  createSampleExpenses,
} from '../data/sampleExpenses';
import {
  EXPENSE_CATEGORIES,
  Expense,
  ExpenseCategory,
  ValidationResult,
} from '../types/expense';

export const EXPENSES_STORAGE_KEY = 'expensify_expenses_v1';
export const BUDGET_STORAGE_KEY = 'expensify_monthly_budget_v1';
export const THEME_STORAGE_KEY = 'expensify_theme_v1';

export type ThemePreference = 'light' | 'dark';

const MAX_MONETARY_VALUE = 1_000_000;
const DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/;

function isValidCategory(value: unknown): value is ExpenseCategory {
  return (
    typeof value === 'string' &&
    EXPENSE_CATEGORIES.includes(value as ExpenseCategory)
  );
}

function isValidDateString(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

function isValidExpense(item: unknown): item is Expense {
  if (!item || typeof item !== 'object') {
    return false;
  }
  const record = item as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    record.id.trim().length > 0 &&
    typeof record.description === 'string' &&
    record.description.trim().length > 0 &&
    typeof record.amount === 'number' &&
    Number.isFinite(record.amount) &&
    record.amount > 0 &&
    record.amount <= MAX_MONETARY_VALUE &&
    isValidCategory(record.category) &&
    isValidDateString(record.date) &&
    typeof record.createdAt === 'number' &&
    Number.isFinite(record.createdAt)
  );
}

export function loadExpenses(): Expense[] {
  try {
    const raw = window.localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (raw === null) {
      return createSampleExpenses();
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return createSampleExpenses();
    }
    return parsed.filter(isValidExpense);
  } catch {
    return createSampleExpenses();
  }
}

export function saveExpenses(expenses: Expense[]): void {
  try {
    window.localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    // Gracefully ignore storage quota or privacy-mode errors.
  }
}

export function loadMonthlyBudget(): number {
  try {
    const raw = window.localStorage.getItem(BUDGET_STORAGE_KEY);
    if (raw === null) {
      return DEFAULT_MONTHLY_BUDGET;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'number' &&
      Number.isFinite(parsed) &&
      parsed > 0 &&
      parsed <= MAX_MONETARY_VALUE
    ) {
      return Math.round(parsed * 100) / 100;
    }
    return DEFAULT_MONTHLY_BUDGET;
  } catch {
    return DEFAULT_MONTHLY_BUDGET;
  }
}

export function saveMonthlyBudget(budget: number): void {
  try {
    window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budget));
  } catch {
    // Gracefully ignore storage quota or privacy-mode errors.
  }
}

export function loadThemePreference(): ThemePreference {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemePreference(theme: ThemePreference): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Keep the in-memory theme if browser storage is unavailable.
  }
}

export function validateDescription(raw: string): ValidationResult<string> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a short description.' };
  }
  if (trimmed.length > 80) {
    return { valid: false, error: 'Keep the description under 80 characters.' };
  }
  return { valid: true, value: trimmed };
}

export function validatePositiveAmount(
  raw: string,
  fieldLabel = 'amount'
): ValidationResult<number> {
  const cleaned = raw.trim().replace(/[$,\s]/g, '');
  if (!cleaned) {
    return { valid: false, error: `Please enter a ${fieldLabel}.` };
  }
  if (cleaned.startsWith('-')) {
    return { valid: false, error: `The ${fieldLabel} must be greater than zero.` };
  }
  if (!DECIMAL_PATTERN.test(cleaned)) {
    return {
      valid: false,
      error: `Enter a valid ${fieldLabel} using numbers and up to 2 decimal places.`,
    };
  }
  const numeric = Number(cleaned);
  if (!Number.isFinite(numeric)) {
    return { valid: false, error: `Enter a finite numeric ${fieldLabel}.` };
  }
  if (numeric <= 0) {
    return { valid: false, error: `The ${fieldLabel} must be greater than zero.` };
  }
  if (numeric > MAX_MONETARY_VALUE) {
    return {
      valid: false,
      error: `Maximum supported ${fieldLabel} is $1,000,000.00.`,
    };
  }
  return { valid: true, value: Math.round(numeric * 100) / 100 };
}

export function validateDate(raw: string): ValidationResult<string> {
  if (!isValidDateString(raw)) {
    return { valid: false, error: 'Please select a valid date.' };
  }
  return { valid: true, value: raw };
}
