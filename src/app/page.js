'use client';

import { useState } from 'react';
import UploadForm from '@/components/UploadForm';
import BasketView from '@/components/BasketView';
import QuickAddGrid from '@/components/QuickAddGrid';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleScan = async (file, inputType) => {
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('inputType', inputType);
      const response = await fetch('/api/scan', { method: 'POST', body: formData });
      if (!response.ok) throw new Error('Failed to process scan');
      const data = await response.json();
      
      // Defensive fallback: handles both 'results' and 'result' just in case
      setResults(data.results || data.result); 
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    // FIX: Wrapped everything in a single parent <div>
    <div>
      {/* <div className="text-center mt-4 mb-4">
        <a href="/evaluation" className="text-sm text-blue-600 hover:underline">View Evaluation Dashboard →</a>
      </div> */}
      
      <main className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">SnapCart</h1>
            <p className="text-gray-600 mt-2">Scan your receipt, we'll match the items.</p>
          </div>

          <QuickAddGrid onAdd={(item) => console.log('Quick added:', item)} />

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <UploadForm onScan={handleScan} disabled={loading} />
          </div>

          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-3">Scanning and matching items...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>
          )}

          {results && !loading && <BasketView results={results} />}
        </div>
      </main>
    </div>
  );
}