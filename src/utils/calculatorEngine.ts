import * as math from 'mathjs';
import { AngleMode, NotationMode } from '../types';

export interface CalculationResult {
  success: boolean;
  value: number | null;
  formatted: string;
  fraction?: string;
  error?: string;
}

// Convert angle based on current angle mode
export function preprocessExpression(expr: string, angleMode: AngleMode): string {
  let s = expr;

  // Replace visual Unicode symbols with mathjs equivalents
  s = s.replace(/×/g, '*');
  s = s.replace(/÷/g, '/');
  s = s.replace(/−/g, '-');
  s = s.replace(/π/g, 'pi');
  s = s.replace(/φ/g, '((1 + sqrt(5))/2)');
  s = s.replace(/√\(/g, 'sqrt(');
  s = s.replace(/∛\(/g, 'cbrt(');

  // Handle factorial: replace n! with factorial(n)
  // Match number or parenthesized expression before !
  s = s.replace(/(\([^()]+\)|\d+(\.\d+)?|\bpi\b|\be\b)!/g, 'factorial($1)');

  // Handle angle mode for trigonometric functions
  // If DEG or GRAD, wrap angle arguments in unit conversions
  if (angleMode === 'deg') {
    // For direct sin/cos/tan/sec/csc/cot
    // Replace sin(x) with sin(unit(x, 'deg')) or direct radian conversion
    // To make it robust across nested expressions:
    s = s.replace(/\b(sin|cos|tan|sec|csc|cot)\(([^()]+)\)/g, (_match, fn, arg) => {
      return `${fn}((${arg}) * (pi / 180))`;
    });
    // For inverse trig: asin, acos, atan results should be converted to degrees
    // (e.g. asin(1) -> asin(1) * (180 / pi))
    s = s.replace(/\b(asin|acos|atan|asec|acsc|acot)\(([^()]+)\)/g, (_match, fn, arg) => {
      return `(${fn}(${arg}) * (180 / pi))`;
    });
  } else if (angleMode === 'grad') {
    s = s.replace(/\b(sin|cos|tan|sec|csc|cot)\(([^()]+)\)/g, (_match, fn, arg) => {
      return `${fn}((${arg}) * (pi / 200))`;
    });
    s = s.replace(/\b(asin|acos|atan|asec|acsc|acot)\(([^()]+)\)/g, (_match, fn, arg) => {
      return `(${fn}(${arg}) * (200 / pi))`;
    });
  }

  // Handle log base 10: log10(x) or log(x)
  s = s.replace(/\blog10\(/g, 'log10(');
  s = s.replace(/\bln\(/g, 'log('); // mathjs 'log' is natural log

  // Handle implicit multiplication like 2pi -> 2*pi, 4sqrt(9) -> 4*sqrt(9), 2(3) -> 2*(3), (2)(3) -> (2)*(3)
  s = s.replace(/(\d)(\()/g, '$1*$2');
  s = s.replace(/(\))(\d)/g, '$1*$2');
  s = s.replace(/(\))(\()/g, '$1*$2');
  s = s.replace(/(\d)(pi|e|sqrt|cbrt|sin|cos|tan|log|ln|abs)/g, '$1*$2');
  s = s.replace(/(pi|e)(\d)/g, '$1*$2');
  s = s.replace(/(pi|e)(\()/g, '$1*$2');

  // Handle percentage syntax: 50% -> (50 / 100)
  s = s.replace(/(\d+(\.\d+)?)%/g, '($1 / 100)');

  return s;
}

export function evaluateExpression(
  expression: string,
  angleMode: AngleMode = 'deg',
  notation: NotationMode = 'normal'
): CalculationResult {
  if (!expression || expression.trim() === '') {
    return { success: true, value: 0, formatted: '0' };
  }

  try {
    const processed = preprocessExpression(expression, angleMode);
    const scope = {
      pi: Math.PI,
      e: Math.E,
    };

    const compiled = math.compile(processed);
    const rawResult = compiled.evaluate(scope);

    let numVal: number;
    if (typeof rawResult === 'number') {
      numVal = rawResult;
    } else if (rawResult && typeof rawResult.toNumber === 'function') {
      numVal = rawResult.toNumber();
    } else if (typeof rawResult === 'boolean') {
      numVal = rawResult ? 1 : 0;
    } else if (rawResult && typeof rawResult.re === 'number') {
      // Complex number
      if (Math.abs(rawResult.im) < 1e-12) {
        numVal = rawResult.re;
      } else {
        return {
          success: true,
          value: null,
          formatted: `${formatFloat(rawResult.re, notation)} + ${formatFloat(rawResult.im, notation)}i`,
        };
      }
    } else {
      numVal = Number(rawResult);
    }

    if (isNaN(numVal)) {
      return { success: false, value: null, formatted: 'Error', error: 'Undefined result (NaN)' };
    }

    if (!isFinite(numVal)) {
      return { success: false, value: null, formatted: '∞', error: 'Overflow / Division by zero' };
    }

    // Clean up floating point precision artifacts like 0.00000000000000001 or 0.9999999999999999
    numVal = cleanFloatingPoint(numVal);

    const formatted = formatNumberByNotation(numVal, notation);

    // Try finding fractional equivalent for rational numbers
    let fraction: string | undefined;
    try {
      if (Number.isFinite(numVal) && Math.abs(numVal) < 10000 && !Number.isInteger(numVal)) {
        const frac = math.fraction(numVal);
        if (frac && frac.d > 1 && frac.d <= 1000) {
          const sign = frac.s < 0 ? '-' : '';
          fraction = `${sign}${frac.n}/${frac.d}`;
        }
      }
    } catch {
      // ignore fraction conversion errors
    }

    return {
      success: true,
      value: numVal,
      formatted,
      fraction,
    };
  } catch (err: any) {
    let msg = err.message || 'Syntax Error';
    if (msg.includes('Unexpected end of expression')) msg = 'Incomplete expression';
    if (msg.includes('Undefined symbol')) msg = 'Unknown symbol';
    return {
      success: false,
      value: null,
      formatted: 'Error',
      error: msg,
    };
  }
}

function cleanFloatingPoint(val: number): number {
  if (Math.abs(val) < 1e-14) return 0;
  // If it is extremely close to an integer (e.g. cos(90 deg) is 6.12e-17)
  const rounded = Math.round(val);
  if (Math.abs(val - rounded) < 1e-12) {
    return rounded;
  }
  // Round to 12 decimal places to remove epsilon artifacts
  return parseFloat(val.toPrecision(12));
}

function formatFloat(val: number, notation: NotationMode): string {
  return formatNumberByNotation(cleanFloatingPoint(val), notation);
}

export function formatNumberByNotation(val: number, notation: NotationMode): string {
  if (val === 0) return '0';

  if (notation === 'sci') {
    return val.toExponential(6).replace(/e\+?/, ' × 10^');
  }

  if (notation === 'eng') {
    // Engineering notation: exponent is multiple of 3
    const exp = Math.floor(Math.log10(Math.abs(val)));
    const engExp = Math.floor(exp / 3) * 3;
    const mantissa = val / Math.pow(10, engExp);
    if (engExp === 0) {
      return mantissa.toLocaleString('en-US', { maximumFractionDigits: 8 });
    }
    return `${cleanFloatingPoint(mantissa)} × 10^${engExp}`;
  }

  // Normal formatting
  if (Math.abs(val) >= 1e12 || (Math.abs(val) < 1e-6 && val !== 0)) {
    return val.toExponential(6).replace(/e\+?/, ' × 10^');
  }

  // Format with commas for large numbers
  const parts = val.toString().split('.');
  parts[0] = parseInt(parts[0], 10).toLocaleString('en-US');
  return parts.join('.');
}
