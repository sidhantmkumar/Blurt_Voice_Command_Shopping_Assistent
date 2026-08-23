import React from 'react';
import { MaterializedItem } from '../../types/events';
import { Plus, Minus, Trash2, Check, RefreshCw } from 'lucide-react';
import { findCatalogItemByName } from '../../data/groceryCatalog';
import { calculateItemTotal, formatRateDisplay } from '../../utils/priceUtils';

interface ItemCardProps {
  item: MaterializedItem;
  onToggleCheck: (item: MaterializedItem) => void;
  onIncrementQty: (item: MaterializedItem) => void;
  onDecrementQty: (item: MaterializedItem) => void;
  onRemove: (item: MaterializedItem) => void;
  onSubstitute: (originalItem: MaterializedItem, substituteName: string) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  onToggleCheck,
  onIncrementQty,
  onDecrementQty,
  onRemove,
  onSubstitute,
}) => {
  const catalogItem = findCatalogItemByName(item.name);
  const icon = catalogItem?.icon || '🛒';
  const itemTotal = calculateItemTotal(item.estimatedPrice, item.quantity, item.unit);
  const rateDisplay = formatRateDisplay(item.estimatedPrice, item.unit);

  return (
    <div
      className={`group relative rounded-2xl p-3.5 border transition-all duration-200 ${
        item.isProvisional
          ? 'border-dashed border-amber-400/80 bg-amber-950/20 shadow-md shadow-amber-500/5'
          : item.checked
          ? 'border-slate-800/80 bg-slate-950/40 opacity-55'
          : 'border-slate-800 bg-slate-900/80 hover:bg-slate-900 hover:border-slate-700 shadow-sm'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggleCheck(item)}
          className={`mt-0.5 w-5 h-5 rounded-lg flex items-center justify-center border transition-all ${
            item.checked
              ? 'bg-emerald-500 border-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/20'
              : 'border-slate-700 hover:border-slate-500 bg-slate-800/80'
          }`}
          aria-label={item.checked ? 'Uncheck item' : 'Check item'}
        >
          {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        {/* Center item content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-base select-none">{icon}</span>
            <span
              className={`font-bold text-sm tracking-tight ${
                item.checked ? 'line-through text-slate-400' : 'text-slate-100'
              }`}
            >
              {item.name}
            </span>

            {/* Aisle Badge */}
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-md bg-slate-800 text-slate-400 border border-slate-700/60">
              Aisle {item.aisle}
            </span>

            {/* Provisional Live Indicator */}
            {item.isProvisional && (
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse">
                Provisional...
              </span>
            )}
          </div>

          {/* Spoken original phrasing subtitle + Hindi marker */}
          <div className="mt-1 flex items-center gap-2 text-xs flex-wrap">
            {item.originalSpokenName && (
              <span className="text-slate-400 font-serif italic text-[11px]">
                Spoken: "{item.originalSpokenName}"
              </span>
            )}

            {item.hindiTerm && (
              <span className="text-[10px] font-semibold text-orange-400 bg-orange-500/10 px-1.5 py-0.2 rounded border border-orange-500/20">
                Hinglish: {item.hindiTerm}
              </span>
            )}

            {item.notes && (
              <span className="text-[10px] font-medium text-amber-400/90 bg-amber-500/10 px-1.5 py-0.2 rounded">
                {item.notes}
              </span>
            )}
          </div>

          {/* Inline Substitutes */}
          {item.availableSubstitutes && item.availableSubstitutes.length > 0 && !item.checked && (
            <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                <RefreshCw className="w-3 h-3 text-purple-400" />
                Substitutes:
              </span>
              {item.availableSubstitutes.slice(0, 3).map((sub, sIdx) => (
                <button
                  key={sIdx}
                  onClick={() => onSubstitute(item, sub)}
                  className="text-[10px] font-medium px-2 py-0.5 rounded-lg bg-purple-950/40 hover:bg-purple-900/60 text-purple-300 border border-purple-500/30 hover:border-purple-400 transition flex items-center gap-1"
                >
                  <span>↳ {sub}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right price (INR ₹) & quantity adjuster */}
        <div className="flex flex-col items-end gap-1.5">
          <div className="text-right">
            <span className="font-mono text-xs font-bold text-emerald-400">
              ₹{itemTotal}
            </span>
            <div className="text-[10px] text-slate-500 font-mono">
              {rateDisplay}
            </div>
          </div>

          {/* Stepper (+ / -) & Remove */}
          <div className="flex items-center gap-1 bg-slate-950/60 p-0.5 rounded-lg border border-slate-800">
            <button
              onClick={() => onDecrementQty(item)}
              className="w-5 h-5 flex items-center justify-center rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-mono text-xs font-bold px-1.5 text-slate-200">
              {item.quantity}
            </span>
            <button
              onClick={() => onIncrementQty(item)}
              className="w-5 h-5 flex items-center justify-center rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
              aria-label="Increase quantity"
            >
              <Plus className="w-3 h-3" />
            </button>
            <button
              onClick={() => onRemove(item)}
              className="w-5 h-5 flex items-center justify-center rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 ml-1 transition"
              aria-label="Remove item"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
