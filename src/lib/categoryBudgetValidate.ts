import {
  categoryBudgetStoreSchema,
  type CategoryBudgetStoreInput,
} from "@/src/server/validation/category-budgets";
import { zodIssuesToFieldErrors } from "@/src/server/validation/expense";

export type ValidateCategoryBudgetsSuccess = {
  success: true;
  data: CategoryBudgetStoreInput;
};

export type ValidateCategoryBudgetsFailure = {
  success: false;
  fieldErrors: Record<string, string[]>;
};

export type ValidateCategoryBudgetsResult =
  | ValidateCategoryBudgetsSuccess
  | ValidateCategoryBudgetsFailure;

export function validateCategoryBudgetsSave(
  input: unknown,
): ValidateCategoryBudgetsResult {
  const parsed = categoryBudgetStoreSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: zodIssuesToFieldErrors(parsed.error.issues),
    };
  }
  return { success: true, data: parsed.data };
}
