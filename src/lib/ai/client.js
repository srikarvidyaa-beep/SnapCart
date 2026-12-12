import Groq from "groq-sdk";

const apiKey = process.env.GROQ_API_KEY;

// Safely check if the key exists and is a string to prevent "strings.slice" crash
export const isConfigured = typeof apiKey === 'string' && apiKey.startsWith('gsk_');

let client = null;
if (isConfigured) {
  client = new Groq({ apiKey: apiKey });
}

export const RECEIPT_SYSTEM_PROMPT = `
You are a precise grocery receipt and shopping list parser.
The user will provide an image (it could be a printed receipt, a handwritten list, or a chat message).
Extract all grocery items.
Return ONLY a valid JSON array of objects. No markdown, no explanations.
Each object MUST have exactly these keys:
- "item_text": string (the item name as written)
- "quantity": number (default 1 if not stated)
- "unit": string (default "unit" if not stated)
If no items are found, return [].
`;

export { client };