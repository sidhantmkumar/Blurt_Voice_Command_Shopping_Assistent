import React from 'react';
import { DisambiguationOption } from '../../types/events';
import { HelpCircle, X } from 'lucide-react';

interface DisambiguationStripProps {
  options: DisambiguationOption[];
  onSelectOption: (option: DisambiguationOption) => void;
  onDismiss: () => void;
}

export const DisambiguationStrip: React.FC<DisambiguationStripProps> = ({
  options,
  onSelectOption,
  onDismiss,
}) => {
  if (!options || options.length === 0) return null;

  return (
    <div className="w-full max-w-xl mx-auto p-3 bg-amber-950/40 border border-amber-500/40 rounded-2xl shadow-lg backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-200">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
          <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
          <span>Did you mean one of these specific varieties?</span>
        </div>
        <button
          onClick={onDismiss}
          className="text-slate-400 hover:text-slate-200 p-1"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {options.map((opt, i) => (
          <button
            key={i}
            onClick={() => onSelectOption(opt)}
            className="flex flex-col items-start p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-amber-500/30 hover:border-amber-400 text-left transition group shadow-sm"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-bold text-slate-100 group-hover:text-amber-200">
                {opt.item}
              </span>
              <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                ₹{opt.price}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 mt-0.5 leading-tight">
              {opt.reason}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
