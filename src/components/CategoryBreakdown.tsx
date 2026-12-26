import { type CSSProperties, useState } from 'react';
import {
  CATEGORY_META,
  ExpenseCategory,
  ScopeOption,
} from '../types/expense';
import {
  CategoryBreakdownItem,
  formatCurrency,
} from '../utils/calculations';

interface CategoryBreakdownProps {
  allTimeBreakdown: CategoryBreakdownItem[];
  currentMonthBreakdown: CategoryBreakdownItem[];
  selectedCategory: ExpenseCategory | 'All';
  onSelectCategory: (category: ExpenseCategory | 'All') => void;
}

const RADIUS = 54;
const STROKE_WIDTH = 16;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function CategoryBreakdown({
  allTimeBreakdown,
  currentMonthBreakdown,
  selectedCategory,
  onSelectCategory,
}: CategoryBreakdownProps) {
  const [scope, setScope] = useState<ScopeOption>('current_month');
  const [hoveredCategory, setHoveredCategory] =
    useState<ExpenseCategory | null>(null);

  const items =
    scope === 'current_month' ? currentMonthBreakdown : allTimeBreakdown;
  const total = items.reduce((sum, item) => sum + item.amount, 0);

  const activeCategory =
    hoveredCategory ?? (selectedCategory !== 'All' ? selectedCategory : null);
  const activeItem = activeCategory
    ? items.find((item) => item.category === activeCategory) ?? null
    : null;

  let cumulativeOffset = 0;
  const segments = items
    .filter((item) => item.amount > 0)
    .map((item) => {
      const fraction = total > 0 ? item.amount / total : 0;
      const length = fraction * CIRCUMFERENCE;
      const seg = {
        ...item,
        color: CATEGORY_META[item.category].color,
        darkColor: CATEGORY_META[item.category].darkColor,
        dashArray: `${Math.max(0, length - 1.5)} ${CIRCUMFERENCE}`,
        dashOffset: -cumulativeOffset,
      };
      cumulativeOffset += length;
      return seg;
    });

  return (
    <section
      id="breakdown"
      aria-labelledby="breakdown-heading"
      className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="breakdown-heading"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            Category breakdown
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Select a category to filter the transaction list below.
          </p>
        </div>

        <div
          role="group"
          aria-label="Breakdown timeframe"
          className="inline-flex self-start rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
        >
          <button
            type="button"
            onClick={() => setScope('current_month')}
            className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
              scope === 'current_month'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            This month
          </button>
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
              scope === 'all'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            All time
          </button>
        </div>
      </div>

      {total === 0 ? (
        <div className="mt-8 rounded-xl bg-slate-50 px-6 py-12 text-center dark:bg-slate-950/50">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            No spending recorded for{' '}
            {scope === 'current_month' ? 'this month' : 'this period'} yet.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Add an expense to see how your budget is distributed across categories.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-[200px_1fr] md:items-center">
          <div className="relative mx-auto flex h-[168px] w-[168px] items-center justify-center">
            <svg
              viewBox="0 0 140 140"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`Spending breakdown totaling ${formatCurrency(total)}`}
            >
              <circle
                cx="70"
                cy="70"
                r={RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth={STROKE_WIDTH}
                className="text-slate-100 dark:text-slate-800"
              />
              {segments.map((seg) => {
                const isDimmed =
                  activeCategory !== null && activeCategory !== seg.category;
                return (
                  <circle
                    key={seg.category}
                    cx="70"
                    cy="70"
                    r={RADIUS}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={STROKE_WIDTH}
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    strokeLinecap="butt"
                    style={
                      {
                        '--category-color': seg.color,
                        '--category-dark-color': seg.darkColor,
                      } as CSSProperties
                    }
                    className={`category-chart-segment transition-opacity duration-200 cursor-pointer ${
                      isDimmed ? 'opacity-30' : 'opacity-100'
                    }`}
                    onMouseEnter={() => setHoveredCategory(seg.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    onClick={() =>
                      onSelectCategory(
                        selectedCategory === seg.category ? 'All' : seg.category
                      )
                    }
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[96px]">
                {activeItem ? activeItem.category : 'Total spent'}
              </span>
              <span className="mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatCurrency(activeItem ? activeItem.amount : total)}
              </span>
              {activeItem && (
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {activeItem.percentage.toFixed(1)}%
                </span>
              )}
            </div>
          </div>

          <ul className="space-y-2.5" aria-label="Spending by category">
            {items.map((item) => {
              const meta = CATEGORY_META[item.category];
              const isSelected = selectedCategory === item.category;
              return (
                <li key={item.category}>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectCategory(isSelected ? 'All' : item.category)
                    }
                    onMouseEnter={() => setHoveredCategory(item.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    aria-pressed={isSelected}
                    className={`group w-full rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                      isSelected
                        ? 'bg-indigo-50/70 ring-1 ring-inset ring-indigo-200 dark:bg-indigo-950/40 dark:ring-indigo-800'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.dotClass}`}
                          aria-hidden="true"
                        />
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {item.category}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap tabular-nums">
                          {item.count} {item.count === 1 ? 'item' : 'items'}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-baseline gap-2.5">
                        <span className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                          {formatCurrency(item.amount)}
                        </span>
                        <span className="w-11 text-right font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {item.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full origin-left transition-transform duration-300 ease-out ${meta.barClass}`}
                        style={{
                          transform: `scaleX(${item.percentage / 100})`,
                        }}
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
