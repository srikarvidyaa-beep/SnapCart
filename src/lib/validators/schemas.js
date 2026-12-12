import { z } from 'zod';

// Schema for a single extracted item from a receipt
export const ReceiptItemSchema = z.object({
  item_text: z.string().min(1, "Item text is required"),
  quantity: z.number().min(0.1, "Quantity must be greater than 0"),
  unit: z.string().min(1, "Unit is required"),
});

// Schema for the entire AI response (must be an array of items)
export const ReceiptExtractionSchema = z.array(ReceiptItemSchema);

/**
 * Validates and parses AI JSON output
 * @param {any} data - Raw JSON from AI
 * @returns {Array} Validated array of items
 * @throws {Error} If validation fails
 */
export function validateAIExtraction(data) {
  try {
    return ReceiptExtractionSchema.parse(data);
  } catch (error) {
    console.error('Zod Validation Failed:', error.errors);
    throw new Error(`Invalid AI output format: ${error.errors[0]?.message || 'Unknown error'}`);
  }
}