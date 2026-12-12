'use client';
import { useEffect, useState } from 'react';

export default function EvaluationPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/evaluation').then(r => r.json()).then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Running evaluation...</div>;
  if (!data) return <div className="min-h-screen flex items-center justify-center text-red-600">Failed to load metrics</div>;

  const { metrics, system, failures } = data;

  const Card = ({ label, value, sub, color = 'text-gray-900' }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Evaluation Dashboard</h1>
          <p className="text-gray-600 mt-2">Live accuracy metrics from the matching pipeline</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card label="Precision" value={`${metrics.precision}%`} color="text-green-600" sub="Of matched, how many correct" />
          <Card label="Recall" value={`${metrics.recall}%`} color="text-blue-600" sub="Of expected, how many found" />
          <Card label="F1 Score" value={`${metrics.f1}%`} color="text-purple-600" sub="Harmonic mean" />
          <Card label="Test Cases" value={metrics.tp + metrics.fp + metrics.fn + metrics.tn} sub="Ground truth samples" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card label="Total Scans" value={system.totalScans} sub="Cached + fresh" />
          <Card label="Avg Latency" value={`${system.avgLatencyMs}ms`} sub="Per scan" />
          <Card label="API Cost" value={`$${system.totalCostUsd}`} sub="Total Gemini spend" />
          <Card label="Learned Corrections" value={system.correctionsLearned} color="text-purple-600" sub={`${system.totalAliases} aliases in DB`} />
        </div>

        {failures.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Worst Performing Items</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-gray-500">
                  <th className="pb-2">Input Text</th>
                  <th className="pb-2">Predicted</th>
                  <th className="pb-2">Expected</th>
                </tr>
              </thead>
              <tbody>
                {failures.map((f, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    <td className="py-2 font-mono text-gray-700">"{f.input}"</td>
                    <td className="py-2 text-red-600">{f.predicted || 'none'}</td>
                    <td className="py-2 text-green-700">{f.expected || 'none'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="text-center">
          <a href="/" className="text-blue-600 hover:underline">← Back to Scanner</a>
        </div>
      </div>
    </main>
  );
}