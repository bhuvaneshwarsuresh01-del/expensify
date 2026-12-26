import { RotateCcw, Search, Trash2, X } from 'lucide-react';
import {
  CATEGORY_META,
  EXPENSE_CATEGORIES,
  Expense,
  ExpenseCategory,
  ScopeOption,
  SortOption,
} from '../types/expense';
import {
  formatCurrency,
  formatDisplayDate,
  isCurrentMonth,
} from '../utils/calculations';

interface TransactionListProps {
  totalExpenseCount: number;
  filteredExpenses: Expense[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: ExpenseCategory | 'All';
  onCategoryChange: (category: ExpenseCategory | 'All') => void;
  scope: ScopeOption;
  onScopeChange: (scope: ScopeOption) => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  onDeleteExpense: (id: string) => void;
  onClearFilters: () => void;
  onResetSampleClick: () => void;
  onAddExpenseClick: () => void;
}

const FILTER_CATEGORIES: Array<ExpenseCategory | 'All'> = [
  'All',
  ...EXPENSE_CATEGORIES,
];

export function TransactionList({
  totalExpenseCount,
  filteredExpenses,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  scope,
  onScopeChange,
  sort,
  onSortChange,
  onDeleteExpense,
  onClearFilters,
  onResetSampleClick,
  onAddExpenseClick,
}: TransactionListProps) {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    scope !== 'all';

  const filteredSubtotal = filteredExpenses.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  return (
    <section
      id="transactions"
      aria-labelledby="transactions-heading"
      className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="p-6 pb-5 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="transactions-heading"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Transactions
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 tabular-nums">
              {filteredExpenses.length}{' '}
              {filteredExpenses.length === 1 ? 'entry' : 'entries'} shown
              {hasActiveFilters && totalExpenseCount > 0 ? (
                <>
                  {' '}
                  of {totalExpenseCount}
                </>
              ) : null}
              {filteredExpenses.length > 0 && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono text-slate-700 dark:text-slate-200">
                    {formatCurrency(filteredSubtotal)}
                  </span>
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onResetSampleClick}
            className="inline-flex h-10 items-center justify-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset sample data</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by description or category..."
              aria-label="Search transactions"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus-visible:ring-offset-slate-900"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Date range filter"
            className="inline-flex h-10 self-start rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
          >
            <button
              type="button"
              onClick={() => onScopeChange('all')}
              className={`rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                scope === 'all'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              All dates
            </button>
            <button
              type="button"
              onClick={() => onScopeChange('current_month')}
              className={`rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                scope === 'current_month'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              This month
            </button>
          </div>

          <label className="sr-only" htmlFor="transaction-sort">
            Sort transactions
          </label>
          <select
            id="transaction-sort"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-slate-600 dark:focus-visible:ring-offset-slate-900"
          >
            <option value="date_desc">Newest first</option>
            <option value="date_asc">Oldest first</option>
            <option value="amount_desc">Highest amount</option>
            <option value="amount_asc">Lowest amount</option>
            <option value="desc_asc">Description A–Z</option>
          </select>
        </div>

        <div
          role="group"
          aria-label="Filter by category"
          className="mt-3 flex flex-wrap items-center gap-1.5"
        >
          {FILTER_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                aria-pressed={isActive}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {category !== 'All' && (
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isActive ? 'bg-white' : CATEGORY_META[category].dotClass
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span>{category}</span>
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="ml-auto text-xs font-medium text-indigo-700 hover:text-indigo-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded px-1 dark:text-indigo-300 dark:hover:text-indigo-200"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {totalExpenseCount === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            No expenses recorded yet
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Add your first purchase or restore the sample dataset to explore the dashboard.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onAddExpenseClick}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            >
              Add your first expense
            </button>
            <button
              type="button"
              onClick={onResetSampleClick}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
            >
              Restore sample data
            </button>
          </div>
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            No matching transactions
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try adjusting your search query, category filter, or date range.
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
                  <th scope="col" className="py-3 pl-6 pr-4">
                    Date
                  </th>
                  <th scope="col" className="py-3 px-4">
                    Description
                  </th>
                  <th scope="col" className="py-3 px-4">
                    Category
                  </th>
                  <th scope="col" className="py-3 px-4 text-right">
                    Amount
                  </th>
                  <th scope="col" className="py-3 pl-4 pr-6 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredExpenses.map((expense) => {
                  const meta = CATEGORY_META[expense.category];
                  const inCurrentMonth = isCurrentMonth(expense.date);
                  return (
                    <tr
                      key={expense.id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/60"
                    >
                      <td className="py-3.5 pl-6 pr-4 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                        {formatDisplayDate(expense.date)}
                        {!inCurrentMonth && (
                          <span className="ml-2 text-xs text-slate-400 dark:text-slate-500">
                            Prior month
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-sm font-medium text-slate-900 dark:text-slate-100">
                        {expense.description}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${meta.softBgClass} ${meta.textClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                            aria-hidden="true"
                          />
                          {expense.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-sm font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap tabular-nums">
                        {formatCurrency(expense.amount)}
                      </td>
                      <td className="py-3.5 pl-4 pr-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onDeleteExpense(expense.id)}
                          aria-label={`Delete ${expense.description}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-500 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul
            className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden"
            aria-label="Transaction list"
          >
            {filteredExpenses.map((expense) => {
              const meta = CATEGORY_META[expense.category];
              const inCurrentMonth = isCurrentMonth(expense.date);
              return (
                <li
                  key={expense.id}
                  className="flex items-start justify-between gap-3 px-4 py-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                      {expense.description}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${meta.textClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                          aria-hidden="true"
                        />
                        {expense.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatDisplayDate(expense.date)}
                      </span>
                      {!inCurrentMonth && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-400 dark:text-slate-500">Prior month</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {formatCurrency(expense.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(expense.id)}
                      aria-label={`Delete ${expense.description}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-500 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
