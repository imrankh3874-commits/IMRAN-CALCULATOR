import React, { useState } from 'react';
import { Copy, Check, Sparkles, Delete, RotateCcw, HelpCircle } from 'lucide-react';
import { AngleMode, NotationMode } from '../types';

interface DisplayProps {
  expression: string;
  result: string | null;
  fraction?: string;
  error?: string;
  angleMode: AngleMode;
  is2nd: boolean;
  isHyp: boolean;
  memory: number;
  notation: NotationMode;
  setNotation: (mode: NotationMode) => void;
  onClear: () => void;
  onBackspace: () => void;
  onExplainAI: () => void;
  onInsertText: (text: string) => void;
}

export const Display: React.FC<DisplayProps> = ({
  expression,
  result,
  fraction,
  error,
  angleMode,
  is2nd,
  isHyp,
  memory,
  notation,
  setNotation,
  onClear,
  onBackspace,
  onExplainAI,
  onInsertText,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const textToCopy = result && result !== 'Error' ? result : expression;
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      id="calculator-display-container"
      className="relative rounded-2xl bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-4 sm:p-5 border border-slate-800/90 shadow-2xl shadow-black/60 overflow-hidden flex flex-col justify-between"
    >
      {/* Subtle background glow effect */}
      <div className="absolute top-0 right-1/4 w-48 h-24 bg-cyan-500/10 blur-3xl pointer-events-none -z-0" />
      <div className="absolute bottom-0 left-1/4 w-48 h-24 bg-indigo-500/10 blur-3xl pointer-events-none -z-0" />

      {/* Top Status Bar & Indicators */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 pb-2.5 mb-3 text-xs">
        {/* Status Badges */}
        <div className="flex items-center gap-1.5 font-mono text-[11px]">
          <span className="px-2 py-0.5 rounded bg-cyan-950/70 border border-cyan-500/30 text-cyan-400 font-bold uppercase tracking-wider">
            {angleMode}
          </span>
          {is2nd && (
            <span className="px-1.5 py-0.5 rounded bg-amber-950/60 border border-amber-500/30 text-amber-400 font-bold text-[10px]">
              2nd
            </span>
          )}
          {isHyp && (
            <span className="px-1.5 py-0.5 rounded bg-purple-950/60 border border-purple-500/30 text-purple-400 font-bold text-[10px]">
              HYP
            </span>
          )}
          {memory !== 0 && (
            <span
              className="px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 font-semibold cursor-pointer text-[10px]"
              title={`Memory: ${memory}`}
              onClick={() => onInsertText(memory.toString())}
            >
              M: {memory}
            </span>
          )}
        </div>

        {/* Notation selector & Quick Toolbar */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center bg-slate-900 rounded-md p-0.5 border border-slate-800 text-[10px]">
            {(['normal', 'sci', 'eng'] as NotationMode[]).map((n) => (
              <button
                key={n}
                id={`notation-${n}`}
                onClick={() => setNotation(n)}
                className={`px-1.5 py-0.5 rounded font-mono uppercase transition-colors ${
                  notation === n
                    ? 'bg-cyan-600 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          {/* Copy Button */}
          <button
            id="copy-result-btn"
            onClick={handleCopy}
            title="Copy value"
            className="p-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {/* Explain with AI Button */}
          <button
            id="explain-ai-quick-btn"
            onClick={onExplainAI}
            title="Explain steps with Gemini AI"
            className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-gradient-to-r from-indigo-600/80 to-cyan-600/80 hover:from-indigo-500 hover:to-cyan-500 text-white font-medium text-[11px] shadow-sm transition-all"
          >
            <Sparkles className="w-3 h-3 text-cyan-200 animate-pulse" />
            <span>AI Steps</span>
          </button>
        </div>
      </div>

      {/* Main Mathematical Expression Screen */}
      <div className="relative z-10 min-h-[50px] flex flex-col justify-end text-right px-1">
        {/* Expression Tape / Input */}
        <div
          id="calculator-expression-text"
          className="font-mono text-base sm:text-lg text-slate-300 tracking-wide break-all select-all font-light min-h-[28px] overflow-x-auto whitespace-pre-wrap leading-relaxed"
        >
          {expression || <span className="text-slate-600 select-none">0</span>}
        </div>

        {/* Live Result / Error Output */}
        <div className="flex items-baseline justify-between mt-1 pt-1 gap-3">
          {/* Fraction Representation Pill (if rational) */}
          <div>
            {fraction && (
              <button
                id="fraction-pill-btn"
                onClick={() => onInsertText(fraction)}
                title="Click to insert fraction"
                className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/20 px-2 py-0.5 rounded-md transition-colors"
              >
                <span>= {fraction}</span>
              </button>
            )}
            {error && (
              <span className="text-xs font-mono text-rose-400 bg-rose-950/40 border border-rose-500/30 px-2 py-0.5 rounded-md">
                {error}
              </span>
            )}
          </div>

          {/* Large Result Display */}
          <div
            id="calculator-result-text"
            className={`font-mono text-2xl sm:text-3xl font-semibold tracking-tight break-all ${
              error ? 'text-rose-400' : 'text-cyan-300 drop-shadow-[0_0_12px_rgba(6,182,212,0.35)]'
            }`}
          >
            {result !== null ? result : '= 0'}
          </div>
        </div>
      </div>

      {/* Action shortcuts bottom strip */}
      <div className="relative z-10 flex items-center justify-between mt-3 pt-2.5 border-t border-slate-800/60 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <button
            id="clear-display-btn"
            onClick={onClear}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 hover:text-rose-100 border border-rose-500/30 text-xs font-semibold transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>AC</span>
          </button>
          <button
            id="backspace-btn"
            onClick={onBackspace}
            className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-slate-100 border border-slate-800 text-xs font-medium transition-colors"
            title="Backspace (Delete last character)"
          >
            <Delete className="w-3.5 h-3.5 text-slate-400" />
            <span>DEL</span>
          </button>
        </div>

        <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
          <HelpCircle className="w-3 h-3 text-slate-500" />
          <span>Keyboard enabled: 0-9, +, -, *, /, =, Enter, Backspace</span>
        </div>
      </div>
    </div>
  );
};
