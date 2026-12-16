'use client';

import { useState } from 'react';
import Link from 'next/link';

const productPhotos = {
  bread:
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=240&q=75',
  dairy:
    'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=240&q=75',
  eggs:
    'https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?auto=format&fit=crop&w=240&q=75',
  produce:
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=240&q=75',
};

function getProductPhoto(name = '') {
  const productName = name.toLowerCase();
  if (/bread|bun|toast|loaf|bakery/.test(productName)) return productPhotos.bread;
  if (/milk|curd|yogurt|paneer|cheese|butter/.test(productName)) return productPhotos.dairy;
  if (/egg/.test(productName)) return productPhotos.eggs;
  return productPhotos.produce;
}

export default function BasketView({
  results = [],
  quickAddedItems = [],
  onQuickQuantityChange,
  onQuickRemove,
  uploadHref = '/#upload',
}) {
  const [items, setItems] = useState(() => (Array.isArray(results) ? results : []));
  const [learningId, setLearningId] = useState(null);
  const [correctionError, setCorrectionError] = useState(null);
  const safeItems = [
    ...(Array.isArray(items) ? items : []),
    ...(Array.isArray(quickAddedItems) ? quickAddedItems : []),
  ];
  const basketCount = safeItems.reduce(
    (count, item) => count + (Number(item.quantity) || 0),
    0,
  );

  const handleCorrection = async (item, suggestedProduct) => {
    setLearningId(item.item_text);
    setCorrectionError(null);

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
        setItems((currentItems) =>
          currentItems.map((currentItem) => {
            if (currentItem.item_text !== item.item_text) return currentItem;
            return {
              ...currentItem,
              match: {
                ...currentItem.match,
                product: suggestedProduct,
                confidence: 1.0,
                matchedVia: 'user_correction',
              },
            };
          }),
        );
      } else {
        const data = await response.json();
        setCorrectionError(data.error || 'Could not save this correction. Please try again.');
      }
    } catch (error) {
      console.error('Correction failed:', error);
      setCorrectionError('Could not save this correction. Please try again.');
    } finally {
      setLearningId(null);
    }
  };

  const renderBadge = (confidence = 0, matchedVia) => {
    if (matchedVia === 'quick_add') {
      return <span className="match-badge is-quick-add">Quick add</span>;
    }
    if (matchedVia === 'user_correction') {
      return <span className="match-badge is-learned">Learned</span>;
    }
    if (confidence >= 0.8) {
      return <span className="match-badge is-matched">Matched</span>;
    }
    if (confidence >= 0.5) {
      return <span className="match-badge is-review">Please check</span>;
    }
    return <span className="match-badge is-unmatched">Not matched</span>;
  };

  const total = safeItems.reduce((sum, item) => {
    const price = Number(item.match?.product?.price_inr) || 0;
    const quantity = Number(item.quantity) || 0;
    return sum + price * quantity;
  }, 0);

  const handleQuantityChange = (item, index, direction) => {
    if (item.quickAddId !== undefined) {
      onQuickQuantityChange?.(item.quickAddId, direction);
      return;
    }

    const quantity = Number(item.quantity) || 0;
    const decimalPlaces = String(quantity).split('.')[1]?.length || 0;
    const step = decimalPlaces > 0 ? 10 ** -decimalPlaces : 1;
    const nextQuantity = Math.max(
      step,
      Math.round((quantity + direction * step) * 1000) / 1000,
    );

    setItems((currentItems) =>
      currentItems.map((currentItem, currentIndex) =>
        currentIndex === index
          ? { ...currentItem, quantity: nextQuantity }
          : currentItem,
      ),
    );
  };

  const handleRemove = (item, index) => {
    if (item.quickAddId !== undefined) {
      onQuickRemove?.(item.quickAddId);
      return;
    }

    setItems((currentItems) =>
      currentItems.filter((_, currentIndex) => currentIndex !== index),
    );
  };

  return (
    <section className="basket-section" id="basket">
      <div className="basket-heading">
        <div>
          <p className="eyebrow">The good stuff, gathered</p>
          <h2>Your basket</h2>
        </div>
        {correctionError && (
          <p className="scan-error correction-error" role="alert">
            {correctionError}
          </p>
        )}
        {basketCount > 0 && (
          <span className="basket-count">
            {basketCount} {basketCount === 1 ? 'item' : 'items'}
          </span>
        )}
      </div>

      {safeItems.length === 0 ? (
        <div className="basket-empty">
          <div className="empty-basket-mark" aria-hidden="true">
            <span />
          </div>
          <h3>Your basket is waiting.</h3>
          <p>Scan a grocery photo to bring your list together.</p>
          <Link className="secondary-button" href={uploadHref}>
            Add a photo <span aria-hidden="true">↗</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="basket-items">
            {safeItems.map((item, index) => {
              const match = item.match || {};
              const product = match.product;
              const confidence = match.confidence ?? 0;
              const suggestions = Array.isArray(match.suggestions)
                ? match.suggestions
                : [];
              const productName = product?.name || 'Needs a match';
              const quantity = Number(item.quantity) || 0;
              const decimalPlaces = String(quantity).split('.')[1]?.length || 0;
              const quantityStep = decimalPlaces > 0 ? 10 ** -decimalPlaces : 1;
              const quantityUnit =
                item.unit || (Number(item.quantity) === 1 ? 'item' : 'items');

              return (
                <article
                  className="basket-item"
                  key={
                    item.quickAddId !== undefined
                      ? `quick-${item.quickAddId}`
                      : `${item.item_text}-${index}`
                  }
                  style={{ '--arrival-index': index }}
                >
                  <div
                    className="item-photo"
                    style={{ backgroundImage: `url("${getProductPhoto(productName)}")` }}
                    aria-hidden="true"
                  />
                  <div className="item-details">
                    <p className="scanned-label">
                      {item.quickAddId !== undefined
                        ? 'Added from quick add'
                        : `From your photo: “${item.item_text}”`}
                    </p>
                    <h3>{productName}</h3>
                  </div>
                  <div className="item-price">
                    {renderBadge(confidence, match.matchedVia)}
                    <strong>₹{product ? Number(product.price_inr).toFixed(2) : '0.00'}</strong>
                    <span>per item</span>
                  </div>

                  <div className="quantity-editor">
                    <span className="quantity-label">Quantity</span>
                    <div className="quantity-controls">
                      <button
                        type="button"
                        aria-label={`Decrease ${productName} quantity`}
                        disabled={quantity <= quantityStep}
                        onClick={() => handleQuantityChange(item, index, -1)}
                      >
                        −
                      </button>
                      <output aria-live="polite">
                        {item.quantity ?? 0} {quantityUnit}
                      </output>
                      <button
                        type="button"
                        aria-label={`Increase ${productName} quantity`}
                        onClick={() => handleQuantityChange(item, index, 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="remove-item-button"
                      type="button"
                      onClick={() => handleRemove(item, index)}
                      aria-label={`Remove ${productName} from basket`}
                    >
                      Remove
                    </button>
                  </div>

                  {suggestions.length > 0 && confidence < 0.8 && (
                    <div className="correction-options">
                      <p>Choose a better match</p>
                      <div className="suggestion-list">
                        {suggestions.map((suggestion, suggestionIndex) => (
                          <button
                            key={`${suggestion.id || suggestion.name}-${suggestionIndex}`}
                            type="button"
                            disabled={learningId === item.item_text}
                            onClick={() => handleCorrection(item, suggestion)}
                          >
                            {suggestion.name}
                            <span>₹{suggestion.price_inr}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <div className="basket-summary">
            <div className="summary-copy">
              <span>Estimated total</span>
              <small>Based on item prices</small>
            </div>
            <strong>₹{total.toFixed(2)}</strong>
            <a className="summary-action" href="#upload">
              Scan another photo <span aria-hidden="true">↗</span>
            </a>
          </div>
        </>
      )}
    </section>
  );
}
