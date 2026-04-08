import {
  receiptMetadataSchema,
  receiptsListSchema,
  type ReceiptMetadata,
} from "@/src/server/validation/receipt";

export type { ReceiptMetadata };

async function readErrorBody(res: Response): Promise<{
  fieldErrors?: Record<string, string[]>;
  error?: string;
}> {
  const text = await res.text();
  if (!text.trim()) return {};
  try {
    return JSON.parse(text) as {
      fieldErrors?: Record<string, string[]>;
      error?: string;
    };
  } catch {
    return {};
  }
}

export async function loadReceipts(): Promise<ReceiptMetadata[]> {
  const res = await fetch("/api/receipts");
  if (!res.ok) {
    throw new Error(`Failed to load receipts (${res.status})`);
  }
  const data: unknown = await res.json();
  const parsed = receiptsListSchema.safeParse(data);
  if (!parsed.success) return [];
  return parsed.data;
}

export async function uploadReceipt(
  file: File,
  opts?: { expenseId?: string },
): Promise<ReceiptMetadata> {
  const fd = new FormData();
  fd.set("file", file, file.name);
  if (opts?.expenseId) {
    fd.set("expenseId", opts.expenseId);
  }
  const res = await fetch("/api/receipts", {
    method: "POST",
    body: fd,
  });
  if (!res.ok) {
    const body = await readErrorBody(res);
    const fe = body.fieldErrors;
    const fileErr = fe?.file?.[0];
    if (fileErr) throw new Error(fileErr);
    const expErr = fe?.expenseId?.[0];
    if (expErr) throw new Error(expErr);
    if (body.error) throw new Error(body.error);
    if (res.status === 413) throw new Error("File is too large (max 10 MB)");
    if (res.status === 409) {
      throw new Error(body.error ?? "This expense already has a receipt attached.");
    }
    throw new Error(`Upload failed (${res.status})`);
  }
  const data: unknown = await res.json();
  const p = receiptMetadataSchema.safeParse(data);
  if (!p.success) {
    throw new Error("Invalid response from server");
  }
  return p.data;
}

export function downloadReceipt(meta: ReceiptMetadata): void {
  downloadReceiptById(meta.id, meta.originalFilename || "receipt");
}

export function downloadReceiptById(id: string, filenameHint = "receipt"): void {
  const a = document.createElement("a");
  a.href = `/api/receipts/${encodeURIComponent(id)}/file`;
  a.download = filenameHint;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function deleteReceipt(id: string): Promise<void> {
  const res = await fetch(`/api/receipts/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (res.status === 404) {
    throw new Error("Receipt not found");
  }
  if (!res.ok) {
    throw new Error(`Delete failed (${res.status})`);
  }
}
