import { useEffect, useRef, useState, type RefObject } from "react";
import { validateExpenseUpdate } from "@/src/lib/expenseValidate";
import { updateExpense, type Expense } from "@/src/components/expenses/storage";
import { uploadReceipt } from "@/src/components/receipts/receipts-api";
import { usePresetCategories } from "@/src/components/expenses/usePresetCategories";
import {
  formControlClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/src/components/expenses/dashboard-ui";

const CUSTOM_VALUE = "__custom__";

type Props = {
  expense: Expense | null;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
};

function initialPresetState(
  expense: Expense,
  presets: string[],
): { presetChoice: string; customCategory: string } {
  const isPreset = presets.includes(expense.category);
  if (isPreset) {
    return { presetChoice: expense.category, customCategory: "" };
  }
  return { presetChoice: CUSTOM_VALUE, customCategory: expense.category };
}

type FormProps = {
  expense: Expense;
  presets: string[];
  presetsLoading: boolean;
  presetsError: string | null;
  onSaved: () => void;
  onClose: () => void;
  dialogRef: RefObject<HTMLDialogElement | null>;
};

function EditExpenseFormBody({
  expense,
  presets,
  presetsLoading,
  presetsError,
  onSaved,
  onClose,
  dialogRef,
}: FormProps) {
  const init = initialPresetState(expense, presets);
  const [amount, setAmount] = useState(() => String(expense.amount));
  const [date, setDate] = useState(() => expense.date);
  const [presetChoice, setPresetChoice] = useState(() => init.presetChoice);
  const [customCategory, setCustomCategory] = useState(() => init.customCategory);
  const [description, setDescription] = useState(() => expense.description);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);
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
    setSaving(true);
    const payload = {
      id: expense.id,
      amount: Number(amount),
      date: date.trim(),
      category: resolveCategory(),
      description: description.trim(),
    };
    const result = validateExpenseUpdate(payload);
    if (!result.success) {
      setFieldErrors(result.fieldErrors);
      setSaving(false);
      return;
    }
    const updated: Expense = {
      ...result.data,
      createdAt: expense.createdAt,
    };
    try {
      await updateExpense(updated);
    } catch (err) {
      setSaving(false);
      setFieldErrors({
        _root: [err instanceof Error ? err.message : "Could not save changes."],
      });
      return;
    }

    const receiptFile = receiptInputRef.current?.files?.[0];
    if (receiptFile && !expense.receiptId) {
      try {
        await uploadReceipt(receiptFile, { expenseId: expense.id });
      } catch (err) {
        setSaving(false);
        setFieldErrors({
          _root: [
            `Changes saved, but receipt upload failed: ${
              err instanceof Error ? err.message : "unknown error"
            }`,
          ],
        });
        return;
      }
      receiptInputRef.current.value = "";
    }

    setSaving(false);
    dialogRef.current?.close();
    onSaved();
    onClose();
  }

  return (
    <>
      <h2
        id="edit-dialog-title"
        className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
      >
        ✏️ Edit expense
      </h2>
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
      <form
        className="mt-5 flex max-h-[70vh] flex-col gap-4 overflow-y-auto"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-amount" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Amount (INR)
          </label>
          <input
            id="edit-amount"
            type="number"
            step="0.01"
            min="0"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={formControlClass}
            aria-invalid={Boolean(fieldErrors.amount)}
            aria-describedby={
              fieldErrors.amount
                ? "edit-amount-error edit-amount-hint"
                : "edit-amount-hint"
            }
          />
          <p id="edit-amount-hint" className="text-xs text-zinc-500 dark:text-zinc-500">
            Indian Rupees (INR).
          </p>
          {fieldErrors.amount ? (
            <p id="edit-amount-error" className="text-sm text-red-600 dark:text-red-400" role="alert">
              {fieldErrors.amount.join(" ")}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-date" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Date
          </label>
          <input
            id="edit-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={formControlClass}
            aria-invalid={Boolean(fieldErrors.date)}
            aria-describedby={fieldErrors.date ? "edit-date-error" : undefined}
          />
          {fieldErrors.date ? (
            <p id="edit-date-error" className="text-sm text-red-600 dark:text-red-400" role="alert">
              {fieldErrors.date.join(" ")}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-preset" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Preset category
          </label>
          <select
            id="edit-preset"
            value={presetChoice}
            onChange={(e) => setPresetChoice(e.target.value)}
            disabled={presetsLoading}
            className={formControlClass}
          >
            <option value="">Select…</option>
            {presets.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
            <option value={CUSTOM_VALUE}>Custom…</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-custom" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Custom category
          </label>
          <input
            id="edit-custom"
            type="text"
            value={customCategory}
            onChange={(e) => setCustomCategory(e.target.value)}
            className={formControlClass}
            aria-invalid={Boolean(fieldErrors.category)}
            aria-describedby={
              fieldErrors.category ? "edit-category-error" : undefined
            }
          />
          {fieldErrors.category ? (
            <p id="edit-category-error" className="text-sm text-red-600 dark:text-red-400" role="alert">
              {fieldErrors.category.join(" ")}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="edit-description"
            className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Description
          </label>
          <textarea
            id="edit-description"
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${formControlClass} min-h-[5.5rem]`}
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={
              fieldErrors.description ? "edit-description-error" : undefined
            }
          />
          {fieldErrors.description ? (
            <p
              id="edit-description-error"
              className="text-sm text-red-600 dark:text-red-400"
              role="alert"
            >
              {fieldErrors.description.join(" ")}
            </p>
          ) : null}
        </div>
        {!expense.receiptId ? (
          <div className="flex flex-col gap-1.5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <label
              htmlFor="edit-receipt-file"
              className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Attach receipt (optional)
            </label>
            <input
              id="edit-receipt-file"
              ref={receiptInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,application/pdf,image/*"
              className={formControlClass}
              disabled={saving}
            />
            <p className="text-xs text-zinc-500 dark:text-zinc-500">
              PDF or image, up to 10 MB. Saved when you click Save changes.
            </p>
          </div>
        ) : null}
        <div className="mt-2 flex flex-wrap justify-end gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
          <button type="button" className={secondaryButtonClass} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={primaryButtonClass}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </>
  );
}

export function EditExpenseDialog({
  expense,
  open,
  onClose,
  onSaved,
}: Props) {
  const { presets, error: presetsError, loading: presetsLoading } =
    usePresetCategories();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open) {
      el.showModal();
    } else {
      el.close();
    }
  }, [open]);

  if (!expense) return null;

  const formKey = `${expense.id}:${presets.join("|")}`;

  return (
    <dialog
      ref={ref}
      className="w-full max-w-lg rounded-3xl border-2 border-emerald-200/90 bg-gradient-to-b from-white to-emerald-50/30 p-6 text-zinc-900 shadow-2xl shadow-emerald-900/10 backdrop:bg-black/50 dark:border-emerald-800/60 dark:from-zinc-950 dark:to-emerald-950/20 dark:text-zinc-50 dark:shadow-emerald-950/30"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby="edit-dialog-title"
    >
      <EditExpenseFormBody
        key={formKey}
        expense={expense}
        presets={presets}
        presetsLoading={presetsLoading}
        presetsError={presetsError}
        onSaved={onSaved}
        onClose={onClose}
        dialogRef={ref}
      />
    </dialog>
  );
}
