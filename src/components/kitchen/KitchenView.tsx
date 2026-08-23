import React, { useState } from 'react';
import { MaterializedItem } from '../../types/events';
import { RepurchaseSuggestion } from '../../types/suggestions';
import { GroceryItem } from '../../types/catalog';
import { ItemCard } from './ItemCard';
import { SmartSuggestions } from './SmartSuggestions';
import { CatalogSearchModal } from './CatalogSearchModal';
import { Search, Trash2, Undo2, ShoppingBag } from 'lucide-react';
import { calculateItemTotal } from '../../utils/priceUtils';

interface KitchenViewProps {
  items: MaterializedItem[];
  suggestions: RepurchaseSuggestion[];
  onToggleCheck: (item: MaterializedItem) => void;
  onIncrementQty: (item: MaterializedItem) => void;
  onDecrementQty: (item: MaterializedItem) => void;
  onRemoveItem: (item: MaterializedItem) => void;
  onSubstituteItem: (originalItem: MaterializedItem, substituteName: string) => void;
  onAddCatalogItem: (item: GroceryItem) => void;
  onClearList: () => void;
  onUndoLast: () => void;
  canUndo: boolean;
}

export const KitchenView: React.FC<KitchenViewProps> = ({
  items,
  suggestions,
  onToggleCheck,
  onIncrementQty,
  onDecrementQty,
  onRemoveItem,
  onSubstituteItem,
  onAddCatalogItem,
  onClearList,
  onUndoLast,
  canUndo,
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const totalCost = items.reduce((sum, i) => sum + calculateItemTotal(i.estimatedPrice, i.quantity, i.unit), 0);
  const checkedItems = items.filter((i) => i.checked);
  const uncheckedItems = items.filter((i) => !i.checked);

  // Group unchecked items by category
  const categoriesPresent = Array.from(new Set(uncheckedItems.map((i) => i.category)));
  const currentListNames = items.map((i) => i.name.toLowerCase());

  return (
    <div className="space-y-6 pb-28">
      {/* Top Action Bar & Summary Stats */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800 backdrop-blur-sm">
        {/* Left summary metrics */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-white text-base tracking-tight">
                {uncheckedItems.length} to buy
              </span>
              {checkedItems.length > 0 && (
                <span className="text-xs text-slate-400 font-medium">
                  ({checkedItems.length} checked)
                </span>
              )}
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <span>Est. total:</span>
              <span className="font-mono text-emerald-400 font-bold">
                ₹{totalCost.toFixed(0)}
              </span>
            </div>
          </div>
        </div>

        {/* Right tools: Search, Undo, Clear */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition shadow-sm"
          >
            <Search className="w-3.5 h-3.5 text-emerald-400" />
            <span>Search Catalog</span>
          </button>

          <button
            onClick={onUndoLast}
            disabled={!canUndo}
            title="Undo last action via event stream"
            className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 disabled:opacity-30 text-slate-300 border border-slate-700 text-xs font-semibold transition"
          >
            <Undo2 className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Undo</span>
          </button>

          {items.length > 0 && (
            <button
              onClick={onClearList}
              title="Clear shopping list"
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 border border-slate-700/80 hover:border-rose-500/30 text-xs transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Primary List View grouped by Category */}
      {items.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-3xl border border-dashed border-slate-800 bg-slate-900/30 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 mx-auto flex items-center justify-center text-emerald-400 text-2xl">
            🎙️
          </div>
          <div>
            <h3 className="font-bold text-base text-white">Your list is empty</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              Tap the microphone below and blurt your items freely, or click one of the demo prompts.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Unchecked Items grouped by Category */}
          {categoriesPresent.map((category) => {
            const categoryItems = uncheckedItems.filter((i) => i.category === category);
            if (categoryItems.length === 0) return null;

            return (
              <div key={category} className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {category}
                    </span>
                    <span className="text-[10px] font-mono bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded-full border border-slate-700/60">
                      {categoryItems.length}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {categoryItems.map((item) => (
                    <ItemCard
                      key={item.id}
                      item={item}
                      onToggleCheck={onToggleCheck}
                      onIncrementQty={onIncrementQty}
                      onDecrementQty={onDecrementQty}
                      onRemove={onRemoveItem}
                      onSubstitute={onSubstituteItem}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {/* Checked Items Collapsible Section */}
          {checkedItems.length > 0 && (
            <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
              <div className="flex items-center justify-between px-1 text-xs text-slate-500 font-semibold">
                <span className="flex items-center gap-1.5">
                  Checked Off ({checkedItems.length})
                </span>
              </div>
              <div className="space-y-2">
                {checkedItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    onToggleCheck={onToggleCheck}
                    onIncrementQty={onIncrementQty}
                    onDecrementQty={onDecrementQty}
                    onRemove={onRemoveItem}
                    onSubstitute={onSubstituteItem}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Smart Repurchase & Seasonal Suggestions Section */}
      <div className="pt-6 border-t border-slate-800">
        <SmartSuggestions
          suggestions={suggestions}
          currentListNames={currentListNames}
          onAddSuggestedItem={onAddCatalogItem}
        />
      </div>

      {/* Catalog Search & Price Filter Modal */}
      <CatalogSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onAddItem={onAddCatalogItem}
        currentListNames={currentListNames}
      />
    </div>
  );
};
