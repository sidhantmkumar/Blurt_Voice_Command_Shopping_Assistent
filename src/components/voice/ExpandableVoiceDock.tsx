import React, { useState } from 'react';
import { Mic, Radio, Send, ChevronUp, ChevronDown, Sparkles, Keyboard, Minimize2, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrySayingStrip } from './TrySayingStrip';

interface ExpandableVoiceDockProps {
  isListening: boolean;
  onToggleMic: () => void;
  interimTranscript?: string;
  hasSpeechSupport: boolean;
  onProcessUtterance: (text: string) => void;
}

export const ExpandableVoiceDock: React.FC<ExpandableVoiceDockProps> = ({
  isListening,
  onToggleMic,
  interimTranscript,
  hasSpeechSupport,
  onProcessUtterance,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputText, setInputText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onProcessUtterance(inputText.trim());
    setInputText('');
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 px-3 pb-3 pointer-events-none flex flex-col items-center">
      {/* Live Interim Floating Bubble when listening */}
      <AnimatePresence>
        {isListening && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: -6, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="mb-2 px-4 py-2 bg-slate-900/95 border border-emerald-500/50 rounded-2xl shadow-xl shadow-emerald-500/10 text-xs text-slate-100 font-medium max-w-sm sm:max-w-md text-center backdrop-blur-md pointer-events-auto"
          >
            <div className="flex items-center justify-center gap-1.5 text-emerald-400 font-bold mb-0.5 text-[10px] uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
              <span>Listening Live...</span>
            </div>
            <p className="font-serif italic text-slate-200 text-xs">
              {interimTranscript ? `"${interimTranscript}"` : "Speak freely, e.g. 'doodh dahi bread ande tamatar'..."}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Interactive Floating Dock Container */}
      <motion.div
        layout
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className={`pointer-events-auto w-full max-w-xl bg-slate-950/95 border border-slate-800 rounded-3xl shadow-2xl backdrop-blur-xl transition-all overflow-hidden ${
          isExpanded ? 'p-3.5 space-y-2.5' : 'p-2 shadow-emerald-500/5'
        }`}
      >
        {/* Expanded Content: Try Saying Pills + Header */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-800/80">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Voice Assistant Controls</span>
                </div>
                <button
                  onClick={() => setIsExpanded(false)}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900 text-slate-400 hover:text-slate-200 text-[11px] font-semibold border border-slate-800 transition"
                >
                  <ChevronDown className="w-3 h-3" />
                  <span>Collapse (Reduce)</span>
                </button>
              </div>

              {/* Try Saying Demo Strip */}
              <TrySayingStrip
                onSelectExample={(phrase) => {
                  onProcessUtterance(phrase);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Control Bar: Compact Input + Floating Thumb Mic + Size Toggle */}
        <div className="flex items-center gap-2">
          {/* Expand / Reduce toggle button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Reduce mic dock size' : 'Expand full voice assistant'}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition shrink-0"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-slate-300" />
            ) : (
              <Sparkles className="w-4 h-4 text-amber-400" />
            )}
          </button>

          {/* Inline Quick Text Bar */}
          <form onSubmit={handleSubmit} className="flex-1 relative flex items-center min-w-0">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isExpanded
                  ? "Type ramble or Hindi e.g. '2L doodh, 500g paneer, ande, tamatar'..."
                  : "Say or type groceries e.g. 'doodh dahi bread ande'..."
              }
              className="w-full bg-slate-900/90 text-slate-100 placeholder-slate-500 text-xs pl-3 pr-8 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500 transition"
            />
            {inputText.trim() && (
              <button
                type="submit"
                className="absolute right-1 p-1 rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
              >
                <Send className="w-3 h-3 font-bold" />
              </button>
            )}
          </form>

          {/* Compact / Thumb Mic Button */}
          <div className="relative shrink-0 flex items-center justify-center">
            {isListening && (
              <span className="absolute w-12 h-12 rounded-full bg-emerald-500/25 animate-ping pointer-events-none" />
            )}
            <button
              onClick={onToggleMic}
              aria-label={isListening ? 'Stop listening' : 'Start voice input'}
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg transition-all active:scale-95 ${
                isListening
                  ? 'bg-gradient-to-tr from-rose-500 to-red-600 text-white shadow-red-500/40 ring-2 ring-red-400'
                  : 'bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-emerald-500/25 hover:scale-105'
              }`}
            >
              {isListening ? (
                <Radio className="w-5 h-5 animate-pulse text-white" />
              ) : (
                <Mic className="w-5 h-5 text-slate-950 stroke-[2.5]" />
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
