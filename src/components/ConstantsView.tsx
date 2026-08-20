import React, { useState } from 'react';
import { Search, Calculator, Copy, Check } from 'lucide-react';
import { SCIENTIFIC_CONSTANTS } from '../utils/constants';
import { ScientificConstant } from '../types';

interface ConstantsViewProps {
  onInsertConstant: (symbolOrVal: string) => void;
}

export const ConstantsView: React.FC<ConstantsViewProps> = ({ onInsertConstant }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [copiedSymbol, setCopiedSymbol] = useState<string | null>(null);

  const categories = ['All', 'Physics', 'Math', 'Chemistry', 'Astronomy'];

  const filtered = SCIENTIFIC_CONSTANTS.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.symbol.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = category === 'All' || c.category === category;
    return matchesSearch && matchesCat;
  });

  const handleCopy = (c: ScientificConstant) => {
    navigator.clipboard.writeText(c.value.toString());
    setCopiedSymbol(c.symbol);
    setTimeout(() => setCopiedSymbol(null), 2000);
  };

  return (
    <div id="constants-view-container" className="w-full flex flex-col gap-4">
      {/* Search and Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search constants (π, c, G, h)..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                category === cat
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Constants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((c) => (
          <div
            key={c.symbol}
            className="rounded-2xl bg-slate-950 p-4 border border-slate-800/90 hover:border-slate-700 transition-all flex flex-col justify-between gap-3 shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-lg font-bold text-amber-300 bg-amber-950/40 border border-amber-500/20 px-2 py-0.5 rounded-lg">
                  {c.symbol}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  {c.category}
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-100 mt-2">{c.name}</h4>
              <p className="text-xs text-slate-400 mt-0.5">{c.description}</p>

              <div className="mt-2.5 p-2 rounded-lg bg-slate-900 border border-slate-800 font-mono text-xs text-cyan-300 font-semibold break-all flex items-center justify-between">
                <span>{c.value.toExponential ? (Math.abs(c.value) < 0.01 || Math.abs(c.value) > 10000 ? c.value.toExponential(6) : c.value) : c.value}</span>
                {c.unit && <span className="text-[11px] text-slate-400 font-normal ml-2">{c.unit}</span>}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => handleCopy(c)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-medium transition-colors"
              >
                {copiedSymbol === c.symbol ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Copy</span>
              </button>
              <button
                onClick={() => onInsertConstant(c.symbol === 'π' ? 'π' : c.symbol === 'e' ? 'e' : c.value.toString())}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-xs"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Insert</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
