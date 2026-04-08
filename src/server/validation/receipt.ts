import { z } from "zod/v3";

/** Metadata JSON for GET /api/receipts and POST /api/receipts (camelCase, matches Go encoder). */
export const receiptMetadataSchema = z.object({
  id: z.string().uuid(),
  originalFilename: z.string().min(1).max(255),
  contentType: z.string().min(1).max(127),
  sizeBytes: z.number().int().min(1).max(10_485_760),
  createdAt: z.string().min(1),
  expenseId: z.string().uuid().optional(),
});

export type ReceiptMetadata = z.infer<typeof receiptMetadataSchema>;

export const receiptsListSchema = z.array(receiptMetadataSchema);
