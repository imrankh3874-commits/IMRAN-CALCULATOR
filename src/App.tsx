import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { Display } from './components/Display';
import { Keypad } from './components/Keypad';
import { AiAssistant } from './components/AiAssistant';
import { GraphPlotter } from './components/GraphPlotter';
import { UnitConverter } from './components/UnitConverter';
import { ConstantsView } from './components/ConstantsView';
import { HistoryTape } from './components/HistoryTape';
import { evaluateExpression } from './utils/calculatorEngine';
import { sound } from './utils/sound';
import { ActiveTab, AngleMode, HistoryItem, NotationMode } from './types';

export default function App() {
  // Navigation & UI State
  const [activeTab, setActiveTab] = useState<ActiveTab>('calculator');
  const [angleMode, setAngleMode] = useState<AngleMode>('deg');
  const [notation, setNotation] = useState<NotationMode>('normal');
  const [is2nd, setIs2nd] = useState(false);
  const [isHyp, setIsHyp] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Calculator Data State
  const [expression, setExpression] = useState<string>('');
  const [calculatedResult, setCalculatedResult] = useState<string | null>(null);
  const [fractionResult, setFractionResult] = useState<string | undefined>(undefined);
  const [calcError, setCalcError] = useState<string | undefined>(undefined);
  const [lastAns, setLastAns] = useState<string>('0');
  const [memory, setMemory] = useState<number>(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [aiPromptToSolve, setAiPromptToSolve] = useState<string | null>(null);

  // Load history & sound preference from local storage
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('calc_history');
      if (savedHistory) setHistory(JSON.parse(savedHistory));
      const savedMem = localStorage.getItem('calc_memory');
      if (savedMem) setMemory(parseFloat(savedMem) || 0);
      const savedAngle = localStorage.getItem('calc_angle_mode') as AngleMode;
      if (savedAngle) setAngleMode(savedAngle);
    } catch {
      // ignore
    }
  }, []);

  // Save history on changes
  useEffect(() => {
    try {
      localStorage.setItem('calc_history', JSON.stringify(history.slice(0, 50)));
      localStorage.setItem('calc_memory', memory.toString());
      localStorage.setItem('calc_angle_mode', angleMode);
    } catch {
      // ignore
    }
  }, [history, memory, angleMode]);

  // Sync sound mute
  useEffect(() => {
    sound.setMuted(isMuted);
  }, [isMuted]);

  // Live calculation update as expression changes
  const runEvaluation = useCallback(
    (expr: string, isFinal = false) => {
      if (!expr || expr.trim() === '') {
        setCalculatedResult(null);
        setFractionResult(undefined);
        setCalcError(undefined);
        return;
      }

      const res = evaluateExpression(expr, angleMode, notation);
      if (res.success && res.formatted) {
        setCalculatedResult(res.formatted);
        setFractionResult(res.fraction);
        setCalcError(undefined);

        if (isFinal && res.value !== null) {
          setLastAns(res.formatted);
          const newItem: HistoryItem = {
            id: Date.now().toString(),
            expression: expr,
            result: res.formatted,
            timestamp: Date.now(),
            angleMode,
          };
          setHistory((prev) => [newItem, ...prev]);
        }
      } else {
        if (isFinal) {
          setCalculatedResult('Error');
          setCalcError(res.error || 'Invalid Expression');
        } else {
          // In live preview, ignore incomplete expression errors
          setCalcError(undefined);
        }
      }
    },
    [angleMode, notation]
  );

  // Live evaluation effect
  useEffect(() => {
    runEvaluation(expression, false);
  }, [expression, angleMode, notation, runEvaluation]);

  // Keypad actions
  const handleInput = (char: string) => {
    setExpression((prev) => (prev === '0' && char !== '.' ? char : prev + char));
  };

  const handleOperator = (op: string) => {
    setExpression((prev) => {
      if (!prev && calculatedResult && calculatedResult !== 'Error') {
        return calculatedResult + op;
      }
      return prev + op;
    });
  };

  const handleFunction = (fn: string) => {
    setExpression((prev) => prev + fn);
  };

  const handleCalculate = () => {
    if (!expression || expression.trim() === '') return;
    runEvaluation(expression, true);
  };

  const handleClear = () => {
    setExpression('');
    setCalculatedResult(null);
    setFractionResult(undefined);
    setCalcError(undefined);
  };

  const handleBackspace = () => {
    setExpression((prev) => {
      if (prev.length <= 1) return '';
      // Check if deleting a multi-char token like 'sin(' or 'sqrt('
      const tokens = ['sinh(', 'cosh(', 'tanh(', 'asinh(', 'acosh(', 'atanh(', 'sin(', 'cos(', 'tan(', 'asin(', 'acos(', 'atan(', 'sqrt(', 'cbrt(', 'nthRoot(', 'log10(', 'ln(', 'abs(', ' mod '];
      for (const t of tokens) {
        if (prev.endsWith(t)) {
          return prev.slice(0, -t.length);
        }
      }
      return prev.slice(0, -1);
    });
  };

  const handleToggleSign = () => {
    setExpression((prev) => {
      if (!prev) return '-';
      if (prev.startsWith('-(') && prev.endsWith(')')) {
        return prev.slice(2, -1);
      }
      return `-(${prev})`;
    });
  };

  const handleInsertConstant = (symbol: string) => {
    setExpression((prev) => prev + symbol);
  };

  const handleAns = () => {
    setExpression((prev) => prev + lastAns);
  };

  const handleMemory = (action: 'MC' | 'MR' | 'M+' | 'M-' | 'MS') => {
    const currentVal = parseFloat(calculatedResult?.replace(/,/g, '') || expression || '0') || 0;
    if (action === 'MC') {
      setMemory(0);
    } else if (action === 'MR') {
      handleInput(memory.toString());
    } else if (action === 'M+') {
      setMemory((prev) => prev + currentVal);
    } else if (action === 'M-') {
      setMemory((prev) => prev - currentVal);
    } else if (action === 'MS') {
      setMemory(currentVal);
    }
  };

  const handleExplainAI = (exprToExplain?: string) => {
    const target = exprToExplain || expression || calculatedResult || '0';
    setAiPromptToSolve(target);
    setActiveTab('assistant');
  };

  const handleApplyExpressionFromAnywhere = (expr: string) => {
    setExpression(expr);
    setActiveTab('calculator');
    runEvaluation(expr, true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Header & Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        angleMode={angleMode}
        setAngleMode={setAngleMode}
        isMuted={isMuted}
        setIsMuted={setIsMuted}
        onToggleHistory={() => setIsHistoryOpen(true)}
        historyCount={history.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-3 sm:p-6 flex flex-col">
        {activeTab === 'calculator' && (
          <div className="w-full max-w-2xl mx-auto flex flex-col gap-4">
            {/* Display Screen */}
            <Display
              expression={expression}
              result={calculatedResult}
              fraction={fractionResult}
              error={calcError}
              angleMode={angleMode}
              is2nd={is2nd}
              isHyp={isHyp}
              memory={memory}
              notation={notation}
              setNotation={setNotation}
              onClear={handleClear}
              onBackspace={handleBackspace}
              onExplainAI={() => handleExplainAI()}
              onInsertText={(txt) => setExpression((prev) => prev + txt)}
            />

            {/* Tactile Keypad */}
            <div className="p-3 sm:p-4 rounded-3xl bg-slate-950/70 border border-slate-800/80 shadow-2xl shadow-black/80 backdrop-blur-sm">
              <Keypad
                onInput={handleInput}
                onOperator={handleOperator}
                onFunction={handleFunction}
                onCalculate={handleCalculate}
                onClear={handleClear}
                onBackspace={handleBackspace}
                onToggleSign={handleToggleSign}
                is2nd={is2nd}
                setIs2nd={setIs2nd}
                isHyp={isHyp}
                setIsHyp={setIsHyp}
                onMemory={handleMemory}
                onAns={handleAns}
                onInsertConstant={handleInsertConstant}
              />
            </div>
          </div>
        )}

        {activeTab === 'assistant' && (
          <div className="w-full max-w-4xl mx-auto">
            <AiAssistant
              currentExpression={expression}
              currentResult={calculatedResult}
              angleMode={angleMode}
              onApplyExpression={handleApplyExpressionFromAnywhere}
              onRequestSolve={aiPromptToSolve}
            />
          </div>
        )}

        {activeTab === 'grapher' && (
          <div className="w-full max-w-4xl mx-auto">
            <GraphPlotter
              initialFunction={expression.includes('x') ? expression : 'sin(x)'}
              onInsertToCalculator={handleApplyExpressionFromAnywhere}
            />
          </div>
        )}

        {activeTab === 'converter' && (
          <div className="w-full max-w-4xl mx-auto">
            <UnitConverter onInsertToCalculator={handleApplyExpressionFromAnywhere} />
          </div>
        )}

        {activeTab === 'constants' && (
          <div className="w-full max-w-5xl mx-auto">
            <ConstantsView onInsertConstant={(c) => handleApplyExpressionFromAnywhere(expression + c)} />
          </div>
        )}
      </main>

      {/* History Drawer */}
      <HistoryTape
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectExpression={(expr) => {
          setExpression(expr);
          setIsHistoryOpen(false);
          setActiveTab('calculator');
        }}
        onSelectResult={(res) => {
          setExpression((prev) => prev + res);
          setIsHistoryOpen(false);
          setActiveTab('calculator');
        }}
        onClearHistory={() => setHistory([])}
        onExplainAI={(expr) => {
          setIsHistoryOpen(false);
          handleExplainAI(expr);
        }}
      />
    </div>
  );
}
