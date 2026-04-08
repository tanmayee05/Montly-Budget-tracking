import {
  expenseRecordSchema,
  type Expense,
} from "@/src/server/validation/expense";

export type { Expense };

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

export async function loadExpenses(): Promise<Expense[]> {
  const res = await fetch("/api/expenses");
  if (!res.ok) {
    throw new Error(`Failed to load expenses (${res.status})`);
  }
  const data: unknown = await res.json();
  if (!Array.isArray(data)) return [];
  const out: Expense[] = [];
  for (const item of data) {
    const p = expenseRecordSchema.safeParse(item);
    if (p.success) out.push(p.data);
  }
  return out;
}

export async function appendExpense(expense: Expense): Promise<void> {
  const res = await fetch("/api/expenses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expense),
  });
  if (!res.ok) {
    const body = await readErrorBody(res);
    const msg =
      body.error ??
      (body.fieldErrors ? JSON.stringify(body.fieldErrors) : res.statusText);
    throw new Error(msg || `Save failed (${res.status})`);
  }
}

export async function updateExpense(updated: Expense): Promise<void> {
  const res = await fetch(`/api/expenses/${encodeURIComponent(updated.id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: updated.amount,
      date: updated.date,
      category: updated.category,
      description: updated.description,
    }),
  });
  if (!res.ok) {
    const body = await readErrorBody(res);
    const msg =
      body.error ??
      (body.fieldErrors ? JSON.stringify(body.fieldErrors) : res.statusText);
    throw new Error(msg || `Update failed (${res.status})`);
  }
}

export async function removeExpense(id: string): Promise<void> {
  const res = await fetch(`/api/expenses/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (res.status === 404) {
    throw new Error("Expense not found");
  }
  if (!res.ok) {
    throw new Error(`Delete failed (${res.status})`);
  }
}
