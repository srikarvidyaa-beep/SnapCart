import { normalizeText } from './src/lib/utils/normalize.js';
import { validateAIExtraction } from './src/lib/validators/schemas.js';

console.log("--- Testing Normalization ---");
console.log("Input: '2 kg Aashirvaad pindi'");
console.log("Output:", normalizeText("2 kg Aashirvaad pindi")); 
// Expected: "2 kg aashirvaad flour"

console.log("\nInput: 'Amul paalu'");
console.log("Output:", normalizeText("Amul paalu")); 
// Expected: "amul milk"

console.log("\n--- Testing Zod Validation ---");
const goodData = [
  { item_text: "Tata Salt", quantity: 1, unit: "kg" }
];
console.log("Valid data passes:", validateAIExtraction(goodData).length === 1 ? "✅ YES" : "❌ NO");

const badData = [
  { item_text: "Milk", quantity: "two", unit: "litre" } // quantity is string, should be number
];
try {
  validateAIExtraction(badData);
} catch (e) {
  console.log("Invalid data caught correctly: ✅ YES");
}