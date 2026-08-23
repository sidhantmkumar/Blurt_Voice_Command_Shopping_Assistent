import React from 'react';
import { SpeechEvent } from '../../types/events';
import { X, Play, RotateCcw, Clock, ArrowRight, Zap, CheckCircle2, AlertTriangle } from 'lucide-react';

interface TimeTravelDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  events: SpeechEvent[];
  timeTravelIndex: number;
  onTimeTravelChange: (index: number) => void;
  onClearHistory: () => void;
}

export const TimeTravelDrawer: React.FC<TimeTravelDrawerProps> = ({
  isOpen,
  onClose,
  events,
  timeTravelIndex,
  onTimeTravelChange,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  const activeIndex = timeTravelIndex === -1 ? events.length - 1 : timeTravelIndex;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-lg bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-white flex items-center gap-2">
                Append-Only Event Stream
                <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
                  {events.length} events
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Materialized view projection • Zero destructive mutations
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Time Travel Slider Scrubber */}
        <div className="p-4 bg-slate-950/40 border-b border-slate-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-400">Time-Travel Scrubber:</span>
            <span className="text-emerald-400 font-mono">
              Step {activeIndex + 1} of {events.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onTimeTravelChange(Math.max(0, activeIndex - 1))}
              disabled={activeIndex <= 0}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 rounded text-xs text-slate-200 font-bold"
            >
              ◀ Step Back
            </button>
            <input
              type="range"
              min="0"
              max={Math.max(0, events.length - 1)}
              value={activeIndex}
              onChange={(e) => onTimeTravelChange(parseInt(e.target.value, 10))}
              className="flex-1 accent-emerald-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
            />
            <button
              onClick={() => {
                if (activeIndex < events.length - 1) {
                  onTimeTravelChange(activeIndex + 1);
                } else {
                  onTimeTravelChange(-1);
                }
              }}
              disabled={activeIndex >= events.length - 1}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 rounded text-xs text-slate-200 font-bold"
            >
              Step Fwd ▶
            </button>
          </div>

          {timeTravelIndex !== -1 && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-2 flex items-center justify-between text-xs text-amber-300">
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Viewing historical state (Projection paused at event #{activeIndex + 1})
              </span>
              <button
                onClick={() => onTimeTravelChange(-1)}
                className="text-xs font-bold text-amber-200 hover:underline"
              >
                Jump to Live
              </button>
            </div>
          )}
        </div>

        {/* Architectural Insight Note */}
        <div className="px-4 py-2 bg-emerald-950/20 border-b border-emerald-900/30 text-[11px] text-emerald-300/90 leading-relaxed">
          💡 <span className="font-semibold text-emerald-200">Architecture thesis:</span> Rather than mutating state in-place, every spoken utterance is appended as an immutable event. Self-corrections like <code className="bg-emerald-900/40 px-1 rounded text-[10px]">AMEND_QTY</code> project the updated state instantly without destroying prior conversational context.
        </div>

        {/* Event List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {events.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No events recorded yet. Tap the mic to blurt an utterance!
            </div>
          ) : (
            events.map((evt, idx) => {
              const isPast = idx <= activeIndex;
              const isCurrent = idx === activeIndex;

              return (
                <div
                  key={evt.id}
                  onClick={() => onTimeTravelChange(idx)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-emerald-950/30 border-emerald-500/80 ring-1 ring-emerald-500/50 shadow-md shadow-emerald-500/10'
                      : isPast
                      ? 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800'
                      : 'bg-slate-900/40 border-slate-800/40 opacity-40 hover:opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono font-bold text-slate-400">
                        #{idx + 1}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                          evt.type === 'ADD_ITEM'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : evt.type === 'AMEND_QTY'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : evt.type === 'SUBSTITUTE_ITEM'
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                            : evt.type === 'REMOVE_ITEM'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        }`}
                      >
                        {evt.type}
                      </span>
                      {evt.hindiPhrase && (
                        <span className="text-[10px] font-medium bg-orange-500/10 text-orange-300 border border-orange-500/20 px-1 rounded">
                          Hinglish: {evt.hindiPhrase}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">
                      {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">
                      {evt.normalizedName}
                    </span>
                    <span className="font-mono text-slate-300 font-semibold">
                      {evt.type === 'AMEND_QTY' ? (
                        <span className="text-amber-300">
                          {evt.previousQty} ➔ {evt.quantity} {evt.unit}
                        </span>
                      ) : (
                        <span>
                          {evt.quantity} {evt.unit}
                        </span>
                      )}
                    </span>
                  </div>

                  {evt.sourceUtterance && (
                    <div className="mt-1.5 pt-1.5 border-t border-slate-700/40 text-[11px] text-slate-400 font-serif italic truncate">
                      "{evt.sourceUtterance}"
                    </div>
                  )}

                  {evt.notes && (
                    <div className="mt-1 text-[10px] text-amber-300/80 font-medium">
                      ↳ {evt.notes}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <button
            onClick={onClearHistory}
            className="text-xs font-semibold text-rose-400 hover:text-rose-300 transition"
          >
            Clear Event Stream
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
