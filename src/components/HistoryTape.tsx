import React from 'react';
import { HistoryItem } from '../types';
import { Trash2, X, Download, CornerDownLeft, Sparkles, Clock } from 'lucide-react';

interface HistoryTapeProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onSelectExpression: (expr: string) => void;
  onSelectResult: (res: string) => void;
  onClearHistory: () => void;
  onExplainAI: (expr: string) => void;
}

export const HistoryTape: React.FC<HistoryTapeProps> = ({
  isOpen,
  onClose,
  history,
  onSelectExpression,
  onSelectResult,
  onClearHistory,
  onExplainAI,
}) => {
  if (!isOpen) return null;

  const handleExport = () => {
    const lines = history.map(
      (h) => `[${new Date(h.timestamp).toLocaleTimeString()}] (${h.angleMode}) ${h.expression} = ${h.result}`
    );
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `calc-history-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      id="history-tape-drawer"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end transition-opacity"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-slate-950 border-l border-slate-800 h-full p-5 flex flex-col justify-between shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-slate-100 text-base">Calculation History</h3>
            <span className="text-xs bg-slate-900 text-slate-400 px-2 py-0.5 rounded-full border border-slate-800">
              {history.length}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto py-3 flex flex-col gap-2.5 my-2 pr-1">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center text-slate-500 gap-2">
              <Clock className="w-8 h-8 stroke-1 text-slate-600" />
              <p className="text-xs">No calculations logged yet.</p>
              <p className="text-[11px] text-slate-600">Calculations will be saved automatically as you work.</p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-all flex flex-col gap-1.5 group"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-mono uppercase px-1 rounded bg-slate-950 border border-slate-800">
                    {item.angleMode}
                  </span>
                  <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
                </div>

                {/* Expression */}
                <div
                  onClick={() => onSelectExpression(item.expression)}
                  className="font-mono text-xs text-slate-300 hover:text-cyan-300 cursor-pointer break-all text-right pt-1"
                  title="Click to load expression"
                >
                  {item.expression}
                </div>

                {/* Result */}
                <div
                  onClick={() => onSelectResult(item.result)}
                  className="font-mono text-base font-bold text-cyan-300 hover:text-cyan-200 cursor-pointer break-all text-right"
                  title="Click to insert result"
                >
                  = {item.result}
                </div>

                {/* Hover Actions */}
                <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 mt-1">
                  <button
                    onClick={() => onExplainAI(item.expression)}
                    className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>AI Steps</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onSelectExpression(item.expression)}
                      className="flex items-center gap-0.5 text-[11px] text-slate-400 hover:text-cyan-400"
                    >
                      <CornerDownLeft className="w-3 h-3" />
                      <span>Recall</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        {history.length > 0 && (
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
            <button
              onClick={onClearHistory}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>

            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export TXT</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
