import React from 'react';
import {
  Calculator,
  Brain,
  TrendingUp,
  ArrowLeftRight,
  Bookmark,
  Volume2,
  VolumeX,
  History,
  Sparkles,
} from 'lucide-react';
import { ActiveTab, AngleMode } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  angleMode: AngleMode;
  setAngleMode: (mode: AngleMode) => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  onToggleHistory: () => void;
  historyCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  angleMode,
  setAngleMode,
  isMuted,
  setIsMuted,
  onToggleHistory,
  historyCount,
}) => {
  const tabs = [
    { id: 'calculator', label: 'Calculator', icon: Calculator },
    { id: 'assistant', label: 'AI Math Solver', icon: Brain, badge: 'AI' },
    { id: 'grapher', label: '2D Grapher', icon: TrendingUp },
    { id: 'converter', label: 'Converter', icon: ArrowLeftRight },
    { id: 'constants', label: 'Constants', icon: Bookmark },
  ];

  return (
    <header className="w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-30 px-3 py-2.5 sm:px-6 sm:py-3 transition-all">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 via-indigo-600 to-violet-600 p-[1.5px] shadow-md shadow-cyan-950/40">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Calculator className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-semibold text-slate-100 text-base sm:text-lg tracking-tight">
                AI Scientific Calculator
              </h1>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Sparkles className="w-2.5 h-2.5" /> Pro
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Precision arithmetic · Scientific functions · Gemini AI solver
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800/80 order-3 sm:order-2 w-full sm:w-auto overflow-x-auto">
          {tabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                id={`tab-${t.id}`}
                onClick={() => setActiveTab(t.id as ActiveTab)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm shadow-cyan-900/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                {t.badge && (
                  <span
                    className={`text-[9px] font-bold px-1 rounded ${
                      isActive ? 'bg-white/20 text-white' : 'bg-cyan-500/20 text-cyan-300'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Controls: Angle Mode, Sound, History */}
        <div className="flex items-center gap-2 order-2 sm:order-3">
          {/* Angle Mode Selector */}
          <div className="flex items-center bg-slate-950 rounded-lg p-0.5 border border-slate-800">
            {(['deg', 'rad', 'grad'] as AngleMode[]).map((mode) => (
              <button
                key={mode}
                id={`angle-mode-${mode}`}
                onClick={() => setAngleMode(mode)}
                className={`px-2 py-1 text-[11px] font-semibold rounded uppercase transition-colors ${
                  angleMode === mode
                    ? 'bg-slate-800 text-cyan-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Sound Toggle */}
          <button
            id="sound-toggle-btn"
            onClick={() => setIsMuted(!isMuted)}
            title={isMuted ? 'Unmute key sounds' : 'Mute key sounds'}
            className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>

          {/* History Button */}
          <button
            id="history-toggle-btn"
            onClick={onToggleHistory}
            className="relative flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-medium transition-colors"
          >
            <History className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Tape</span>
            {historyCount > 0 && (
              <span className="min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold px-1">
                {historyCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
