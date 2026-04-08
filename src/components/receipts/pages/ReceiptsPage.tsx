"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { DeleteConfirmDialog } from "@/src/components/expenses/DeleteConfirmDialog";
import {
  DashboardCard,
  DASHBOARD_CARD_DASHED_CLASS,
  SECTION_HELPER_CLASS,
  SectionTitle,
  formControlClass,
} from "@/src/components/expenses/dashboard-ui";
import {
  deleteReceipt,
  downloadReceipt,
  loadReceipts,
  uploadReceipt,
  type ReceiptMetadata,
} from "@/src/components/receipts/receipts-api";

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function formatWhen(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function ReceiptsPage() {
  const [items, setItems] = useState<ReceiptMetadata[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<ReceiptMetadata | null>(null);

  const refresh = useCallback(async () => {
    setLoadError(null);
    try {
      setItems(await loadReceipts());
    } catch (e) {
      setItems([]);
      setLoadError(e instanceof Error ? e.message : "Could not load receipts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function onSubmitUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setUploadError(null);
    setUploadMessage(null);
    const form = e.currentTarget;
    const input = form.elements.namedItem("receipt-file") as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      setUploadError("Choose a file first.");
      return;
    }
    setUploadBusy(true);
    try {
      await uploadReceipt(file);
      setUploadMessage("Uploaded successfully.");
      input.value = "";
      await refresh();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadBusy(false);
    }
  }

  async function onDeleteConfirm() {
    if (!deleting) return;
    try {
      await deleteReceipt(deleting.id);
      setDeleting(null);
      await refresh();
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Delete failed.");
      setDeleting(null);
    }
  }

  return (
    <main className="flex flex-col gap-8 sm:gap-10" aria-label="Receipts">
      <header className="border-b border-emerald-200/60 pb-8 dark:border-emerald-900/40">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          📎 Receipts
        </p>
        <h1 className="mt-2 bg-gradient-to-r from-emerald-700 via-teal-600 to-violet-600 bg-clip-text text-3xl font-bold tracking-tight text-transparent dark:from-emerald-400 dark:via-teal-400 dark:to-violet-400">
          Receipt library
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Upload PDF or image receipts (one file at a time, up to 10 MB). Download originals or remove
          mistakes after confirming.
        </p>
      </header>

      <DashboardCard variant="tint-violet" aria-labelledby="receipt-upload-heading">
        <SectionTitle id="receipt-upload-heading">Upload</SectionTitle>
        <p className={`mt-2 ${SECTION_HELPER_CLASS}`}>
          PDF, JPEG, PNG, WebP, or GIF. Larger files or other types are rejected with a clear message.
        </p>
        <form className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end" onSubmit={onSubmitUpload}>
          <div className="min-w-0 flex-1">
            <label htmlFor="receipt-file" className="sr-only">
              Receipt file
            </label>
            <input
              id="receipt-file"
              name="receipt-file"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,application/pdf,image/*"
              className={formControlClass}
              disabled={uploadBusy}
            />
          </div>
          <button
            type="submit"
            disabled={uploadBusy}
            className="min-h-11 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-md shadow-emerald-900/15 transition-colors hover:bg-emerald-700 disabled:pointer-events-none disabled:opacity-60 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400"
          >
            {uploadBusy ? "Uploading…" : "Upload receipt"}
          </button>
        </form>
        {uploadMessage ? (
          <p className="mt-3 text-sm font-medium text-emerald-700 dark:text-emerald-400" role="status">
            {uploadMessage}
          </p>
        ) : null}
        {uploadError ? (
          <p className="mt-3 text-sm font-medium text-red-700 dark:text-red-400" role="alert">
            {uploadError}
          </p>
        ) : null}
      </DashboardCard>

      {loadError ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {loadError}
        </p>
      ) : null}

      {loading ? (
        <p className={`text-sm ${SECTION_HELPER_CLASS}`}>Loading receipts…</p>
      ) : items.length === 0 ? (
        <section
          className={`${DASHBOARD_CARD_DASHED_CLASS} px-6 py-10 text-center`}
          aria-labelledby="receipts-empty-heading"
        >
          <SectionTitle id="receipts-empty-heading">No receipts yet</SectionTitle>
          <p className={`mx-auto mt-3 max-w-md text-sm leading-relaxed ${SECTION_HELPER_CLASS}`}>
            Use the form above to upload a file from your device. It will appear here with newest uploads
            first.
          </p>
        </section>
      ) : (
        <DashboardCard aria-labelledby="receipts-list-heading" padded={false}>
          <div className="border-b border-zinc-200/90 px-6 py-5 dark:border-zinc-800">
            <SectionTitle id="receipts-list-heading">Your receipts</SectionTitle>
            <p className={`mt-2 ${SECTION_HELPER_CLASS}`}>
              {items.length} stored · newest first
            </p>
          </div>
          <ul
            className="divide-y divide-zinc-200/90 dark:divide-zinc-800"
            aria-label="Receipt list"
          >
            {items.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-zinc-900 dark:text-zinc-50">
                    {r.originalFilename}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {formatWhen(r.createdAt)} · {r.contentType} · {formatBytes(r.sizeBytes)}
                    {r.expenseId ? (
                      <>
                        {" · "}
                        <Link
                          to="/expenses"
                          className="font-medium text-emerald-700 underline decoration-emerald-700/30 underline-offset-2 hover:text-emerald-800 dark:text-emerald-400 dark:decoration-emerald-400/30 dark:hover:text-emerald-300"
                        >
                          Linked to expense
                        </Link>
                      </>
                    ) : null}
                  </p>
                </div>
                <div className="flex flex-shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                    onClick={() => downloadReceipt(r)}
                  >
                    Download
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:bg-zinc-900 dark:text-red-400 dark:hover:bg-red-950/40"
                    onClick={() => setDeleting(r)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </DashboardCard>
      )}

      <DeleteConfirmDialog
        open={deleting !== null}
        title="Delete receipt?"
        message={
          deleting
            ? `Remove “${deleting.originalFilename.length > 80 ? `${deleting.originalFilename.slice(0, 80)}…` : deleting.originalFilename}” from your library? This cannot be undone.`
            : ""
        }
        onCancel={() => setDeleting(null)}
        onConfirm={onDeleteConfirm}
      />
    </main>
  );
}
