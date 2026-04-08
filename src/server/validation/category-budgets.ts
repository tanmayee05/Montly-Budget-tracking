import { z } from "zod/v3";

const allocationRowSchema = z.object({
  category: z
    .string({ required_error: "Category is required" })
    .trim()
    .min(1, "Category cannot be empty"),
  amount: z
    .number({
      required_error: "Amount is required",
      invalid_type_error: "Amount is required",
    })
    .finite("Amount must be a finite number")
    .min(0, "Amount cannot be negative"),
});

export const categoryBudgetStoreSchema = z
  .object({
    allocations: z.array(allocationRowSchema),
  })
  .strict()
  .superRefine((data, ctx) => {
    const seen = new Set<string>();
    for (let i = 0; i < data.allocations.length; i++) {
      const name = data.allocations[i].category;
      if (seen.has(name)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Duplicate category in list",
          path: ["allocations", i, "category"],
        });
      }
      seen.add(name);
    }
  });

export type CategoryBudgetStoreInput = z.infer<typeof categoryBudgetStoreSchema>;
