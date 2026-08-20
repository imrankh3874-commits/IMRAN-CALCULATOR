import React, { useEffect } from 'react';
import { sound } from '../utils/sound';

interface KeypadProps {
  onInput: (val: string) => void;
  onOperator: (op: string) => void;
  onFunction: (fn: string) => void;
  onCalculate: () => void;
  onClear: () => void;
  onBackspace: () => void;
  onToggleSign: () => void;
  is2nd: boolean;
  setIs2nd: React.Dispatch<React.SetStateAction<boolean>>;
  isHyp: boolean;
  setIsHyp: React.Dispatch<React.SetStateAction<boolean>>;
  onMemory: (action: 'MC' | 'MR' | 'M+' | 'M-' | 'MS') => void;
  onAns: () => void;
  onInsertConstant: (symbol: string) => void;
}

export const Keypad: React.FC<KeypadProps> = ({
  onInput,
  onOperator,
  onFunction,
  onCalculate,
  onClear,
  onBackspace,
  onToggleSign,
  is2nd,
  setIs2nd,
  isHyp,
  setIsHyp,
  onMemory,
  onAns,
  onInsertConstant,
}) => {
  // Global Keyboard event listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input/textarea element
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        sound.playKeyClick();
        onInput(e.key);
      } else if (e.key === '.') {
        e.preventDefault();
        sound.playKeyClick();
        onInput('.');
      } else if (e.key === '+') {
        e.preventDefault();
        sound.playOperatorClick();
        onOperator('+');
      } else if (e.key === '-') {
        e.preventDefault();
        sound.playOperatorClick();
        onOperator('−');
      } else if (e.key === '*') {
        e.preventDefault();
        sound.playOperatorClick();
        onOperator('×');
      } else if (e.key === '/') {
        e.preventDefault();
        sound.playOperatorClick();
        onOperator('÷');
      } else if (e.key === '%') {
        e.preventDefault();
        sound.playOperatorClick();
        onOperator('%');
      } else if (e.key === '^') {
        e.preventDefault();
        sound.playOperatorClick();
        onOperator('^');
      } else if (e.key === '(' || e.key === ')') {
        e.preventDefault();
        sound.playOperatorClick();
        onInput(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        sound.playCalculateChime();
        onCalculate();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        sound.playKeyClick();
        onBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        sound.playKeyClick();
        onClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onInput, onOperator, onCalculate, onBackspace, onClear]);

  // Button handlers with tactile sound
  const handleDigit = (digit: string) => {
    sound.playKeyClick();
    onInput(digit);
  };

  const handleOp = (op: string) => {
    sound.playOperatorClick();
    onOperator(op);
  };

  const handleFn = (fn: string) => {
    sound.playOperatorClick();
    onFunction(fn);
  };

  const handleCalc = () => {
    sound.playCalculateChime();
    onCalculate();
  };

  return (
    <div id="calculator-keypad" className="w-full flex flex-col gap-2.5 select-none">
      {/* Memory & Quick Scientific Toolbar */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {(['MC', 'MR', 'M+', 'M-', 'MS'] as const).map((m) => (
          <button
            key={m}
            id={`mem-btn-${m}`}
            onClick={() => {
              sound.playKeyClick();
              onMemory(m);
            }}
            className="py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 text-xs font-mono font-medium transition-all active:scale-95 shadow-xs"
          >
            {m}
          </button>
        ))}
      </div>

      {/* Scientific Function Grid (Top Half) */}
      <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 sm:gap-2 text-xs font-medium">
        {/* 2nd (Shift) Toggle */}
        <button
          id="btn-2nd"
          onClick={() => {
            sound.playKeyClick();
            setIs2nd(!is2nd);
          }}
          className={`py-2 rounded-xl border transition-all active:scale-95 font-semibold text-xs ${
            is2nd
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-950/50'
              : 'bg-slate-900/90 text-amber-400 hover:bg-slate-850 border-slate-800 hover:border-amber-500/40'
          }`}
        >
          2nd
        </button>

        {/* Hyperbolic Toggle */}
        <button
          id="btn-hyp"
          onClick={() => {
            sound.playKeyClick();
            setIsHyp(!isHyp);
          }}
          className={`py-2 rounded-xl border transition-all active:scale-95 font-semibold text-xs ${
            isHyp
              ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-950/50'
              : 'bg-slate-900/90 text-purple-400 hover:bg-slate-850 border-slate-800 hover:border-purple-500/40'
          }`}
        >
          hyp
        </button>

        {/* Trigonometry: sin */}
        <button
          id="btn-sin"
          onClick={() =>
            handleFn(
              isHyp
                ? is2nd
                  ? 'asinh('
                  : 'sinh('
                : is2nd
                ? 'asin('
                : 'sin('
            )
          }
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 hover:text-cyan-200 border border-slate-800 hover:border-cyan-500/30 transition-all active:scale-95 font-mono"
        >
          {isHyp ? (is2nd ? 'sinh⁻¹' : 'sinh') : is2nd ? 'sin⁻¹' : 'sin'}
        </button>

        {/* Trigonometry: cos */}
        <button
          id="btn-cos"
          onClick={() =>
            handleFn(
              isHyp
                ? is2nd
                  ? 'acosh('
                  : 'cosh('
                : is2nd
                ? 'acos('
                : 'cos('
            )
          }
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 hover:text-cyan-200 border border-slate-800 hover:border-cyan-500/30 transition-all active:scale-95 font-mono"
        >
          {isHyp ? (is2nd ? 'cosh⁻¹' : 'cosh') : is2nd ? 'cos⁻¹' : 'cos'}
        </button>

        {/* Trigonometry: tan */}
        <button
          id="btn-tan"
          onClick={() =>
            handleFn(
              isHyp
                ? is2nd
                  ? 'atanh('
                  : 'tanh('
                : is2nd
                ? 'atan('
                : 'tan('
            )
          }
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 hover:text-cyan-200 border border-slate-800 hover:border-cyan-500/30 transition-all active:scale-95 font-mono"
        >
          {isHyp ? (is2nd ? 'tanh⁻¹' : 'tanh') : is2nd ? 'tan⁻¹' : 'tan'}
        </button>

        {/* Power: x^y or y√x */}
        <button
          id="btn-power-xy"
          onClick={() => (is2nd ? handleFn('nthRoot(') : handleOp('^'))}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all active:scale-95 font-mono hidden sm:block"
        >
          {is2nd ? 'ʸ√x' : 'xʸ'}
        </button>

        {/* Square: x² or x³ */}
        <button
          id="btn-square"
          onClick={() => handleOp(is2nd ? '^3' : '^2')}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all active:scale-95 font-mono"
        >
          {is2nd ? 'x³' : 'x²'}
        </button>

        {/* Square Root: √ or ∛ */}
        <button
          id="btn-sqrt"
          onClick={() => handleFn(is2nd ? 'cbrt(' : 'sqrt(')}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all active:scale-95 font-mono"
        >
          {is2nd ? '∛x' : '√x'}
        </button>

        {/* Natural Log: ln or e^x */}
        <button
          id="btn-ln"
          onClick={() => (is2nd ? handleFn('e^(') : handleFn('ln('))}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all active:scale-95 font-mono"
        >
          {is2nd ? 'eˣ' : 'ln'}
        </button>

        {/* Common Log: log₁₀ or 10^x */}
        <button
          id="btn-log"
          onClick={() => (is2nd ? handleFn('10^(') : handleFn('log10('))}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all active:scale-95 font-mono"
        >
          {is2nd ? '10ˣ' : 'log'}
        </button>

        {/* Constant: π or 2^x */}
        <button
          id="btn-pi"
          onClick={() => (is2nd ? handleFn('2^(') : onInsertConstant('π'))}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 hover:text-amber-200 border border-slate-800 transition-all active:scale-95 font-mono"
        >
          {is2nd ? '2ˣ' : 'π'}
        </button>

        {/* Constant: e */}
        <button
          id="btn-const-e"
          onClick={() => onInsertConstant('e')}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 hover:text-amber-200 border border-slate-800 transition-all active:scale-95 font-mono hidden sm:block"
        >
          e
        </button>

        {/* Factorial: n! */}
        <button
          id="btn-factorial"
          onClick={() => handleOp('!')}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all active:scale-95 font-mono"
        >
          n!
        </button>

        {/* Inverse: 1/x */}
        <button
          id="btn-inverse-x"
          onClick={() => handleFn('1/(')}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all active:scale-95 font-mono"
        >
          1/x
        </button>

        {/* Absolute: |x| */}
        <button
          id="btn-abs"
          onClick={() => handleFn('abs(')}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all active:scale-95 font-mono"
        >
          |x|
        </button>

        {/* Modulo */}
        <button
          id="btn-mod"
          onClick={() => handleOp(' mod ')}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all active:scale-95 font-mono"
        >
          mod
        </button>

        {/* Scientific Notation: EXP */}
        <button
          id="btn-exp"
          onClick={() => handleOp('e')}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all active:scale-95 font-mono"
        >
          EXP
        </button>

        {/* Constant: φ (Golden Ratio) */}
        <button
          id="btn-phi"
          onClick={() => onInsertConstant('φ')}
          className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 hover:text-amber-200 border border-slate-800 transition-all active:scale-95 font-mono hidden sm:block"
        >
          φ
        </button>
      </div>

      {/* Main Keypad (Digits & Primary Operators) */}
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 pt-1 text-sm sm:text-base font-semibold">
        {/* Row 1 */}
        <button
          id="btn-clear-all"
          onClick={() => {
            sound.playKeyClick();
            onClear();
          }}
          className="py-3.5 rounded-2xl bg-rose-950/70 hover:bg-rose-900/80 text-rose-300 border border-rose-500/30 transition-all active:scale-95 shadow-md font-bold"
        >
          AC
        </button>

        <button
          id="btn-paren-open"
          onClick={() => handleDigit('(')}
          className="py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-all active:scale-95 font-mono"
        >
          (
        </button>

        <button
          id="btn-paren-close"
          onClick={() => handleDigit(')')}
          className="py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-all active:scale-95 font-mono"
        >
          )
        </button>

        <button
          id="btn-percent"
          onClick={() => handleOp('%')}
          className="py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-slate-800 transition-all active:scale-95 font-mono"
        >
          %
        </button>

        <button
          id="btn-divide"
          onClick={() => handleOp('÷')}
          className="py-3.5 rounded-2xl bg-gradient-to-b from-cyan-900/50 to-blue-950/60 hover:from-cyan-800/60 hover:to-blue-900/70 text-cyan-300 border border-cyan-500/30 transition-all active:scale-95 shadow-sm text-lg font-mono"
        >
          ÷
        </button>

        {/* Row 2 */}
        <button
          id="btn-digit-7"
          onClick={() => handleDigit('7')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-100 border border-slate-750 hover:border-slate-600 transition-all active:scale-95 shadow-sm font-mono text-lg"
        >
          7
        </button>

        <button
          id="btn-digit-8"
          onClick={() => handleDigit('8')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-100 border border-slate-750 hover:border-slate-600 transition-all active:scale-95 shadow-sm font-mono text-lg"
        >
          8
        </button>

        <button
          id="btn-digit-9"
          onClick={() => handleDigit('9')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-100 border border-slate-750 hover:border-slate-600 transition-all active:scale-95 shadow-sm font-mono text-lg"
        >
          9
        </button>

        <button
          id="btn-multiply"
          onClick={() => handleOp('×')}
          className="py-3.5 rounded-2xl bg-gradient-to-b from-cyan-900/50 to-blue-950/60 hover:from-cyan-800/60 hover:to-blue-900/70 text-cyan-300 border border-cyan-500/30 transition-all active:scale-95 shadow-sm text-lg font-mono"
        >
          ×
        </button>

        <button
          id="btn-ans-desktop"
          onClick={() => {
            sound.playKeyClick();
            onAns();
          }}
          className="hidden sm:block py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-indigo-300 hover:text-indigo-200 border border-slate-800 transition-all active:scale-95 font-mono text-sm"
        >
          Ans
        </button>

        {/* Row 3 */}
        <button
          id="btn-digit-4"
          onClick={() => handleDigit('4')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-100 border border-slate-750 hover:border-slate-600 transition-all active:scale-95 shadow-sm font-mono text-lg"
        >
          4
        </button>

        <button
          id="btn-digit-5"
          onClick={() => handleDigit('5')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-100 border border-slate-750 hover:border-slate-600 transition-all active:scale-95 shadow-sm font-mono text-lg"
        >
          5
        </button>

        <button
          id="btn-digit-6"
          onClick={() => handleDigit('6')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-100 border border-slate-750 hover:border-slate-600 transition-all active:scale-95 shadow-sm font-mono text-lg"
        >
          6
        </button>

        <button
          id="btn-subtract"
          onClick={() => handleOp('−')}
          className="py-3.5 rounded-2xl bg-gradient-to-b from-cyan-900/50 to-blue-950/60 hover:from-cyan-800/60 hover:to-blue-900/70 text-cyan-300 border border-cyan-500/30 transition-all active:scale-95 shadow-sm text-lg font-mono"
        >
          −
        </button>

        <button
          id="btn-toggle-sign-desktop"
          onClick={() => {
            sound.playKeyClick();
            onToggleSign();
          }}
          className="hidden sm:block py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-all active:scale-95 font-mono text-sm"
        >
          ±
        </button>

        {/* Row 4 */}
        <button
          id="btn-digit-1"
          onClick={() => handleDigit('1')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-100 border border-slate-750 hover:border-slate-600 transition-all active:scale-95 shadow-sm font-mono text-lg"
        >
          1
        </button>

        <button
          id="btn-digit-2"
          onClick={() => handleDigit('2')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-100 border border-slate-750 hover:border-slate-600 transition-all active:scale-95 shadow-sm font-mono text-lg"
        >
          2
        </button>

        <button
          id="btn-digit-3"
          onClick={() => handleDigit('3')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-100 border border-slate-750 hover:border-slate-600 transition-all active:scale-95 shadow-sm font-mono text-lg"
        >
          3
        </button>

        <button
          id="btn-add"
          onClick={() => handleOp('+')}
          className="py-3.5 rounded-2xl bg-gradient-to-b from-cyan-900/50 to-blue-950/60 hover:from-cyan-800/60 hover:to-blue-900/70 text-cyan-300 border border-cyan-500/30 transition-all active:scale-95 shadow-sm text-lg font-mono"
        >
          +
        </button>

        <button
          id="btn-backspace-desktop"
          onClick={() => {
            sound.playKeyClick();
            onBackspace();
          }}
          className="hidden sm:block py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition-all active:scale-95 font-mono text-sm"
        >
          DEL
        </button>

        {/* Row 5 */}
        <button
          id="btn-toggle-sign-mobile"
          onClick={() => {
            sound.playKeyClick();
            onToggleSign();
          }}
          className="sm:hidden py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-all active:scale-95 font-mono"
        >
          ±
        </button>

        <button
          id="btn-digit-0"
          onClick={() => handleDigit('0')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-100 border border-slate-750 hover:border-slate-600 transition-all active:scale-95 shadow-sm font-mono text-lg"
        >
          0
        </button>

        <button
          id="btn-decimal"
          onClick={() => handleDigit('.')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 text-slate-100 border border-slate-750 hover:border-slate-600 transition-all active:scale-95 shadow-sm font-mono text-lg"
        >
          .
        </button>

        <button
          id="btn-equals"
          onClick={handleCalc}
          className="col-span-1 sm:col-span-2 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:via-blue-500 hover:to-indigo-500 text-white font-bold border border-cyan-400/40 shadow-lg shadow-cyan-900/50 transition-all active:scale-95 text-xl font-mono"
        >
          =
        </button>
      </div>
    </div>
  );
};
