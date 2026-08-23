import React, { useState } from 'react';
import { Send, CornerDownLeft, Keyboard } from 'lucide-react';

interface TextInputFallbackProps {
  onSubmitText: (text: string) => void;
  placeholder?: string;
}

export const TextInputFallback: React.FC<TextInputFallbackProps> = ({
  onSubmitText,
  placeholder = 'Type messy utterance e.g. "2 loaves of bread, actually make that 1, and dahi"...',
}) => {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    onSubmitText(value.trim());
    setValue('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative w-full max-w-xl mx-auto flex items-center"
    >
      <div className="absolute left-3 text-slate-500 pointer-events-none">
        <Keyboard className="w-4 h-4" />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-slate-900/90 text-slate-100 placeholder-slate-500 text-xs sm:text-sm pl-9 pr-12 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 shadow-inner transition"
      />
      <button
        type="submit"
        disabled={!value.trim()}
        className="absolute right-1.5 p-1.5 rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 disabled:opacity-30 disabled:hover:bg-emerald-500 transition shadow-sm font-bold"
      >
        <Send className="w-3.5 h-3.5" />
      </button>
    </form>
  );
};
