import { CATEGORY_META } from '../types/expense';
import { ExpenseSummary, formatCurrency } from '../utils/calculations';

interface SummaryMetricsProps {
  summary: ExpenseSummary;
}

export function SummaryMetrics({ summary }: SummaryMetricsProps) {
  const topCat = summary.topCategory;
  const topCatMeta = topCat ? CATEGORY_META[topCat.category] : null;

  return (
    <section
      aria-label="Spending summary"
      className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <div className="p-6 border-b border-slate-200/80 sm:border-r lg:border-b-0">
          <p className="text-xs font-medium text-slate-500">Total spending</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {formatCurrency(summary.totalSpent)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {formatCurrency(summary.currentMonthSpent)} this month
          </p>
        </div>

        <div className="p-6 border-b border-slate-200/80 lg:border-b-0 lg:border-r">
          <p className="text-xs font-medium text-slate-500">Top category</p>
          {topCat && topCatMeta ? (
            <>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${topCatMeta.dotClass}`}
                  aria-hidden="true"
                />
                <p className="text-2xl font-semibold tracking-tight text-slate-900 truncate">
                  {topCat.category}
                </p>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                <span className="font-mono">{formatCurrency(topCat.amount)}</span>
                <span aria-hidden="true"> · </span>
                <span>{topCat.percentage.toFixed(1)}% of total</span>
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-400">
                None yet
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                Add an expense to see trends
              </p>
            </>
          )}
        </div>

        <div className="p-6 border-b border-slate-200/80 sm:border-b-0 sm:border-r">
          <p className="text-xs font-medium text-slate-500">Entries recorded</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {summary.entryCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {summary.currentMonthCount}{' '}
            {summary.currentMonthCount === 1 ? 'entry' : 'entries'} this month
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Average expense</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {formatCurrency(summary.averageExpense)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            Across all recorded entries
          </p>
        </div>
      </div>
    </section>
  );
}
