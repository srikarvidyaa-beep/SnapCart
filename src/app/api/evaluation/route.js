import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { matchProduct } from '@/lib/utils/matching';

// Ground truth data for testing
const groundTruth = [
  // --- The "Easy" ones (The app should get these right) ---
  { input: 'Amul paalu', expected: 'Amul Taaza Toned Milk' },
  { input: 'Tata namak', expected: 'Tata Salt Iodised' },
  { input: 'Maggi noodles', expected: 'Maggi 2-Minute Noodles Masala' },
  { input: 'Aashirvaad Superior MP Atta', expected: 'Aashirvaad Superior MP Atta' },
  { input: 'Britannia Good Day', expected: 'Britannia Good Day Butter Cookies' },
  { input: 'Colgate Strong Teeth', expected: 'Colgate Strong Teeth Toothpaste' },
  
  // --- The "Trap" ones (To prove the dashboard is real) ---
  // We don't sell "Lays". If the fuzzy matcher gets confused and matches it to "Tata Salt" 
  // because of the word "Salted", it's a False Positive! This drops Precision.
  { input: 'Lays Classic Salted', expected: null }, 
  
  // We have "Farm Fresh Eggs", but we never taught the app the Hindi word "Anda".
  // It will fail to match this. This is a False Negative. This drops Recall.
  { input: 'Anda', expected: 'Farm Fresh Eggs' }, 

  // --- The "Gibberish" ones (Should be correctly rejected) ---
  { input: 'haldi powder', expected: null },
  { input: 'random gibberish xyz', expected: null },
];

export async function GET() {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  const failures = [];

  // 1. Run matching engine against ground truth
  for (const t of groundTruth) {
    const r = await matchProduct(t.input);
    const predicted = r.confidence >= 0.8 ? r.product?.name : null;
    const expected = t.expected;

    if (predicted && expected && predicted === expected) tp++;
    else if (predicted && (!expected || predicted !== expected)) { fp++; failures.push({ input: t.input, predicted, expected }); }
    else if (!predicted && expected) { fn++; failures.push({ input: t.input, predicted: null, expected }); }
    else tn++;
  }

  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);

  // 2. Fetch live system stats
  const [scanStats, corrStats, aliasStats] = await Promise.all([
    query(`SELECT COUNT(*)::int AS total, COALESCE(AVG(execution_time_ms),0)::int AS avg_ms, COALESCE(SUM(estimated_cost_usd),0) AS cost FROM scans`),
    query(`SELECT COUNT(*)::int AS total FROM corrections`),
    query(`SELECT COUNT(DISTINCT alias_text)::int AS total FROM product_aliases`),
  ]);

  return NextResponse.json({
    metrics: { precision: (precision * 100).toFixed(1), recall: (recall * 100).toFixed(1), f1: (f1 * 100).toFixed(1), tp, fp, fn, tn },
    system: {
      totalScans: scanStats.rows[0].total,
      avgLatencyMs: scanStats.rows[0].avg_ms,
      totalCostUsd: Number(scanStats.rows[0].cost).toFixed(4),
      correctionsLearned: corrStats.rows[0].total,
      totalAliases: aliasStats.rows[0].total,
    },
    failures,
  });
}