import React, { useState } from 'react';
import { ArrowRight, Calculator, Copy, Check } from 'lucide-react';

interface UnitConverterProps {
  onInsertToCalculator: (val: string) => void;
}

type UnitCategory = 'Length' | 'Mass' | 'Temperature' | 'Speed' | 'Area' | 'Volume' | 'Digital' | 'Time' | 'Energy';

interface UnitDef {
  name: string;
  symbol: string;
  toBase: (val: number) => number;
  fromBase: (val: number) => number;
}

const UNIT_DATA: Record<UnitCategory, UnitDef[]> = {
  Length: [
    { name: 'Meters', symbol: 'm', toBase: (v) => v, fromBase: (v) => v },
    { name: 'Kilometers', symbol: 'km', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    { name: 'Centimeters', symbol: 'cm', toBase: (v) => v * 0.01, fromBase: (v) => v / 0.01 },
    { name: 'Millimeters', symbol: 'mm', toBase: (v) => v * 0.001, fromBase: (v) => v / 0.001 },
    { name: 'Miles', symbol: 'mi', toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
    { name: 'Feet', symbol: 'ft', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
    { name: 'Inches', symbol: 'in', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    { name: 'Light Years', symbol: 'ly', toBase: (v) => v * 9.461e15, fromBase: (v) => v / 9.461e15 },
  ],
  Mass: [
    { name: 'Kilograms', symbol: 'kg', toBase: (v) => v, fromBase: (v) => v },
    { name: 'Grams', symbol: 'g', toBase: (v) => v * 0.001, fromBase: (v) => v / 0.001 },
    { name: 'Milligrams', symbol: 'mg', toBase: (v) => v * 1e-6, fromBase: (v) => v / 1e-6 },
    { name: 'Pounds', symbol: 'lbs', toBase: (v) => v * 0.45359237, fromBase: (v) => v / 0.45359237 },
    { name: 'Ounces', symbol: 'oz', toBase: (v) => v * 0.028349523, fromBase: (v) => v / 0.028349523 },
    { name: 'Metric Tons', symbol: 't', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
  ],
  Temperature: [
    { name: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
    { name: 'Fahrenheit', symbol: '°F', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
    { name: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
  ],
  Speed: [
    { name: 'Meters / second', symbol: 'm/s', toBase: (v) => v, fromBase: (v) => v },
    { name: 'Kilometers / hour', symbol: 'km/h', toBase: (v) => v / 3.6, fromBase: (v) => v * 3.6 },
    { name: 'Miles / hour', symbol: 'mph', toBase: (v) => v * 0.44704, fromBase: (v) => v / 0.44704 },
    { name: 'Knots', symbol: 'kn', toBase: (v) => v * 0.514444, fromBase: (v) => v / 0.514444 },
    { name: 'Speed of Light', symbol: 'c', toBase: (v) => v * 299792458, fromBase: (v) => v / 299792458 },
  ],
  Area: [
    { name: 'Square Meters', symbol: 'm²', toBase: (v) => v, fromBase: (v) => v },
    { name: 'Square Kilometers', symbol: 'km²', toBase: (v) => v * 1e6, fromBase: (v) => v / 1e6 },
    { name: 'Square Feet', symbol: 'ft²', toBase: (v) => v * 0.092903, fromBase: (v) => v / 0.092903 },
    { name: 'Acres', symbol: 'ac', toBase: (v) => v * 4046.86, fromBase: (v) => v / 4046.86 },
    { name: 'Hectares', symbol: 'ha', toBase: (v) => v * 10000, fromBase: (v) => v / 10000 },
  ],
  Volume: [
    { name: 'Liters', symbol: 'L', toBase: (v) => v, fromBase: (v) => v },
    { name: 'Milliliters', symbol: 'mL', toBase: (v) => v * 0.001, fromBase: (v) => v / 0.001 },
    { name: 'Cubic Meters', symbol: 'm³', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    { name: 'US Gallons', symbol: 'gal', toBase: (v) => v * 3.78541, fromBase: (v) => v / 3.78541 },
    { name: 'Cubic Feet', symbol: 'ft³', toBase: (v) => v * 28.3168, fromBase: (v) => v / 28.3168 },
  ],
  Digital: [
    { name: 'Megabytes', symbol: 'MB', toBase: (v) => v, fromBase: (v) => v },
    { name: 'Gigabytes', symbol: 'GB', toBase: (v) => v * 1024, fromBase: (v) => v / 1024 },
    { name: 'Terabytes', symbol: 'TB', toBase: (v) => v * 1024 * 1024, fromBase: (v) => v / (1024 * 1024) },
    { name: 'Kilobytes', symbol: 'KB', toBase: (v) => v / 1024, fromBase: (v) => v * 1024 },
    { name: 'Bytes', symbol: 'B', toBase: (v) => v / (1024 * 1024), fromBase: (v) => v * (1024 * 1024) },
  ],
  Time: [
    { name: 'Seconds', symbol: 's', toBase: (v) => v, fromBase: (v) => v },
    { name: 'Minutes', symbol: 'min', toBase: (v) => v * 60, fromBase: (v) => v / 60 },
    { name: 'Hours', symbol: 'hr', toBase: (v) => v * 3600, fromBase: (v) => v / 3600 },
    { name: 'Days', symbol: 'd', toBase: (v) => v * 86400, fromBase: (v) => v / 86400 },
    { name: 'Years', symbol: 'yr', toBase: (v) => v * 31536000, fromBase: (v) => v / 31536000 },
  ],
  Energy: [
    { name: 'Joules', symbol: 'J', toBase: (v) => v, fromBase: (v) => v },
    { name: 'Kilojoules', symbol: 'kJ', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    { name: 'Calories', symbol: 'cal', toBase: (v) => v * 4.184, fromBase: (v) => v / 4.184 },
    { name: 'Kilocalories', symbol: 'kcal', toBase: (v) => v * 4184, fromBase: (v) => v / 4184 },
    { name: 'Kilowatt-hours', symbol: 'kWh', toBase: (v) => v * 3.6e6, fromBase: (v) => v / 3.6e6 },
    { name: 'Electronvolts', symbol: 'eV', toBase: (v) => v * 1.602176634e-19, fromBase: (v) => v / 1.602176634e-19 },
  ],
};

export const UnitConverter: React.FC<UnitConverterProps> = ({ onInsertToCalculator }) => {
  const [category, setCategory] = useState<UnitCategory>('Length');
  const [fromIndex, setFromIndex] = useState(0);
  const [toIndex, setToIndex] = useState(1);
  const [inputValue, setInputValue] = useState('100');
  const [copied, setCopied] = useState(false);

  const units = UNIT_DATA[category];
  const fromUnit = units[fromIndex] || units[0];
  const toUnit = units[toIndex] || units[1] || units[0];

  const num = parseFloat(inputValue) || 0;
  const baseVal = fromUnit.toBase(num);
  const resultVal = toUnit.fromBase(baseVal);

  const formatResult = (v: number) => {
    if (Math.abs(v) >= 1e9 || (Math.abs(v) < 1e-4 && v !== 0)) {
      return v.toExponential(6);
    }
    return parseFloat(v.toPrecision(8)).toString();
  };

  const formattedResult = formatResult(resultVal);

  const handleCopy = () => {
    navigator.clipboard.writeText(formattedResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="unit-converter-container" className="w-full flex flex-col gap-4">
      {/* Category selector */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-800">
        {(Object.keys(UNIT_DATA) as UnitCategory[]).map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat);
              setFromIndex(0);
              setToIndex(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              category === cat
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Conversion Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* From Unit Card */}
        <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 shadow-xl flex flex-col gap-3">
          <label className="text-xs font-semibold text-slate-400">From</label>
          <div className="flex gap-2">
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-base font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
            />
            <select
              value={fromIndex}
              onChange={(e) => setFromIndex(parseInt(e.target.value, 10))}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              {units.map((u, i) => (
                <option key={u.symbol} value={i}>
                  {u.name} ({u.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* To Unit Card */}
        <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 shadow-xl flex flex-col justify-between gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-400">To</label>
            <div className="flex gap-2 mt-1">
              <div className="flex-1 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2 text-base font-mono text-cyan-300 font-semibold truncate flex items-center">
                {formattedResult}
              </div>
              <select
                value={toIndex}
                onChange={(e) => setToIndex(parseInt(e.target.value, 10))}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                {units.map((u, i) => (
                  <option key={u.symbol} value={i}>
                    {u.name} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-800/80">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-medium transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={() => onInsertToCalculator(formattedResult)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-xs"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Use in Calculator</span>
            </button>
          </div>
        </div>
      </div>

      {/* Conversion Formula Hint */}
      <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/70 text-xs text-slate-400 font-mono flex items-center justify-between">
        <span>
          1 {fromUnit.symbol} = {formatResult(toUnit.fromBase(fromUnit.toBase(1)))} {toUnit.symbol}
        </span>
        <span className="text-slate-500 text-[11px]">Exact arithmetic scaling</span>
      </div>
    </div>
  );
};
