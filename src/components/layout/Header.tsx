import React from 'react';
import { AppMode } from '../../types/events';
import { MaterializedItem } from '../../types/events';
import { ChefHat, ShoppingCart, History, RotateCcw, Volume2, Sparkles } from 'lucide-react';
import { calculateItemTotal } from '../../utils/priceUtils';

interface HeaderProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  eventCount: number;
  onToggleEventDrawer: () => void;
  items: MaterializedItem[];
  onResetDemo: () => void;
  ttsEnabled: boolean;
  onToggleTts: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  onModeChange,
  eventCount,
  onToggleEventDrawer,
  items,
  onResetDemo,
  ttsEnabled,
  onToggleTts,
}) => {
  const totalCost = items.reduce((sum, i) => sum + calculateItemTotal(i.estimatedPrice, i.quantity, i.unit), 0);
  const checkedCount = items.filter((i) => i.checked).length;

  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 sm:px-6">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        {/* Brand & Thesis */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 font-black text-slate-950 text-xl tracking-tighter">
            ⚡
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-lg tracking-tight text-white flex items-center gap-1.5">
                Blurt
                <span className="text-[10px] uppercase font-bold tracking-widest bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded-full">
                  Event-Sourced
                </span>
              </h1>
            </div>
            <p className="text-[11px] text-emerald-400 font-semibold hidden sm:block">
              From Thought To List Instantly
            </p>
          </div>
        </div>

        {/* Center Mode Switcher */}
        <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800 shadow-inner">
          <button
            onClick={() => onModeChange('kitchen')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'kitchen'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ChefHat className="w-3.5 h-3.5" />
            <span>Kitchen</span>
          </button>
          <button
            onClick={() => onModeChange('store')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'store'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md shadow-amber-500/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Store</span>
          </button>
        </div>

        {/* Right Action buttons */}
        <div className="flex items-center gap-2">
          {/* Event Stream Log Trigger */}
          <button
            onClick={onToggleEventDrawer}
            title="Inspect Append-Only Event Stream"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/60 text-xs font-semibold transition"
          >
            <History className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Events</span>
            <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono px-1.5 py-0.2 rounded-full border border-emerald-500/30">
              {eventCount}
            </span>
          </button>

          {/* Reset Demo button */}
          <button
            onClick={onResetDemo}
            title="Reset to Sample Demo State"
            className="p-1.5 rounded-lg bg-slate-800/60 hover:bg-slate-700/80 text-slate-400 hover:text-slate-200 border border-slate-700/50 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
