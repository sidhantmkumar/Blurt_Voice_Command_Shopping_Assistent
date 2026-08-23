import React from 'react';
import { Mic, MicOff, Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ThumbMicProps {
  isListening: boolean;
  onToggle: () => void;
  interimTranscript?: string;
  hasSpeechSupport: boolean;
}

export const ThumbMic: React.FC<ThumbMicProps> = ({
  isListening,
  onToggle,
  interimTranscript,
  hasSpeechSupport,
}) => {
  return (
    <div className="flex flex-col items-center justify-center relative">
      {/* Live Interim Transcript Bubble */}
      <AnimatePresence>
        {isListening && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: -8, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="absolute bottom-full mb-3 px-4 py-2 bg-slate-900/95 border border-emerald-500/50 rounded-2xl shadow-xl shadow-emerald-500/10 text-xs text-slate-100 font-medium max-w-xs sm:max-w-md text-center backdrop-blur-md z-20 pointer-events-none"
          >
            <div className="flex items-center justify-center gap-1.5 text-emerald-400 font-bold mb-0.5 text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
              <span>Listening Live...</span>
            </div>
            <p className="font-serif italic text-slate-200">
              {interimTranscript ? `"${interimTranscript}"` : "Go ahead, blurt your list..."}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Mic Button with Pulsing Wave Rings */}
      <div className="relative flex items-center justify-center">
        {isListening && (
          <>
            <span className="absolute w-20 h-20 rounded-full bg-emerald-500/20 animate-ping pointer-events-none" />
            <span className="absolute w-28 h-28 rounded-full bg-emerald-500/10 animate-pulse pointer-events-none" />
          </>
        )}

        <button
          onClick={onToggle}
          aria-label={isListening ? 'Stop listening' : 'Start voice input'}
          className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-95 ${
            isListening
              ? 'bg-gradient-to-tr from-rose-500 to-red-600 text-white shadow-red-500/40 ring-4 ring-red-500/30'
              : 'bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-emerald-500/30 hover:scale-105 hover:shadow-emerald-500/50'
          }`}
        >
          {isListening ? (
            <Radio className="w-7 h-7 animate-pulse text-white" />
          ) : (
            <Mic className="w-7 h-7 text-slate-950 stroke-[2.5]" />
          )}
        </button>
      </div>

      <div className="mt-1.5 text-center">
        <span className="text-[11px] font-bold tracking-wider uppercase text-slate-400">
          {isListening ? 'Tap to Commit' : 'Tap & Blurt'}
        </span>
      </div>
    </div>
  );
};
