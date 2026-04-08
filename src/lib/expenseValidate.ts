import {
  expenseCreateSchema,
  expenseUpdateSchema,
  zodIssuesToFieldErrors,
  type ExpenseCreateInput,
  type ExpenseUpdateInput,
} from "@/src/server/validation/expense";

export type ValidateSuccess<T> = { success: true; data: T };
export type ValidateFailure = {
  success: false;
  fieldErrors: Record<string, string[]>;
};

export type ValidateCreateResult =
  | ValidateSuccess<ExpenseCreateInput>
  | ValidateFailure;

export type ValidateUpdateResult =
  | ValidateSuccess<ExpenseUpdateInput>
  | ValidateFailure;

export function validateExpenseCreate(input: unknown): ValidateCreateResult {
  const parsed = expenseCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: zodIssuesToFieldErrors(parsed.error.issues),
    };
  }
  return { success: true, data: parsed.data };
}

export function validateExpenseUpdate(input: unknown): ValidateUpdateResult {
  const parsed = expenseUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: zodIssuesToFieldErrors(parsed.error.issues),
    };
  }
  return { success: true, data: parsed.data };
}
