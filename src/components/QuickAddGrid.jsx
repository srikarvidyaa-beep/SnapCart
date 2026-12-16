'use client';

// Mock data representing the user's most frequent purchases
const frequentItems = [
  { id: 1, name: 'Amul Milk', price: 27 },
  { id: 2, name: 'Tata Salt', price: 28 },
  { id: 3, name: 'Maggi', price: 14 },
  { id: 4, name: 'Aashirvaad Atta', price: 245 },
  { id: 5, name: 'India Gate Rice', price: 120 },
];

export default function QuickAddGrid({ onAdd, addedCounts = {} }) {
  return (
    <div className="quick-add-grid">
      <h3>Quick add</h3>
      <div className="quick-add-items">
        {frequentItems.map((item) => {
          const quantity = addedCounts[item.id] || 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onAdd(item)}
              className="quick-add-item"
              aria-label={`Add ${item.name} to basket${quantity ? `. ${quantity} already added` : ''}`}
            >
              <span className={`quick-item-photo quick-item-photo-${item.id}`} aria-hidden="true" />
              <span className="quick-item-name">{item.name}</span>
              <span className="quick-item-price">₹{item.price}</span>
              <span className="quick-item-action" aria-live="polite">
                {quantity ? `In basket: ${quantity}` : 'Add to basket'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}