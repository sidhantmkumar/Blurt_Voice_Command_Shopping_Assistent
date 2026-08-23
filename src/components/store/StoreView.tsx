import React, { useEffect, useMemo, useState } from 'react';
import { MaterializedItem } from '../../types/events';
import { Check, ArrowRight, SkipForward, ArrowLeft, Volume2, VolumeX, Navigation, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { findCatalogItemByName } from '../../data/groceryCatalog';
import { calculateItemTotal } from '../../utils/priceUtils';

interface StoreViewProps {
  items: MaterializedItem[];
  onToggleCheck: (item: MaterializedItem) => void;
  onSubstituteItem: (originalItem: MaterializedItem, substituteName: string) => void;
  playCheckDing: () => void;
  playTick: () => void;
  ttsEnabled: boolean;
  onToggleTts: () => void;
  speak: (text: string) => void;
}

export const StoreView: React.FC<StoreViewProps> = ({
  items,
  onToggleCheck,
  onSubstituteItem,
  playCheckDing,
  playTick,
  ttsEnabled,
  onToggleTts,
  speak,
}) => {
  // Sort items by aisle ascending (Aisle 1 -> Aisle 7), unchecked items first
  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      if (a.checked !== b.checked) return a.checked ? 1 : -1;
      if (a.aisle !== b.aisle) return a.aisle - b.aisle;
      return a.name.localeCompare(b.name);
    });
  }, [items]);

  const [currentIndex, setCurrentIndex] = useState(0);

  // Keep index within bounds
  useEffect(() => {
    if (currentIndex >= sortedItems.length && sortedItems.length > 0) {
      setCurrentIndex(sortedItems.length - 1);
    }
  }, [sortedItems.length, currentIndex]);

  const currentItem = sortedItems[currentIndex];
  const checkedCount = items.filter((i) => i.checked).length;
  const progressPercent = items.length > 0 ? Math.round((checkedCount / items.length) * 100) : 0;

  // Speak aloud when item changes if TTS is active
  useEffect(() => {
    if (ttsEnabled && currentItem && !currentItem.checked) {
      speak(`Aisle ${currentItem.aisle}: ${currentItem.quantity} ${currentItem.unit} of ${currentItem.name}`);
    }
  }, [currentIndex, currentItem?.id, ttsEnabled]);

  const handleGotIt = () => {
    if (!currentItem) return;
    playCheckDing();

    // Trigger celebratory confetti burst
    confetti({
      particleCount: 30,
      spread: 60,
      origin: { y: 0.75 },
      colors: ['#10B981', '#34D399', '#6EE7B7'],
    });

    onToggleCheck(currentItem);

    // Auto advance to next unchecked item if available
    if (currentIndex < sortedItems.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    playTick();
    if (currentIndex < sortedItems.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    playTick();
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleSkip = () => {
    playTick();
    if (currentIndex < sortedItems.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-20 px-4 space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 mx-auto flex items-center justify-center text-3xl">
          🛒
        </div>
        <div>
          <h2 className="text-2xl font-black text-white">No items in your cart</h2>
          <p className="text-sm text-slate-400 max-w-sm mx-auto mt-2">
            Switch back to Kitchen mode to add items or speak into the microphone to build your list.
          </p>
        </div>
      </div>
    );
  }

  const catalogMeta = currentItem ? findCatalogItemByName(currentItem.name) : null;
  const aisleDescription = catalogMeta?.aisleName || `Aisle ${currentItem?.aisle || 1}`;

  return (
    <div className="space-y-6 pb-28 max-w-2xl mx-auto animate-in fade-in duration-200">
      {/* Top Trolley HUD */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl backdrop-blur-md space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              Trolley Mode • Arm's Length Navigation
            </span>
          </div>

          {/* TTS Audio Speech Toggle */}
          <button
            onClick={onToggleTts}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition border ${
              ttsEnabled
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            {ttsEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{ttsEnabled ? 'Voice Guidance On' : 'Voice Guidance Muted'}</span>
          </button>
        </div>

        {/* Progress bar */}
        <div>
          <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
            <span className="flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-amber-400" />
              Item {currentIndex + 1} of {sortedItems.length}
            </span>
            <span className="font-mono text-emerald-400">
              {progressPercent}% Complete ({checkedCount}/{items.length})
            </span>
          </div>
          <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-300 shadow-sm shadow-emerald-500/50"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* GIANT FOCUSED ITEM CARD (40px+ typography, arm's length readability) */}
      {currentItem && (
        <div
          className={`rounded-3xl p-6 sm:p-8 border-2 transition-all duration-200 shadow-2xl relative overflow-hidden ${
            currentItem.checked
              ? 'bg-slate-950/60 border-slate-800 opacity-60'
              : 'bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-amber-500/50 shadow-amber-500/5 ring-1 ring-amber-500/20'
          }`}
        >
          {/* Giant Aisle Banner */}
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-black uppercase tracking-wider">
              <span>📍 AISLE {currentItem.aisle}</span>
              <span>•</span>
              <span>{aisleDescription}</span>
            </div>

            <span className="font-mono text-sm font-bold text-slate-400">
              ₹{calculateItemTotal(currentItem.estimatedPrice, currentItem.quantity, currentItem.unit)}
            </span>
          </div>

          {/* Icon & Giant 40px+ Item Name */}
          <div className="space-y-2 mb-6">
            <div className="text-4xl select-none">{catalogMeta?.icon || '🛒'}</div>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              {currentItem.name}
            </h2>

            {/* Quantity Badge */}
            <div className="flex items-center gap-2 flex-wrap pt-1">
              <span className="font-mono text-xl sm:text-2xl font-black px-3.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {currentItem.quantity} {currentItem.unit}
              </span>

              {currentItem.hindiTerm && (
                <span className="text-sm font-semibold text-orange-300 bg-orange-500/15 border border-orange-500/30 px-3 py-1 rounded-xl">
                  Hinglish: {currentItem.hindiTerm}
                </span>
              )}

              {currentItem.checked && (
                <span className="text-sm font-bold text-slate-400 bg-slate-800 px-3 py-1 rounded-xl">
                  ✓ Already in Cart
                </span>
              )}
            </div>
          </div>

          {/* Inline Substitutes if out of stock */}
          {currentItem.availableSubstitutes && currentItem.availableSubstitutes.length > 0 && !currentItem.checked && (
            <div className="p-3 rounded-2xl bg-purple-950/30 border border-purple-500/30 mb-6">
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-300 mb-2">
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Can't find it? Quick Substitutes in this aisle:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentItem.availableSubstitutes.map((sub, sIdx) => (
                  <button
                    key={sIdx}
                    onClick={() => onSubstituteItem(currentItem, sub)}
                    className="px-3 py-1.5 rounded-xl bg-purple-900/50 hover:bg-purple-800 text-purple-200 border border-purple-500/40 text-xs font-semibold transition"
                  >
                    Swap for {sub}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Big Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleGotIt}
              className={`py-4 rounded-2xl font-black text-base sm:text-lg flex items-center justify-center gap-2 shadow-lg transition active:scale-95 ${
                currentItem.checked
                  ? 'bg-slate-800 text-slate-300 border border-slate-700'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-emerald-500/30 hover:scale-[1.02]'
              }`}
            >
              <Check className="w-6 h-6 stroke-[3]" />
              <span>{currentItem.checked ? 'Checked' : 'Got it!'}</span>
            </button>

            <button
              onClick={handleSkip}
              className="py-4 rounded-2xl font-black text-base sm:text-lg bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700 flex items-center justify-center gap-2 transition active:scale-95"
            >
              <SkipForward className="w-5 h-5 text-amber-400" />
              <span>Skip Item</span>
            </button>
          </div>
        </div>
      )}

      {/* Navigation Controller & Upcoming Aisle Peek */}
      <div className="flex items-center justify-between gap-3 bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
        <button
          onClick={handlePrev}
          disabled={currentIndex <= 0}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs font-bold text-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <div className="text-center text-xs font-semibold text-slate-400">
          Say <span className="font-serif italic text-emerald-400">"Got it"</span> or <span className="font-serif italic text-amber-400">"Next"</span>
        </div>

        <button
          onClick={handleNext}
          disabled={currentIndex >= sortedItems.length - 1}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs font-bold text-slate-200 transition"
        >
          <span>Next</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Upcoming Aisle Queue Strip */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
          Aisle Traversal Sequence ({sortedItems.length} items)
        </span>
        <div className="space-y-1.5">
          {sortedItems.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => setCurrentIndex(idx)}
              className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                idx === currentIndex
                  ? 'bg-amber-950/30 border-amber-500/60 ring-1 ring-amber-500/40 text-white'
                  : item.checked
                  ? 'bg-slate-950/30 border-slate-800/40 opacity-40'
                  : 'bg-slate-900/60 border-slate-800/60 hover:bg-slate-900 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                  Aisle {item.aisle}
                </span>
                <span className={`text-xs font-bold truncate ${item.checked ? 'line-through' : ''}`}>
                  {item.name}
                </span>
              </div>
              <span className="font-mono text-xs text-slate-400">
                {item.quantity} {item.unit}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
