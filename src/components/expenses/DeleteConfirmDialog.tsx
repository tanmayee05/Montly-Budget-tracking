"use client";

import { useEffect, useRef } from "react";
import { destructiveButtonClass, secondaryButtonClass } from "@/src/components/expenses/dashboard-ui";

type Props = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function DeleteConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete permanently",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}: Props) {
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

  return (
    <dialog
      ref={ref}
      className="w-full max-w-md rounded-3xl border-2 border-amber-200/90 bg-gradient-to-b from-white to-amber-50/40 p-6 text-zinc-900 shadow-2xl shadow-amber-900/10 backdrop:bg-black/50 dark:border-amber-800/50 dark:from-zinc-950 dark:to-amber-950/25 dark:text-zinc-50"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-message"
    >
      <h2
        id="delete-dialog-title"
        className="text-lg font-semibold tracking-tight text-amber-950 dark:text-amber-100"
      >
        {title}
      </h2>
      <p
        id="delete-dialog-message"
        className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400"
      >
        {message}
      </p>
      <p className="mt-2 text-xs font-medium text-red-800 dark:text-red-300">
        This action cannot be undone.
      </p>
      <div className="mt-8 flex flex-wrap justify-end gap-3">
        <button type="button" className={secondaryButtonClass} onClick={onCancel}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={destructiveButtonClass}
          onClick={() => {
            onConfirm();
            ref.current?.close();
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
