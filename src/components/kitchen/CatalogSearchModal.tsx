import React, { useState, useMemo } from 'react';
import { GroceryItem, GroceryCategory } from '../../types/catalog';
import { GROCERY_CATALOG } from '../../data/groceryCatalog';
import { X, Search, DollarSign, Plus, Check } from 'lucide-react';
import { parseVoiceSearchQuery } from '../../parser/eventParser';

interface CatalogSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddItem: (item: GroceryItem) => void;
  currentListNames: string[];
  initialSearchQuery?: string;
}

const CATEGORIES: GroceryCategory[] = [
  'Produce',
  'Dairy & Eggs',
  'Bakery',
  'Pantry & Spices',
  'Snacks & Sweets',
  'Beverages',
  'Meat & Seafood',
  'Household & Personal',
];

export const CatalogSearchModal: React.FC<CatalogSearchModalProps> = ({
  isOpen,
  onClose,
  onAddItem,
  currentListNames,
  initialSearchQuery = '',
}) => {
  const [searchTerm, setSearchTerm] = useState(initialSearchQuery);
  const [maxPrice, setMaxPrice] = useState<number>(300);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');

  // Handle incoming initial search query if opened via voice
  React.useEffect(() => {
    if (initialSearchQuery) {
      const parsed = parseVoiceSearchQuery(initialSearchQuery);
      if (parsed.searchTerm) setSearchTerm(parsed.searchTerm);
      if (parsed.maxPrice) setMaxPrice(parsed.maxPrice);
    }
  }, [initialSearchQuery]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return GROCERY_CATALOG.filter((item) => {
      // Price filter
      if (item.price > maxPrice) return false;

      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }

      // Tag filter
      if (selectedTag !== 'all' && !item.tags.includes(selectedTag)) {
        return false;
      }

      // Search term
      if (!q) return true;
      const matchName = item.name.toLowerCase().includes(q);
      const matchHindi = item.hindiNames.some((h) => h.toLowerCase().includes(q));
      const matchTags = item.tags.some((t) => t.toLowerCase().includes(q));
      return matchName || matchHindi || matchTags;
    });
  }, [searchTerm, maxPrice, selectedCategory, selectedTag]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm sm:text-base text-white">
                Catalog & Voice Price Filter (₹ INR)
              </h2>
              <p className="text-[11px] text-slate-400">
                Search 200+ Indian grocery items by brand, Hindi name, or price ceiling
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Controls Bar */}
        <div className="p-4 bg-slate-950/40 border-b border-slate-800/80 space-y-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, Hindi term, e.g. 'doodh', 'pyaaz', 'maggi', 'atta'..."
              className="w-full bg-slate-900 border border-slate-800 pl-10 pr-4 py-2 rounded-xl text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Price Range Slider in INR */}
          <div className="flex items-center gap-4 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800/80">
            <div className="flex items-center gap-1 text-xs font-semibold text-slate-300 min-w-max">
              <span>Max Price:</span>
              <span className="font-mono text-emerald-400 font-bold text-sm">
                ₹{maxPrice}
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="500"
              step="10"
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseFloat(e.target.value))}
              className="flex-1 accent-emerald-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex gap-1">
              {[50, 100, 200, 300].map((p) => (
                <button
                  key={p}
                  onClick={() => setMaxPrice(p)}
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
                    maxPrice === p
                      ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-500'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                  }`}
                >
                  &lt;₹{p}
                </button>
              ))}
            </div>
          </div>

          {/* Department Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition ${
                selectedCategory === 'all'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              All Departments
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>{filteredItems.length} items found</span>
            <span>Indian grocery catalog</span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No items matching criteria under ₹{maxPrice}. Try adjusting filters!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredItems.map((item) => {
                const isAlreadyInList = currentListNames.includes(item.name.toLowerCase());

                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 flex items-center justify-between shadow-sm"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="text-xl select-none">{item.icon || '🛒'}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-xs text-slate-100 truncate">
                            {item.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-0.5">
                          <span className="font-mono bg-slate-800 px-1 rounded text-slate-400">
                            Aisle {item.aisle}
                          </span>
                          <span>•</span>
                          <span>{item.category}</span>
                        </div>
                        {item.hindiNames.length > 0 && (
                          <div className="text-[10px] text-orange-400/90 font-serif italic mt-0.5 truncate">
                            Hindi: {item.hindiNames.slice(0, 2).join(', ')}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0 pl-2">
                      <span className="font-mono text-xs font-bold text-emerald-400">
                        ₹{item.price}
                      </span>

                      <button
                        onClick={() => onAddItem(item)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition shadow-sm ${
                          isAlreadyInList
                            ? 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
                            : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                        }`}
                      >
                        {isAlreadyInList ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3 h-3" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
