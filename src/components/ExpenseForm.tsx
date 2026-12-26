import { FormEvent, RefObject, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { getTodayLocalDate } from '../data/sampleExpenses';
import {
  EXPENSE_CATEGORIES,
  Expense,
  ExpenseCategory,
} from '../types/expense';
import {
  validateDate,
  validateDescription,
  validatePositiveAmount,
} from '../utils/storage';

interface ExpenseFormProps {
  descriptionInputRef: RefObject<HTMLInputElement | null>;
  onAddExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
}

interface FieldErrors {
  description?: string;
  amount?: string;
  date?: string;
}

export function ExpenseForm({
  descriptionInputRef,
  onAddExpense,
}: ExpenseFormProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [date, setDate] = useState(getTodayLocalDate);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [addedBanner, setAddedBanner] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const descResult = validateDescription(description);
    const amountResult = validatePositiveAmount(amount, 'amount');
    const dateResult = validateDate(date);

    const nextErrors: FieldErrors = {};
    if (!descResult.valid) nextErrors.description = descResult.error;
    if (!amountResult.valid) nextErrors.amount = amountResult.error;
    if (!dateResult.valid) nextErrors.date = dateResult.error;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setAddedBanner(null);
      return;
    }

    onAddExpense({
      description: descResult.value!,
      amount: amountResult.value!,
      category,
      date: dateResult.value!,
    });

    setAddedBanner(`Added “${descResult.value!}”`);
    setDescription('');
    setAmount('');
    setErrors({});
    descriptionInputRef.current?.focus();

    window.setTimeout(() => {
      setAddedBanner((current) =>
        current === `Added “${descResult.value!}”` ? null : current
      );
    }, 3500);
  }

  return (
    <section
      id="add-expense"
      aria-labelledby="add-expense-heading"
      className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-5">
        <h2
          id="add-expense-heading"
          className="text-base font-semibold text-slate-900 dark:text-slate-100"
        >
          Add expense
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Log a purchase and summaries update immediately.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="expense-description"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Description
          </label>
          <input
            ref={descriptionInputRef}
            id="expense-description"
            name="description"
            type="text"
            maxLength={100}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) {
                setErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            placeholder="e.g., Lunch with team"
            aria-invalid={errors.description ? 'true' : 'false'}
            aria-describedby={
              errors.description ? 'expense-description-error' : undefined
            }
            className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus-visible:ring-offset-slate-900 ${
              errors.description
                ? 'border-rose-400 focus-visible:ring-rose-500'
                : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
            }`}
          />
          {errors.description && (
            <p
              id="expense-description-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300"
            >
              {errors.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="expense-amount"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Amount (USD)
            </label>
            <div className="relative mt-1.5">
              <span
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 font-mono text-sm text-slate-400 dark:text-slate-500"
                aria-hidden="true"
              >
                $
              </span>
              <input
                id="expense-amount"
                name="amount"
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) {
                    setErrors((prev) => ({ ...prev, amount: undefined }));
                  }
                }}
                placeholder="0.00"
                aria-invalid={errors.amount ? 'true' : 'false'}
                aria-describedby={
                  errors.amount ? 'expense-amount-error' : undefined
                }
                className={`h-10 w-full rounded-lg border bg-white pl-7 pr-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus-visible:ring-offset-slate-900 ${
                  errors.amount
                    ? 'border-rose-400 focus-visible:ring-rose-500'
                    : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                }`}
              />
            </div>
            {errors.amount && (
              <p
                id="expense-amount-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300"
              >
                {errors.amount}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="expense-date"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Date
            </label>
            <input
              id="expense-date"
              name="date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (errors.date) {
                  setErrors((prev) => ({ ...prev, date: undefined }));
                }
              }}
              aria-invalid={errors.date ? 'true' : 'false'}
              aria-describedby={errors.date ? 'expense-date-error' : undefined}
              className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:bg-slate-950 dark:text-slate-100 dark:focus-visible:ring-offset-slate-900 ${
                errors.date
                  ? 'border-rose-400 focus-visible:ring-rose-500'
                  : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
              }`}
            />
            {errors.date && (
              <p
                id="expense-date-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300"
              >
                {errors.date}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="expense-category"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Category
          </label>
          <select
            id="expense-category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-slate-600 dark:focus-visible:ring-offset-slate-900"
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 active:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Record expense</span>
        </button>

        {addedBanner && (
          <p
            role="status"
            className="flex items-center gap-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300"
          >
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{addedBanner}</span>
          </p>
        )}
      </form>
    </section>
  );
}
