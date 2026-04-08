"use client";

import { useRef } from "react";
import type { Expense } from "@/src/components/expenses/storage";
import { formatInr } from "@/src/components/expenses/format-inr";
import { downloadReceiptById } from "@/src/components/receipts/receipts-api";
import {
  CategoryBadge,
  secondaryButtonClass,
} from "@/src/components/expenses/dashboard-ui";

const rowActionClass = `${secondaryButtonClass} min-h-10 px-3 py-2 text-xs sm:text-sm`;

const deleteOutlineClass =
  "inline-flex min-h-10 items-center justify-center rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700 transition-colors duration-200 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-safe:active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 dark:border-red-900 dark:bg-zinc-900 dark:text-red-400 dark:hover:bg-red-950/40 dark:focus-visible:ring-offset-zinc-950 sm:text-sm";

const rowHoverClass =
  "motion-safe:transition-colors motion-safe:duration-200 motion-reduce:transition-none hover:bg-gradient-to-r hover:from-transparent hover:to-emerald-50/50 focus-within:bg-gradient-to-r focus-within:from-transparent focus-within:to-emerald-50/60 dark:hover:to-emerald-950/25 dark:focus-within:to-emerald-950/30";

type Props = {
  expense: Expense;
  variant: "compact" | "full";
  onEdit?: () => void;
  onDelete?: () => void;
  /** Full list only: called with chosen file when user attaches a receipt to this expense. */
  onAttachReceipt?: (file: File) => void;
};

export function ExpenseListItem({
  expense: e,
  variant,
  onEdit,
  onDelete,
  onAttachReceipt,
}: Props) {
  const attachInputRef = useRef<HTMLInputElement>(null);
  if (variant === "compact") {
    return (
      <li
        className={`border-b border-zinc-100 py-3 last:border-0 dark:border-zinc-800 ${rowHoverClass} rounded-lg px-1 -mx-1`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
            {formatInr(e.amount)}{" "}
            <span className="font-normal text-xs text-zinc-500 dark:text-zinc-400">
              · {e.date}
            </span>
          </p>
          <CategoryBadge size="sm" fromCategory={e.category} />
        </div>
        <p className="mt-1 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
          {e.description}
        </p>
      </li>
    );
  }

  return (
    <li
      className={`outline-none ${rowHoverClass} focus-within:ring-2 focus-within:ring-emerald-500/40 focus-within:ring-offset-2 focus-within:ring-offset-white dark:focus-within:ring-offset-zinc-950`}
    >
      <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
            {formatInr(e.amount)}{" "}
            <span className="font-normal text-sm text-zinc-500 dark:text-zinc-400">
              · {e.date}
            </span>
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            <CategoryBadge size="sm" fromCategory={e.category} />
            <span className="min-w-0">{e.description}</span>
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {e.receiptId ? (
            <button
              type="button"
              className={rowActionClass}
              onClick={() => downloadReceiptById(e.receiptId, "receipt")}
            >
              Download receipt
            </button>
          ) : onAttachReceipt ? (
            <>
              <input
                ref={attachInputRef}
                type="file"
                className="sr-only"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,application/pdf,image/*"
                aria-label="Choose receipt file"
                onChange={(ev) => {
                  const f = ev.target.files?.[0];
                  if (f) {
                    onAttachReceipt(f);
                    ev.target.value = "";
                  }
                }}
              />
              <button
                type="button"
                className={rowActionClass}
                onClick={() => attachInputRef.current?.click()}
              >
                Attach receipt
              </button>
            </>
          ) : null}
          <button
            type="button"
            className={rowActionClass}
            onClick={() => onEdit?.()}
          >
            Edit
          </button>
          <button
            type="button"
            className={deleteOutlineClass}
            onClick={() => onDelete?.()}
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}
