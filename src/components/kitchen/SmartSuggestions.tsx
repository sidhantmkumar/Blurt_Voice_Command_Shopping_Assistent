import React from 'react';
import { RepurchaseSuggestion } from '../../types/suggestions';
import { GroceryItem } from '../../types/catalog';
import { Clock, Plus, Sun } from 'lucide-react';
import { GROCERY_CATALOG } from '../../data/groceryCatalog';

interface SmartSuggestionsProps {
  suggestions: RepurchaseSuggestion[];
  currentListNames: string[];
  onAddSuggestedItem: (item: GroceryItem) => void;
}

export const SmartSuggestions: React.FC<SmartSuggestionsProps> = ({
  suggestions,
  currentListNames,
  onAddSuggestedItem,
}) => {
  // Filter out suggestions that are already in the list
  const activeSuggestions = suggestions.filter(
    (s) => !currentListNames.includes(s.item.name.toLowerCase())
  );

  const seasonalItems = GROCERY_CATALOG.filter(
    (i) => i.inSeason && !currentListNames.includes(i.name.toLowerCase())
  ).slice(0, 3);

  if (activeSuggestions.length === 0 && seasonalItems.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* 1. Explainable Repurchase Prediction Cards */}
      {activeSuggestions.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Smart Repurchase Predictor</span>
              <span className="text-[10px] text-slate-500 font-normal">
                (Deterministic cycle calculation)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activeSuggestions.slice(0, 4).map((sug) => (
              <div
                key={sug.item.id}
                className="p-3 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/50 border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between shadow-sm group"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">{sug.item.icon || '🛒'}</span>
                      <span className="font-bold text-xs text-slate-100 group-hover:text-emerald-300 transition">
                        {sug.item.name}
                      </span>
                    </div>

                    <span
                      className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded-full border ${
                        sug.status === 'overdue'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                          : sug.status === 'due-today'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      }`}
                    >
                      {sug.status === 'overdue'
                        ? `${sug.daysOverdue}d overdue`
                        : sug.status === 'due-today'
                        ? 'Due today'
                        : 'Due soon'}
                    </span>
                  </div>

                  {/* Explicit Justification Math */}
                  <p className="text-[11px] text-slate-400 leading-snug">
                    {sug.reason}
                  </p>
                </div>

                <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-emerald-400">
                    ₹{sug.item.price}
                    <span className="text-[10px] text-slate-500 font-normal">
                      /{sug.item.unit}
                    </span>
                  </span>

                  <button
                    onClick={() => onAddSuggestedItem(sug.item)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 border border-emerald-500/30 hover:border-emerald-500 text-xs font-bold transition shadow-sm"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add to List</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Seasonal Produce & Sales Highlights */}
      {seasonalItems.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <span>Fresh & Seasonal Highlights</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {seasonalItems.map((item) => (
              <div
                key={item.id}
                className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/30 flex items-center justify-between shadow-sm"
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1">
                    <span>{item.icon}</span>
                    <span className="font-bold text-xs text-amber-200 truncate">
                      {item.name}
                    </span>
                  </div>
                  <p className="text-[10px] text-amber-400/80 truncate">
                    {item.seasonDescription || 'Peak season fresh arrival'}
                  </p>
                </div>

                <button
                  onClick={() => onAddSuggestedItem(item)}
                  className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-400 text-amber-300 hover:text-slate-950 border border-amber-500/40 text-[11px] font-bold transition shrink-0"
                >
                  + Add ₹{item.price}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
