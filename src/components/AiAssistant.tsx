import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Loader2,
  CheckCircle2,
  ArrowRight,
  Calculator,
  BookOpen,
  HelpCircle,
  Lightbulb,
  Copy,
  Check,
  Search,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AISolveResult, FormulaItem } from '../types';
import { PRESET_FORMULAS } from '../utils/constants';

interface AiAssistantProps {
  currentExpression: string;
  currentResult: string | null;
  angleMode: string;
  onApplyExpression: (expr: string) => void;
  onRequestSolve?: string | null;
}

export const AiAssistant: React.FC<AiAssistantProps> = ({
  currentExpression,
  currentResult,
  angleMode,
  onApplyExpression,
  onRequestSolve,
}) => {
  const [subTab, setSubTab] = useState<'solver' | 'formulas'>('solver');
  const [promptInput, setPromptInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [solveResult, setSolveResult] = useState<AISolveResult | null>(null);
  const [copiedExpr, setCopiedExpr] = useState(false);

  // Formulas state
  const [formulas, setFormulas] = useState<FormulaItem[]>(PRESET_FORMULAS);
  const [formulaSearch, setFormulaSearch] = useState('');
  const [formulaTopicInput, setFormulaTopicInput] = useState('');
  const [isGeneratingFormula, setIsGeneratingFormula] = useState(false);
  const [activeFormulaParams, setActiveFormulaParams] = useState<{ [key: string]: { [varName: string]: number } }>({});

  // Trigger solve if requested from parent
  useEffect(() => {
    if (onRequestSolve) {
      setPromptInput(onRequestSolve);
      handleSolve(onRequestSolve);
    }
  }, [onRequestSolve]);

  const handleSolve = async (overridePrompt?: string) => {
    const textToSolve = overridePrompt || promptInput || currentExpression;
    if (!textToSolve || textToSolve.trim() === '') {
      setError('Please enter a mathematical expression or word problem.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/gemini/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSolve,
          expression: currentExpression,
          currentResult,
          angleUnit: angleMode,
          mode: textToSolve.includes('?') || textToSolve.length > 25 ? 'solve_word_problem' : 'explain',
        }),
      });

      const json = await res.json();
      if (json.success && json.data) {
        setSolveResult(json.data);
        try {
          confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
        } catch {
          // ignore
        }
      } else {
        throw new Error(json.error || 'Failed to solve expression.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while connecting to AI.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateCustomFormulas = async () => {
    if (!formulaTopicInput.trim()) return;
    setIsGeneratingFormula(true);
    setError(null);
    try {
      const res = await fetch('/api/gemini/formula', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: formulaTopicInput }),
      });
      const json = await res.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        setFormulas((prev) => [...json.data, ...prev]);
        setFormulaTopicInput('');
      } else {
        throw new Error(json.error || 'Failed to generate formulas.');
      }
    } catch (err: any) {
      setError(err.message || 'Could not generate custom formulas.');
    } finally {
      setIsGeneratingFormula(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedExpr(true);
    setTimeout(() => setCopiedExpr(false), 2000);
  };

  const handleFormulaVarChange = (formulaName: string, varSymbol: string, val: number) => {
    setActiveFormulaParams((prev) => ({
      ...prev,
      [formulaName]: {
        ...(prev[formulaName] || {}),
        [varSymbol]: val,
      },
    }));
  };

  const getComputedFormulaExpression = (f: FormulaItem): string => {
    let expr = f.calculatorTemplate;
    const currentVars = activeFormulaParams[f.name] || {};
    f.variables.forEach((v) => {
      const val = currentVars[v.symbol] !== undefined ? currentVars[v.symbol] : v.defaultValue;
      // replace variable references
      const regex = new RegExp(`\\b${v.symbol}\\b`, 'g');
      expr = expr.replace(regex, val.toString());
    });
    return expr;
  };

  const filteredFormulas = formulas.filter(
    (f) =>
      f.name.toLowerCase().includes(formulaSearch.toLowerCase()) ||
      f.description.toLowerCase().includes(formulaSearch.toLowerCase()) ||
      (f.category && f.category.toLowerCase().includes(formulaSearch.toLowerCase()))
  );

  return (
    <div id="ai-assistant-container" className="w-full flex flex-col gap-4">
      {/* Sub tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            id="subtab-ai-solver"
            onClick={() => setSubTab('solver')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              subTab === 'solver'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Math Explainer & Word Problem Solver</span>
          </button>
          <button
            id="subtab-ai-formulas"
            onClick={() => setSubTab('formulas')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              subTab === 'formulas'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Smart Formulas</span>
          </button>
        </div>

        <span className="text-[11px] text-slate-500 hidden sm:inline-flex items-center gap-1">
          Powered by <span className="font-semibold text-slate-400">Gemini 3.7 Flash</span>
        </span>
      </div>

      {subTab === 'solver' && (
        <div className="flex flex-col gap-4">
          {/* Natural Language & Expression Input Box */}
          <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label htmlFor="ai-problem-input" className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <span>Ask any arithmetic question, expression, or word problem</span>
              </label>
              {currentExpression && (
                <button
                  onClick={() => setPromptInput(currentExpression)}
                  className="text-[11px] text-cyan-400 hover:text-cyan-300 underline underline-offset-2"
                >
                  Use current calculator: {currentExpression.slice(0, 20)}...
                </button>
              )}
            </div>

            <div className="relative">
              <textarea
                id="ai-problem-input"
                rows={3}
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    handleSolve();
                  }
                }}
                placeholder="e.g. 'A train travels 180 km in 2 hours 15 minutes, what is its average speed?' or 'Explain steps for (sin(45 deg) * sqrt(50)) + 3^4 / 2'"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 resize-none font-sans"
              />
            </div>

            {/* Quick Sample Prompts */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500 mr-1">Try:</span>
              {[
                'Find hypotenuse with sides 7 and 24',
                'Compound interest on $10,000 at 6% for 4 years',
                'Calculate 25% discount on $360 with 8% sales tax',
                'Solve 4x + 18 = 66',
              ].map((sample) => (
                <button
                  key={sample}
                  onClick={() => {
                    setPromptInput(sample);
                    handleSolve(sample);
                  }}
                  className="text-[11px] bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-cyan-300 px-2 py-1 rounded-md border border-slate-800 transition-colors"
                >
                  {sample}
                </button>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
              <span className="text-[10px] text-slate-500">Press Ctrl+Enter to solve</span>
              <button
                id="ai-solve-submit-btn"
                onClick={() => handleSolve()}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-cyan-950/50 disabled:opacity-50 transition-all"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing & Solving...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-cyan-200" />
                    <span>Solve & Explain Steps</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Error notice */}
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Solve Result Card */}
          {solveResult && (
            <div
              id="ai-solution-result-card"
              className="rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 p-4 sm:p-6 border border-cyan-500/30 shadow-2xl shadow-cyan-950/20 flex flex-col gap-4"
            >
              {/* Category & Primary Result Banner */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-800">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400 px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/20">
                    {solveResult.category || 'Arithmetic Solution'}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1.5 flex items-center gap-2">
                    <span>{solveResult.summaryAnswer}</span>
                  </h3>
                </div>

                {/* Apply to Calculator Action */}
                <div className="flex items-center gap-2">
                  <button
                    id="copy-ai-expr-btn"
                    onClick={() => handleCopy(solveResult.calculatorExpression)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-medium transition-colors"
                  >
                    {copiedExpr ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedExpr ? 'Copied' : 'Copy Expr'}</span>
                  </button>
                  <button
                    id="insert-ai-expr-btn"
                    onClick={() => onApplyExpression(solveResult.calculatorExpression)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-all"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    <span>Load in Calculator</span>
                  </button>
                </div>
              </div>

              {/* Calculator Expression Pill */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/90 font-mono text-xs text-slate-300 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Calculator Formula:</span>
                  <span className="text-cyan-300 font-semibold">{solveResult.calculatorExpression}</span>
                </div>
              </div>

              {/* Rules / Mathematical Principles Used */}
              {solveResult.rulesUsed && solveResult.rulesUsed.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400 font-medium">Principles:</span>
                  {solveResult.rulesUsed.map((rule, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-md bg-indigo-950/50 text-indigo-300 border border-indigo-500/20 text-[11px]"
                    >
                      {rule}
                    </span>
                  ))}
                </div>
              )}

              {/* Step-by-Step Breakdown */}
              <div className="flex flex-col gap-2.5 mt-2">
                <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Step-by-Step Arithmetic Resolution</span>
                </h4>

                <div className="flex flex-col gap-2.5">
                  {solveResult.steps.map((step) => (
                    <div
                      key={step.stepNumber}
                      className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-cyan-400">
                          Step {step.stepNumber}: {step.title}
                        </span>
                        {step.intermediateResult && (
                          <span className="font-mono text-emerald-400 text-[11px] bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/20">
                            = {step.intermediateResult}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{step.explanation}</p>
                      <div className="p-2 rounded-lg bg-slate-900/90 font-mono text-xs text-indigo-200 border border-slate-800">
                        {step.mathExpression}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Alternative forms */}
              {solveResult.alternativeForms && solveResult.alternativeForms.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/60 text-xs">
                  <span className="text-slate-400 font-medium mr-2">Alternative Forms:</span>
                  <div className="inline-flex flex-wrap gap-2 mt-1 font-mono text-slate-300">
                    {solveResult.alternativeForms.map((alt, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                        {alt}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Follow-up suggestions */}
              {solveResult.followUpSuggestions && solveResult.followUpSuggestions.length > 0 && (
                <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-800">
                  <span className="text-[11px] text-slate-400 font-medium">Follow-up variations to try:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {solveResult.followUpSuggestions.map((item, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setPromptInput(item);
                          handleSolve(item);
                        }}
                        className="flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 hover:text-cyan-200 border border-slate-800 transition-colors text-left"
                      >
                        <ArrowRight className="w-3 h-3 text-cyan-500" />
                        <span>{item}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {subTab === 'formulas' && (
        <div className="flex flex-col gap-4">
          {/* AI Custom Formula Generator */}
          <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 shadow-xl flex flex-col gap-3">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Generate Formulas with AI</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={formulaTopicInput}
                onChange={(e) => setFormulaTopicInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerateCustomFormulas()}
                placeholder="e.g. 'Quantum physics', 'Statistics & Variance', 'Fluid Dynamics', 'Financial ROI'"
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-sans"
              />
              <button
                onClick={handleGenerateCustomFormulas}
                disabled={isGeneratingFormula || !formulaTopicInput.trim()}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 transition-all"
              >
                {isGeneratingFormula ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={formulaSearch}
              onChange={(e) => setFormulaSearch(e.target.value)}
              placeholder="Search formulas by name or category..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Formula Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredFormulas.map((formula, idx) => {
              const computedExpr = getComputedFormulaExpression(formula);
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-slate-950 p-4 border border-slate-800/90 hover:border-slate-700 transition-all flex flex-col justify-between gap-3 shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-500/20">
                        {formula.category || 'Formula'}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-100 mt-1">{formula.name}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{formula.description}</p>

                    {/* Visual Formula Display */}
                    <div className="my-2.5 p-2 rounded-lg bg-slate-900 border border-slate-800 font-mono text-xs text-cyan-300 text-center font-medium">
                      {formula.formulaDisplay}
                    </div>

                    {/* Variable Inputs */}
                    <div className="flex flex-col gap-1.5 my-2">
                      {formula.variables.map((v) => {
                        const currentVal =
                          activeFormulaParams[formula.name]?.[v.symbol] !== undefined
                            ? activeFormulaParams[formula.name][v.symbol]
                            : v.defaultValue;

                        return (
                          <div key={v.symbol} className="flex items-center justify-between text-xs gap-2">
                            <span className="text-slate-400">
                              {v.label} <span className="font-mono text-cyan-400 font-semibold">({v.symbol})</span>:
                            </span>
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                value={currentVal}
                                onChange={(e) =>
                                  handleFormulaVarChange(formula.name, v.symbol, parseFloat(e.target.value) || 0)
                                }
                                className="w-20 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-right font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
                              />
                              {v.unit && <span className="text-[11px] text-slate-500 w-6">{v.unit}</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-400 truncate max-w-[180px]">
                      {computedExpr}
                    </span>
                    <button
                      onClick={() => onApplyExpression(computedExpr)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-all shrink-0"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>Calculate</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
