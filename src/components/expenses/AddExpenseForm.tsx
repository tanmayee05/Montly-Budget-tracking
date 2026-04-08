import { useRef, useState } from "react";
import { validateExpenseCreate } from "@/src/lib/expenseValidate";
import { appendExpense, type Expense } from "@/src/components/expenses/storage";
import { uploadReceipt } from "@/src/components/receipts/receipts-api";
import { usePresetCategories } from "@/src/components/expenses/usePresetCategories";
import {
  DashboardCard,
  SectionTitle,
  formControlClass,
  primaryButtonClass,
} from "@/src/components/expenses/dashboard-ui";

const CUSTOM_VALUE = "__custom__";

type Props = {
  onAdded?: () => void;
};

export function AddExpenseForm({ onAdded }: Props) {
  const { presets, error: presetsError, loading: presetsLoading } =
    usePresetCategories();
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [presetChoice, setPresetChoice] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>(
    {},
  );
  const [status, setStatus] = useState<"idle" | "saving" | "ok">("idle");
  const receiptInputRef = useRef<HTMLInputElement>(null);
  function resolveCategory(): string {
    const custom = customCategory.trim();
    if (custom) return custom;
    if (!presetChoice || presetChoice === CUSTOM_VALUE) return "";
    return presetChoice.trim();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setStatus("saving");

    const amountNum = Number(amount);
    const category = resolveCategory();
    const payload = {
      amount: amountNum,
      date: date.trim(),
      category,
      description: description.trim(),
    };

    const result = validateExpenseCreate(payload);
    if (!result.success) {
      setFieldErrors(result.fieldErrors);
      setStatus("idle");
      return;
    }

    const record: Expense = {
      ...result.data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    try {
      await appendExpense(record);
    } catch (err) {
      setStatus("idle");
      setFieldErrors({
        _root: [err instanceof Error ? err.message : "Could not save expense."],
      });
      return;
    }

    const receiptFile = receiptInputRef.current?.files?.[0];
    if (receiptFile) {
      try {
        await uploadReceipt(receiptFile, { expenseId: record.id });
      } catch (err) {
        setFieldErrors({
          _root: [
            `Expense saved, but receipt upload failed: ${
              err instanceof Error ? err.message : "unknown error"
            }`,
          ],
        });
      }
      receiptInputRef.current.value = "";
    }

    setStatus("ok");
    setAmount("");
    setDescription("");
    setCustomCategory("");
    setPresetChoice("");
    onAdded?.();
    setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <DashboardCard variant="tint-emerald" aria-labelledby="add-expense-heading">
      <SectionTitle id="add-expense-heading">➕ Add expense</SectionTitle>
      {presetsError ? (
        <p className="mt-3 text-sm text-amber-800 dark:text-amber-300" role="alert">
          {presetsError}
        </p>
      ) : null}
      {fieldErrors._root ? (
        <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
          {fieldErrors._root.join(" ")}
        </p>
      ) : null}
      <form className="mt-5 flex flex-col gap-5" onSubmit={handleSubmit}>
        <div
          role="group"
          aria-labelledby="add-expense-amount-date-label"
          className="flex flex-col gap-4 rounded-xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/60 to-white p-4 dark:border-emerald-800/50 dark:from-emerald-950/25 dark:to-zinc-900/40"
        >
          <p
            id="add-expense-amount-date-label"
            className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Amount & date
          </p>
          <div className="flex flex-col gap-1.5">
          <label htmlFor="expense-amount" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Amount (INR)
          </label>
          <input
            id="expense-amount"
            name="amount"
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={formControlClass}
            aria-invalid={Boolean(fieldErrors.amount)}
            aria-describedby={
              fieldErrors.amount
                ? "expense-amount-error expense-amount-hint"
                : "expense-amount-hint"
            }
          />
          <p id="expense-amount-hint" className="text-xs text-zinc-500 dark:text-zinc-500">
            Enter the amount in Indian Rupees (INR). Stored values are not converted from
            other currencies.
          </p>
          {fieldErrors.amount ? (
            <p id="expense-amount-error" className="text-sm text-red-600 dark:text-red-400" role="alert">
              {fieldErrors.amount.join(" ")}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="expense-date" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Date
          </label>
          <input
            id="expense-date"
            name="date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={formControlClass}
            aria-invalid={Boolean(fieldErrors.date)}
            aria-describedby={
              fieldErrors.date ? "expense-date-error" : undefined
            }
          />
          {fieldErrors.date ? (
            <p id="expense-date-error" className="text-sm text-red-600 dark:text-red-400" role="alert">
              {fieldErrors.date.join(" ")}
            </p>
          ) : null}
        </div>
        </div>

        <div
          role="group"
          aria-labelledby="add-expense-category-label"
          className="flex flex-col gap-4 rounded-xl border border-violet-200/70 bg-gradient-to-br from-violet-50/50 to-white p-4 dark:border-violet-800/45 dark:from-violet-950/20 dark:to-zinc-900/40"
        >
          <p
            id="add-expense-category-label"
            className="text-xs font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300"
          >
            Category
          </p>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="expense-preset" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Preset category
          </label>
          <select
            id="expense-preset"
            name="preset"
            value={presetChoice}
            onChange={(e) => setPresetChoice(e.target.value)}
            disabled={presetsLoading}
            className={formControlClass}
          >
            <option value="">Select a preset…</option>
            {presets.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
            <option value={CUSTOM_VALUE}>Custom…</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="expense-custom-category"
            className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Custom category (optional if preset selected)
          </label>
          <input
            id="expense-custom-category"
            name="customCategory"
            type="text"
            value={customCategory}
            onChange={(e) => setCustomCategory(e.target.value)}
            placeholder="e.g. Coffee subscription"
            className={formControlClass}
            aria-invalid={Boolean(fieldErrors.category)}
            aria-describedby={
              fieldErrors.category ? "expense-category-error" : undefined
            }
          />
          {fieldErrors.category ? (
            <p
              id="expense-category-error"
              className="text-sm text-red-600 dark:text-red-400"
              role="alert"
            >
              {fieldErrors.category.join(" ")}
            </p>
          ) : null}
        </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="expense-description"
            className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Description
          </label>
          <textarea
            id="expense-description"
            name="description"
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${formControlClass} min-h-[5.5rem]`}
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={
              fieldErrors.description ? "expense-description-error" : undefined
            }
          />
          {fieldErrors.description ? (
            <p
              id="expense-description-error"
              className="text-sm text-red-600 dark:text-red-400"
              role="alert"
            >
              {fieldErrors.description.join(" ")}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="expense-receipt-file"
            className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Receipt (optional)
          </label>
          <input
            id="expense-receipt-file"
            ref={receiptInputRef}
            name="receipt"
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,application/pdf,image/*"
            className={formControlClass}
            disabled={status === "saving"}
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-500">
            PDF or image, up to 10 MB. You can skip this and attach a receipt later from the
            expense list.
          </p>
        </div>

        <button
          type="submit"
          disabled={status === "saving"}
          className={primaryButtonClass}
        >
          {status === "saving" ? "Saving…" : "Save expense"}
        </button>

        {status === "ok" ? (
          <p
            className="rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-4 py-3 text-sm font-semibold text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100"
            role="status"
          >
            ✅ Expense saved.
          </p>
        ) : null}
      </form>
    </DashboardCard>
  );
}
