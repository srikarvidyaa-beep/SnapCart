import { matchProduct } from './src/lib/utils/matching.js';

async function testMatching() {
  console.log("--- Testing Matching Pipeline ---\n");

  const testCases = [
    "Amul paalu",                  // Should be Exact Alias (1.0)
    "Aashirvaad Superior MP Atta", // Should be Exact Name (0.95)
    "Britannia Good Day",          // Should be Fuzzy Trigram (~0.6 - 0.8)
    "Random Unknown Item XYZ"      // Should be None (0.0)
  ];

  for (const text of testCases) {
    console.log(`Input: "${text}"`);
    const result = await matchProduct(text);
    
    console.log(`  Matched Via: ${result.matchedVia}`);
    console.log(`  Confidence: ${result.confidence}`);
    if (result.product) {
      console.log(`  Product: ${result.product.name} (₹${result.product.price_inr})`);
    } else {
      console.log(`  Product: None`);
    }
    console.log('-----------------------------------');
  }
}

testMatching();