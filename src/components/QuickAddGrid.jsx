'use client';

// Mock data representing the user's most frequent purchases
const frequentItems = [
  { id: 1, name: 'Amul Milk', price: 27, icon: '🥛' },
  { id: 2, name: 'Tata Salt', price: 28, icon: '🧂' },
  { id: 3, name: 'Maggi', price: 14, icon: '🍜' },
  { id: 4, name: 'Aashirvaad Atta', price: 245, icon: '🌾' },
  { id: 5, name: 'India Gate Rice', price: 120, icon: '🍚' },
];

export default function QuickAddGrid({ onAdd }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Quick Add (Frequent Items)</h3>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        {frequentItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onAdd(item)}
            className="flex flex-col items-center justify-center p-3 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition active:scale-95"
          >
            <span className="text-2xl mb-1">{item.icon}</span>
            <span className="text-xs font-medium text-gray-900 text-center leading-tight">{item.name}</span>
            <span className="text-xs text-gray-500 mt-1">₹{item.price}</span>
          </button>
        ))}
      </div>
    </div>
  );
}