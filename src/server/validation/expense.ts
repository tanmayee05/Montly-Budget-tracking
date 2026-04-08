import { z } from "zod/v3";

function isValidDateString(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

const amountSchema = z
  .number({ required_error: "Amount is required", invalid_type_error: "Amount is required" })
  .finite("Amount must be a finite number")
  .positive("Amount must be greater than zero");

const dateSchema = z
  .string({ required_error: "Date is required" })
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format")
  .refine(isValidDateString, "Invalid calendar date");

const categorySchema = z
  .string({ required_error: "Category is required" })
  .trim()
  .min(1, "Category cannot be empty")
  .max(100, "Category is too long");

const descriptionSchema = z
  .string({ required_error: "Description is required" })
  .trim()
  .min(1, "Description cannot be empty")
  .max(500, "Description is too long (max 500 characters)");

export const expenseCreateSchema = z.object({
  amount: amountSchema,
  date: dateSchema,
  category: categorySchema,
  description: descriptionSchema,
});

export const expenseUpdateSchema = z.object({
  id: z.string().trim().min(1, "Id is required").uuid("Invalid expense id"),
  amount: amountSchema,
  date: dateSchema,
  category: categorySchema,
  description: descriptionSchema,
});

export const expenseRecordSchema = z.object({
  id: z.string().uuid(),
  amount: amountSchema,
  date: dateSchema,
  category: categorySchema,
  description: descriptionSchema,
  createdAt: z.string().optional(),
  receiptId: z.string().uuid().optional(),
});

/** POST /api/expenses — same fields as create, plus optional id / createdAt (server fills if omitted). */
export const expenseCreateApiSchema = expenseCreateSchema.extend({
  id: z.string().uuid().optional(),
  createdAt: z.string().optional(),
});

export type ExpenseCreateInput = z.infer<typeof expenseCreateSchema>;
export type ExpenseUpdateInput = z.infer<typeof expenseUpdateSchema>;
export type Expense = z.infer<typeof expenseRecordSchema>;

export function zodIssuesToFieldErrors(
  issues: z.ZodIssue[],
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of issues) {
    const path = issue.path.length ? issue.path.join(".") : "_root";
    if (!out[path]) out[path] = [];
    out[path].push(issue.message);
  }
  return out;
}
