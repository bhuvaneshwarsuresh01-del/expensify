import { useState, FormEvent, useRef, useEffect } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Pencil,
  X,
} from 'lucide-react';
import { BudgetMetrics, formatCurrency } from '../utils/calculations';
import { validatePositiveAmount } from '../utils/storage';

interface BudgetCardProps {
  monthLabel: string;
  metrics: BudgetMetrics;
  onUpdateBudget: (newBudget: number) => void;
}

const STATUS_CONFIG = {
  on_track: {
    label: 'On track',
    Icon: CheckCircle2,
    textClass: 'text-indigo-700 dark:text-indigo-300',
    barClass: 'bg-indigo-600 dark:bg-indigo-400',
    bannerClass: 'bg-indigo-50/70 text-indigo-900 border-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-100 dark:border-indigo-900',
    bannerIconClass: 'text-indigo-600 dark:text-indigo-300',
  },
  warning: {
    label: 'Approaching limit',
    Icon: AlertTriangle,
    textClass: 'text-amber-700 dark:text-amber-300',
    barClass: 'bg-amber-500 dark:bg-amber-400',
    bannerClass: 'bg-amber-50 text-amber-900 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-100 dark:border-amber-900',
    bannerIconClass: 'text-amber-600 dark:text-amber-300',
  },
  exceeded: {
    label: 'Budget exceeded',
    Icon: AlertCircle,
    textClass: 'text-rose-700 dark:text-rose-300',
    barClass: 'bg-rose-600 dark:bg-rose-400',
    bannerClass: 'bg-rose-50 text-rose-900 border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-100 dark:border-rose-900',
    bannerIconClass: 'text-rose-600 dark:text-rose-300',
  },
} as const;

export function BudgetCard({
  monthLabel,
  metrics,
  onUpdateBudget,
}: BudgetCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [budgetInput, setBudgetInput] = useState(String(metrics.budget));
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const statusMeta = STATUS_CONFIG[metrics.status];
  const StatusIcon = statusMeta.Icon;

  function openEditor() {
    setBudgetInput(metrics.budget.toFixed(2).replace(/\.00$/, ''));
    setError(null);
    setIsEditing(true);
  }

  function closeEditor() {
    setIsEditing(false);
    setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validatePositiveAmount(budgetInput, 'monthly budget');
    if (!result.valid || result.value === undefined) {
      setError(result.error ?? 'Enter a valid positive budget.');
      return;
    }
    onUpdateBudget(result.value);
    setIsEditing(false);
    setError(null);
  }

  const feedbackMessage =
    metrics.status === 'exceeded'
      ? `You have exceeded your ${monthLabel} budget by ${formatCurrency(metrics.overBy)}.`
      : metrics.status === 'warning'
        ? `You have used ${metrics.percentUsed}% of your ${monthLabel} budget. ${formatCurrency(metrics.remaining)} remains.`
        : `Spending is well within your limit with ${formatCurrency(metrics.remaining)} left for ${monthLabel}.`;

  return (
    <section
      id="budget"
      aria-labelledby="budget-heading"
      className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2
              id="budget-heading"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Monthly budget
            </h2>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400">{monthLabel}</span>
          </div>
          <div className={`mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium ${statusMeta.textClass}`}>
            <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMeta.label}</span>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={openEditor}
            className="inline-flex h-10 items-center justify-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Update budget</span>
          </button>
        )}
      </div>

      {isEditing && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-5 rounded-xl bg-slate-50 p-4 border border-slate-200/80 dark:bg-slate-950/50 dark:border-slate-700"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="flex-1">
              <label
                htmlFor="monthly-budget-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                New monthly budget limit (USD)
              </label>
              <div className="relative mt-1.5">
                <span
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 font-mono text-sm text-slate-400 dark:text-slate-500"
                  aria-hidden="true"
                >
                  $
                </span>
                <input
                  ref={inputRef}
                  id="monthly-budget-input"
                  name="monthlyBudget"
                  type="text"
                  inputMode="decimal"
                  value={budgetInput}
                  onChange={(e) => {
                    setBudgetInput(e.target.value);
                    if (error) setError(null);
                  }}
                  aria-invalid={error ? 'true' : 'false'}
                  aria-describedby={error ? 'budget-error' : undefined}
                  placeholder="1200"
                  className={`h-10 w-full rounded-lg border bg-white pl-7 pr-3 font-mono text-sm text-slate-900 tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:bg-slate-900 dark:text-slate-100 dark:focus-visible:ring-offset-slate-900 ${
                    error
                      ? 'border-rose-400 focus-visible:ring-rose-500'
                      : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                  }`}
                />
              </div>
              {error && (
                <p
                  id="budget-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300"
                >
                  {error}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 sm:mt-[22px]">
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 cursor-pointer"
              >
                Save limit
              </button>
              <button
                type="button"
                onClick={closeEditor}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100 dark:focus-visible:ring-offset-slate-900"
                aria-label="Cancel budget edit"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            Saved separately in this browser. Resetting sample expenses will keep your monthly limit.
          </p>
        </form>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Spent this month</p>
          <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
            {formatCurrency(metrics.spent)}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Monthly limit</p>
          <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
            {formatCurrency(metrics.budget)}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {metrics.status === 'exceeded' ? 'Over budget by' : 'Remaining'}
          </p>
          <p
            className={`mt-1 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
              metrics.status === 'exceeded'
                ? 'text-rose-700 dark:text-rose-300'
                : metrics.status === 'warning'
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {metrics.status === 'exceeded'
              ? formatCurrency(metrics.overBy)
              : formatCurrency(metrics.remaining)}
          </p>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>
            <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {metrics.percentUsed}%
            </span>{' '}
            of monthly limit used
          </span>
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            {metrics.monthEntryCount}{' '}
            {metrics.monthEntryCount === 1 ? 'transaction' : 'transactions'}
          </span>
        </div>

        <div
          className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={Math.min(metrics.percentUsed, 999)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Monthly budget used: ${metrics.percentUsed} percent`}
        >
          <div
            className={`h-full rounded-full transition-transform duration-300 ease-out origin-left ${statusMeta.barClass}`}
            style={{
              transform: `scaleX(${Math.min(1, metrics.barWidthPercent / 100)})`,
            }}
          />
          <span
            className="pointer-events-none absolute top-0 bottom-0 w-px bg-slate-400/70 dark:bg-slate-500"
            style={{ left: '80%' }}
            title="80% warning threshold"
            aria-hidden="true"
          />
        </div>
        <div className="relative mt-1.5 h-4 text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
          <span className="absolute left-0">0%</span>
          <span
            className="absolute -translate-x-1/2 whitespace-nowrap"
            style={{ left: '80%' }}
          >
            80% warning
          </span>
          <span className="absolute right-0">100%</span>
        </div>
      </div>

      <div
        role={metrics.status === 'on_track' ? 'status' : 'alert'}
        className={`mt-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${statusMeta.bannerClass}`}
      >
        <StatusIcon
          className={`mt-0.5 h-4 w-4 shrink-0 ${statusMeta.bannerIconClass}`}
          aria-hidden="true"
        />
        <p className="leading-snug">{feedbackMessage}</p>
      </div>
    </section>
  );
}
