import { Expense } from '../types/expense';

export const DEFAULT_MONTHLY_BUDGET = 1200;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function getTodayLocalDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
}

export function formatMonthLabel(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function buildRelativeDate(monthOffset: number, preferredDay: number): string {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const daysInMonth = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const maxDay = monthOffset === 0 ? Math.min(now.getDate(), daysInMonth) : daysInMonth;
  const clampedDay = Math.max(1, Math.min(preferredDay, maxDay));
  return `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(clampedDay)}`;
}

/**
 * Generates realistic starter sample expenses anchored relative to the user's current month
 * so monthly budget calculations immediately reflect an accurate on-track baseline (~64% used).
 */
export function createSampleExpenses(): Expense[] {
  const now = Date.now();
  const entries: Array<Omit<Expense, 'id' | 'createdAt'>> = [
    {
      description: 'Weekly grocery run at Fresh Market',
      amount: 124.8,
      category: 'Food',
      date: buildRelativeDate(0, 22),
    },
    {
      description: 'Monthly commuter rail pass',
      amount: 145.0,
      category: 'Travel',
      date: buildRelativeDate(0, 2),
    },
    {
      description: 'TypeScript & UI architecture textbook',
      amount: 68.5,
      category: 'Education',
      date: buildRelativeDate(0, 18),
    },
    {
      description: 'Ergonomic desk lamp & cable organizer',
      amount: 89.99,
      category: 'Shopping',
      date: buildRelativeDate(0, 15),
    },
    {
      description: 'Coffee beans & neighborhood brunch',
      amount: 54.25,
      category: 'Food',
      date: buildRelativeDate(0, 12),
    },
    {
      description: 'Online data analytics workshop',
      amount: 119.0,
      category: 'Education',
      date: buildRelativeDate(0, 9),
    },
    {
      description: 'Running shoes replacement',
      amount: 112.0,
      category: 'Shopping',
      date: buildRelativeDate(0, 6),
    },
    {
      description: 'Pharmacy & household essentials',
      amount: 46.4,
      category: 'Other',
      date: buildRelativeDate(0, 4),
    },
    {
      description: 'Weekend regional train tickets',
      amount: 94.0,
      category: 'Travel',
      date: buildRelativeDate(-1, 24),
    },
    {
      description: 'Dinner with study group',
      amount: 62.6,
      category: 'Food',
      date: buildRelativeDate(-1, 16),
    },
  ];

  return entries.map((entry, idx) => ({
    ...entry,
    id: `sample-${idx + 1}`,
    createdAt: now - idx * 60_000,
  }));
}
