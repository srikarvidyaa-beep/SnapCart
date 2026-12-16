'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import BasketView from '@/components/BasketView';
import QuickAddGrid from '@/components/QuickAddGrid';
import SavedPhotosDialog from '@/components/SavedPhotosDialog';
import UploadForm from '@/components/UploadForm';

const heroImage =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1100&q=85';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [uploadedPreview, setUploadedPreview] = useState(null);
  const [quickAddedItems, setQuickAddedItems] = useState([]);
  const [savedPhotosOpen, setSavedPhotosOpen] = useState(false);
  const savedPhotoPreviewRef = useRef(null);

  useEffect(() => {
    return () => {
      if (savedPhotoPreviewRef.current) {
        URL.revokeObjectURL(savedPhotoPreviewRef.current);
      }
    };
  }, []);

  const handleScan = async (file, inputType) => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('inputType', inputType);

      const response = await fetch('/api/scan', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process scan');
      }

      setResults(data.results || data.result);
    } catch (scanError) {
      setError(scanError.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const safeResults = Array.isArray(results) ? results : [];
  const quickAddCounts = quickAddedItems.reduce((counts, item) => {
    counts[item.quickAddId] = item.quantity;
    return counts;
  }, {});
  const basketCount = [...safeResults, ...quickAddedItems].reduce(
    (count, item) => count + (Number(item.quantity) || 0),
    0,
  );

  const handleQuickAdd = (item) => {
    setQuickAddedItems((currentItems) => {
      const existing = currentItems.find((currentItem) => currentItem.quickAddId === item.id);
      if (existing) {
        return currentItems.map((currentItem) =>
          currentItem.quickAddId === item.id
            ? { ...currentItem, quantity: currentItem.quantity + 1 }
            : currentItem,
        );
      }

      return [
        ...currentItems,
        {
          quickAddId: item.id,
          item_text: item.name,
          quantity: 1,
          unit: '',
          match: {
            product: { name: item.name, price_inr: item.price },
            confidence: 1,
            matchedVia: 'quick_add',
            suggestions: [],
          },
        },
      ];
    });
  };

  const handleQuickQuantityChange = (quickAddId, direction) => {
    setQuickAddedItems((currentItems) =>
      currentItems.map((item) =>
        item.quickAddId === quickAddId
          ? { ...item, quantity: Math.max(1, item.quantity + direction) }
          : item,
      ),
    );
  };

  const handleQuickRemove = (quickAddId) => {
    setQuickAddedItems((currentItems) =>
      currentItems.filter((item) => item.quickAddId !== quickAddId),
    );
  };

  const handleUploadPreviewChange = (preview) => {
    if (savedPhotoPreviewRef.current) {
      URL.revokeObjectURL(savedPhotoPreviewRef.current);
      savedPhotoPreviewRef.current = null;
    }
    setUploadedPreview(preview);
  };

  const handleSavedPhotoScan = (file) => {
    if (savedPhotoPreviewRef.current) {
      URL.revokeObjectURL(savedPhotoPreviewRef.current);
    }
    const preview = URL.createObjectURL(file);
    savedPhotoPreviewRef.current = preview;
    setUploadedPreview(preview);
    setSavedPhotosOpen(false);
    handleScan(file, 'receipt');
  };

  return (
    <div className="snapcart">
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="SnapCart home">
          <span className="wordmark-mark" aria-hidden="true">
            S
          </span>
          <span>SnapCart</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#story">How it works</a>
          <button
            className="nav-saved-photos"
            type="button"
            onClick={() => setSavedPhotosOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={savedPhotosOpen}
          >
            Saved photos
          </button>
          <a href="#basket">
            Your basket
            {basketCount > 0 && <span className="basket-nav-count">{basketCount}</span>}
          </a>
          <a className="nav-action" href="#upload">
            Start with a photo <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <SavedPhotosDialog
        open={savedPhotosOpen}
        onClose={() => setSavedPhotosOpen(false)}
        onScanAgain={handleSavedPhotoScan}
      />

      <main>
        <section
          className={`hero${loading ? ' is-scanning' : ''}${safeResults.length ? ' has-results' : ''}`}
          id="story"
        >
          <div className="hero-copy">
            <p className="eyebrow">Grocery shopping, reimagined</p>
            <h1>
              FROM PHOTO
              <br />
              TO BASKET
            </h1>
            <p className="hero-intro">
              Your groceries. One photo. An AI-powered shopping basket.
            </p>

            <UploadForm
              onScan={handleScan}
              onPreviewChange={handleUploadPreviewChange}
              disabled={loading}
            />

            {loading && (
              <p className="scan-status" role="status" aria-live="polite">
                <span className="status-mark" aria-hidden="true" />
                AI is identifying your groceries...
              </p>
            )}
            {error && (
              <p className="scan-error" role="alert">
                {error}
              </p>
            )}
            {!loading && safeResults.length > 0 && (
              <a className="text-link" href="#basket">
                Review {safeResults.length} identified{' '}
                {safeResults.length === 1 ? 'item' : 'items'}
                <span aria-hidden="true"> ↓</span>
              </a>
            )}
          </div>

          <div
            className="scanner-stage"
            aria-label="A grocery photo moves through a scanner into your basket"
          >
            <div className="stage-halo" />
            <div className="photo-card">
              <div
                className="photo-image"
                role="img"
                aria-label={uploadedPreview ? 'Preview of your grocery image' : 'Fresh groceries ready to scan'}
                style={{ backgroundImage: `url("${uploadedPreview || heroImage}")` }}
              />
              <span className="photo-corner photo-corner-top" />
              <span className="photo-corner photo-corner-bottom" />
              <span className="photo-caption">
                {uploadedPreview ? 'Your photo' : 'A week of good things'}
              </span>
            </div>

            <div className="scanner-machine" aria-hidden="true">
              <div className="machine-top">
                <span className="machine-brand">SNAPCART</span>
                <span className="machine-indicator" />
              </div>
              <div className="machine-face">
                <div className="machine-screen">
                  <span className="screen-line" />
                  <span className="screen-label">
                    {loading ? 'READING IMAGE' : 'READY TO SCAN'}
                  </span>
                </div>
                <div className="scan-slot">
                  <div className="scan-glass" />
                  <div className="scan-beam" />
                </div>
                <div className="machine-controls">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
              <div className="machine-foot">
                <span />
                <span />
              </div>
            </div>

            {safeResults.length > 0 && (
              <div className="emerging-products" aria-label={`${safeResults.length} identified items`}>
                {safeResults.slice(0, 3).map((item, index) => (
                  <div
                    className="emerging-product"
                    key={`${item.item_text}-${index}`}
                    style={{ '--arrival-index': index }}
                  >
                    <span>{item.match?.product?.name || item.item_text}</span>
                    <small>
                      {item.quantity ?? 0} {item.unit ?? ''}
                    </small>
                  </div>
                ))}
              </div>
            )}

            <div className="basket-illustration" aria-hidden="true">
              <div className="basket-handle" />
              {safeResults.length > 0 && (
                <div className="basket-produce">
                  {safeResults.slice(0, 3).map((item, index) => {
                    const name = item.match?.product?.name || item.item_text;
                    return (
                      <span className="basket-item-token" key={`${name}-${index}`} title={name}>
                        {name}
                      </span>
                    );
                  })}
                </div>
              )}
              <div className="basket-body">
                <span />
                <span />
                <span />
              </div>
              <div className="basket-shadow" />
            </div>

            {safeResults.length > 0 && (
              <div className="item-count">
                <strong>{safeResults.length}</strong>
                <span>{safeResults.length === 1 ? 'item found' : 'items found'}</span>
              </div>
            )}
          </div>

        </section>

        <section className="process-band" aria-label="How SnapCart works">
          <p>One photo is all it takes</p>
          <div className="process-steps">
            <span>Choose a photo</span>
            <span className="process-arrow" aria-hidden="true">→</span>
            <span>AI finds each item</span>
            <span className="process-arrow" aria-hidden="true">→</span>
            <span>Review your basket</span>
          </div>
        </section>

        {!loading && (
          <BasketView
            results={safeResults}
            quickAddedItems={quickAddedItems}
            onQuickQuantityChange={handleQuickQuantityChange}
            onQuickRemove={handleQuickRemove}
            uploadHref="#upload"
          />
        )}

        <section className="quick-add-section" aria-label="Quick add groceries">
          <div className="quick-add-heading">
            <h2>Need just a few things?</h2>
            <p>Pick from the usuals to get your list started.</p>
          </div>
          <QuickAddGrid onAdd={handleQuickAdd} addedCounts={quickAddCounts} />
        </section>
      </main>

      <footer className="site-footer">
        <Link className="wordmark" href="/" aria-label="SnapCart home">
          <span className="wordmark-mark" aria-hidden="true">S</span>
          <span>SnapCart</span>
        </Link>
        <span>Good groceries, found faster.</span>
      </footer>
    </div>
  );
}
