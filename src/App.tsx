import { useEffect, useMemo, useRef, useState } from 'react';
import { Undo2, X } from 'lucide-react';
import { BudgetCard } from './components/BudgetCard';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { ConfirmModal } from './components/ConfirmModal';
import { ExpenseForm } from './components/ExpenseForm';
import { Header } from './components/Header';
import { SummaryMetrics } from './components/SummaryMetrics';
import { TransactionList } from './components/TransactionList';
import {
  createSampleExpenses,
  formatMonthLabel,
  getCurrentMonthKey,
} from './data/sampleExpenses';
import {
  Expense,
  ExpenseCategory,
  ScopeOption,
  SortOption,
} from './types/expense';
import {
  computeBudgetMetrics,
  computeCategoryBreakdown,
  computeExpenseSummary,
  filterAndSortExpenses,
  isCurrentMonth,
} from './utils/calculations';
import {
  loadExpenses,
  loadMonthlyBudget,
  loadThemePreference,
  saveExpenses,
  saveMonthlyBudget,
  saveThemePreference,
  ThemePreference,
} from './utils/storage';

interface DeletedState {
  expense: Expense;
  index: number;
}

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>(loadExpenses);
  const [monthlyBudget, setMonthlyBudget] = useState<number>(loadMonthlyBudget);
  const [theme, setTheme] = useState<ThemePreference>(loadThemePreference);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    ExpenseCategory | 'All'
  >('All');
  const [scope, setScope] = useState<ScopeOption>('all');
  const [sort, setSort] = useState<SortOption>('date_desc');

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [deletedState, setDeletedState] = useState<DeletedState | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const descriptionInputRef = useRef<HTMLInputElement>(null);

  const monthKey = getCurrentMonthKey();
  const monthLabel = formatMonthLabel();

  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  useEffect(() => {
    saveMonthlyBudget(monthlyBudget);
  }, [monthlyBudget]);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = theme;
    saveThemePreference(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const summary = useMemo(
    () => computeExpenseSummary(expenses, monthKey),
    [expenses, monthKey]
  );

  const budgetMetrics = useMemo(
    () => computeBudgetMetrics(expenses, monthlyBudget, monthKey),
    [expenses, monthlyBudget, monthKey]
  );

  const allTimeBreakdown = useMemo(
    () => computeCategoryBreakdown(expenses),
    [expenses]
  );

  const currentMonthBreakdown = useMemo(
    () =>
      computeCategoryBreakdown(
        expenses.filter((item) => isCurrentMonth(item.date, monthKey))
      ),
    [expenses, monthKey]
  );

  const filteredExpenses = useMemo(
    () =>
      filterAndSortExpenses(
        expenses,
        {
          searchQuery,
          category: selectedCategory,
          scope,
          sort,
        },
        monthKey
      ),
    [expenses, searchQuery, selectedCategory, scope, sort, monthKey]
  );

  function handleAddExpense(newEntry: Omit<Expense, 'id' | 'createdAt'>) {
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `exp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const expense: Expense = {
      ...newEntry,
      id,
      createdAt: Date.now(),
    };

    setExpenses((prev) => [expense, ...prev]);
  }

  function handleDeleteExpense(id: string) {
    const index = expenses.findIndex((item) => item.id === id);
    if (index === -1) return;

    const removed = expenses[index];
    setExpenses((prev) => prev.filter((item) => item.id !== id));

    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    setDeletedState({ expense: removed, index });
    undoTimerRef.current = window.setTimeout(() => {
      setDeletedState(null);
      undoTimerRef.current = null;
    }, 5500);
  }

  function handleUndoDelete() {
    if (!deletedState) return;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }

    const { expense, index } = deletedState;
    setExpenses((prev) => {
      if (prev.some((item) => item.id === expense.id)) return prev;
      const next = [...prev];
      next.splice(Math.min(index, next.length), 0, expense);
      return next;
    });
    setDeletedState(null);
  }

  function handleUpdateBudget(nextBudget: number) {
    setMonthlyBudget(nextBudget);
  }

  function handleToggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  function handleConfirmReset() {
    setExpenses(createSampleExpenses());
    setSearchQuery('');
    setSelectedCategory('All');
    setScope('all');
    setSort('date_desc');
    setDeletedState(null);
    setIsResetModalOpen(false);
  }

  function handleClearFilters() {
    setSearchQuery('');
    setSelectedCategory('All');
    setScope('all');
  }

  function handleFocusAddExpense() {
    const formSection = document.getElementById('add-expense');
    formSection?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      descriptionInputRef.current?.focus();
    }, 220);
  }

  function handleCategorySelectFromChart(category: ExpenseCategory | 'All') {
    setSelectedCategory(category);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onAddExpenseClick={handleFocusAddExpense}
      />

      <main
        id="overview"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8 sm:px-6 lg:px-8"
      >
        <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
              Personal spending overview
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              All expenses and your monthly budget stay private in this browser.
            </p>
          </div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{monthLabel}</p>
        </div>

        <div className="space-y-6">
          <SummaryMetrics summary={summary} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7 space-y-6">
              <BudgetCard
                monthLabel={monthLabel}
                metrics={budgetMetrics}
                onUpdateBudget={handleUpdateBudget}
              />

              <CategoryBreakdown
                allTimeBreakdown={allTimeBreakdown}
                currentMonthBreakdown={currentMonthBreakdown}
                selectedCategory={selectedCategory}
                onSelectCategory={handleCategorySelectFromChart}
              />
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <ExpenseForm
                descriptionInputRef={descriptionInputRef}
                onAddExpense={handleAddExpense}
              />
            </div>
          </div>

          <TransactionList
            totalExpenseCount={expenses.length}
            filteredExpenses={filteredExpenses}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            scope={scope}
            onScopeChange={setScope}
            sort={sort}
            onSortChange={setSort}
            onDeleteExpense={handleDeleteExpense}
            onClearFilters={handleClearFilters}
            onResetSampleClick={() => setIsResetModalOpen(true)}
            onAddExpenseClick={handleFocusAddExpense}
          />
        </div>
      </main>

      <footer className="border-t border-slate-200/80 bg-white mt-12 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-medium text-slate-700 dark:text-slate-200">Expensify</p>
          <p>
            Stored locally in your browser. No account or external servers required.
          </p>
        </div>
      </footer>

      <ConfirmModal
        isOpen={isResetModalOpen}
        title="Reset sample expenses?"
        description="This replaces your current expense entries with the starter sample dataset. Your independently saved monthly budget limit will stay unchanged."
        confirmLabel="Reset expenses"
        onConfirm={handleConfirmReset}
        onCancel={() => setIsResetModalOpen(false)}
      />

      {deletedState && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white shadow-lg"
        >
          <span className="truncate">
            Deleted “{deletedState.expense.description}”
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleUndoDelete}
              className="inline-flex h-8 items-center gap-1 rounded-md bg-indigo-500 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-400 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() => setDeletedState(null)}
              aria-label="Dismiss notification"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
