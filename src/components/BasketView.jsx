
'use client';

import { useState } from 'react';

export default function BasketView({ results = [] }) {
  const [items, setItems] = useState(
    () => Array.isArray(results) ? results : []
  );
  const [learningId, setLearningId] = useState(null);

  const handleCorrection = async (item, suggestedProduct) => {
    setLearningId(item.item_text);

    try {
      const response = await fetch('/api/correct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalText: item.item_text,
          originalProductId: item.match?.product?.id,
          correctedProductId: suggestedProduct.id,
        }),
      });

      if (response.ok) {
        setItems(currentItems =>
          currentItems.map(i => {
            if (i.item_text === item.item_text) {
              return {
                ...i,
                match: {
                  ...i.match,
                  product: suggestedProduct,
                  confidence: 1.0,
                  matchedVia: 'user_correction',
                },
              };
            }
            return i;
          })
        );
      }
    } catch (error) {
      console.error('Correction failed:', error);
    } finally {
      setLearningId(null);
    }
  };

  const renderBadge = (confidence = 0, matchedVia) => {
    if (matchedVia === 'user_correction') {
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">Learned ✓</span>;
    }

    if (confidence >= 0.8) {
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">Matched</span>;
    }

    if (confidence >= 0.5) {
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">Please Check</span>;
    }

    return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">Not Matched</span>;
  };

  const renderItem = (item, index) => {
    const match = item.match || {};
    const product = match.product;
    const confidence = match.confidence ?? 0;
    const suggestions = Array.isArray(match.suggestions)
      ? match.suggestions
      : [];

    return (
      <div key={`${item.item_text}-${index}`} className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
        <div className="flex justify-between items-start mb-2">
          <div>
            <p className="text-xs text-gray-500">
              Scanned: "{item.item_text}"
            </p>
            <p className="text-lg font-semibold text-gray-900">
              {product ? product.name : 'Unknown Item'}
            </p>
            <p className="text-sm text-gray-600">
              Qty: {item.quantity ?? 0} {item.unit ?? ''} | Price: ₹
              {product ? product.price_inr : '0.00'}
            </p>
          </div>
          {renderBadge(confidence, match.matchedVia)}
        </div>

        {confidence >= 0.5 && confidence < 0.8 && suggestions.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-xs font-medium text-gray-500 mb-2">
              Did you mean?
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((sugg, idx) => (
                <button
                  key={idx}
                  disabled={learningId === item.item_text}
                  onClick={() => handleCorrection(item, sugg)}
                  className="text-xs bg-gray-100 hover:bg-blue-100 text-gray-700 hover:text-blue-700 px-3 py-1.5 rounded-full transition disabled:opacity-50"
                >
                  {sugg.name} (₹{sugg.price_inr})
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const safeItems = Array.isArray(items) ? items : [];

  const autoMatched = safeItems.filter(
    r => (r.match?.confidence ?? 0) >= 0.8
  );

  const needsReview = safeItems.filter(r => {
    const confidence = r.match?.confidence ?? 0;
    return confidence >= 0.5 && confidence < 0.8;
  });

  const notMatched = safeItems.filter(
    r => (r.match?.confidence ?? 0) < 0.5
  );

  const total = safeItems.reduce(
    (sum, item) => {
      const price = Number(item.match?.product?.price_inr) || 0;
      const quantity = Number(item.quantity) || 0;
      return sum + price * quantity;
    },
    0
  );

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900">Your Basket</h2>

      {safeItems.length === 0 ? (
        <div className="text-center border border-gray-200 rounded-lg p-8 bg-white">
          <p className="text-gray-600">Your basket is empty.</p>
          <p className="text-sm text-gray-400 mt-1">
            Scan a grocery receipt to get started.
          </p>
        </div>
      ) : (
        <>
          {autoMatched.length > 0 && (
            <div className="space-y-3">
              {autoMatched.map(renderItem)}
            </div>
          )}

          {needsReview.length > 0 && (
            <div className="space-y-3">
              {needsReview.map(renderItem)}
            </div>
          )}

          {notMatched.length > 0 && (
            <div className="space-y-3">
              {notMatched.map(renderItem)}
            </div>
          )}
        </>
      )}

      <div className="bg-gray-900 text-white rounded-lg p-4 flex justify-between items-center sticky bottom-4 shadow-lg">
        <span className="font-semibold">Estimated Total</span>
        <span className="text-2xl font-bold">
          ₹{total.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
