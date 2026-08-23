import React from 'react';
import { Sparkles } from 'lucide-react';

interface TrySayingStripProps {
  onSelectExample: (utterance: string) => void;
}

export const DEMO_EXAMPLES = [
  {
    title: 'Self-Correction + Hinglish',
    phrase: 'two loaves of bread — actually make that one — and dahi bhi le lena',
    tag: '⚡ Self-Correct',
  },
  {
    title: 'Continuous Multi-Item Blurt',
    phrase: 'doodh dahi bread ande tamatar pyaaz aloo adrak lahsun',
    tag: '🛒 8 Items Blurt',
  },
  {
    title: 'Indian Price Filter',
    phrase: 'Find fresh snacks under ₹50',
    tag: '🔍 Under ₹50',
  },
];

export const TrySayingStrip: React.FC<TrySayingStripProps> = ({ onSelectExample }) => {
  return (
    <div className="w-full max-w-xl mx-auto px-1">
      <div className="flex items-center gap-1.5 justify-center mb-1 text-[11px] text-slate-400 font-medium">
        <Sparkles className="w-3 h-3 text-amber-400" />
        <span>Try saying (or tap to test parser instantly):</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {DEMO_EXAMPLES.map((ex, i) => (
          <button
            key={i}
            onClick={() => onSelectExample(ex.phrase)}
            className="group flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-left text-xs transition shadow-sm hover:shadow-md"
          >
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-slate-800 text-emerald-400 border border-slate-700/80 group-hover:border-emerald-500/40">
              {ex.tag}
            </span>
            <span className="text-slate-300 font-serif italic text-[11px] group-hover:text-white truncate max-w-[190px] sm:max-w-[240px]">
              "{ex.phrase}"
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
