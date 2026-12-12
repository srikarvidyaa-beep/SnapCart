import { matchProduct } from '../src/lib/utils/matching.js';

console.log('🚀 Starting Evaluation...\n');

const testCases = [
  { input: 'Amul paalu', expected: 'Amul Taaza Toned Milk' },
  { input: 'Tata namak', expected: 'Tata Salt Iodised' },
  { input: 'Aashirvaad Superior MP Atta', expected: 'Aashirvaad Superior MP Atta' },
  { input: 'Maggi noodles', expected: 'Maggi 2-Minute Noodles Masala' },
  { input: 'Britannia Good Day', expected: 'Britannia Good Day Butter Cookies' }, // Fuzzy match
  { input: 'Random Unknown Item XYZ', expected: null } // Should not match
];

let correctMatches = 0;

for (const test of testCases) {
  const result = await matchProduct(test.input);
  
  // A match is "correct" if confidence is high enough and name matches (or null matches null)
  const isCorrect = test.expected === null 
    ? result.confidence < 0.5 
    : result.product && result.product.name === test.expected;

  if (isCorrect) correctMatches++;

  const status = isCorrect ? '✅' : '❌';
  console.log(`${status} Input: "${test.input}"`);
  console.log(`   -> Matched: ${result.product?.name || 'None'} (Confidence: ${result.confidence.toFixed(2)})`);
}

const accuracy = (correctMatches / testCases.length) * 100;
console.log(`\n📊 Final Match Accuracy: ${accuracy.toFixed(1)}% (${correctMatches}/${testCases.length})`);