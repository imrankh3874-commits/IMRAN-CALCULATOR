import React, { useState, useRef, useEffect, useCallback } from 'react';
import * as math from 'mathjs';
import { ZoomIn, ZoomOut, RotateCcw, Play, Check } from 'lucide-react';

interface GraphPlotterProps {
  initialFunction?: string;
  onInsertToCalculator?: (expr: string) => void;
}

export const GraphPlotter: React.FC<GraphPlotterProps> = ({
  initialFunction = 'sin(x)',
  onInsertToCalculator,
}) => {
  const [fnString, setFnString] = useState(initialFunction);
  const [xMin, setXMin] = useState(-10);
  const [xMax, setXMax] = useState(10);
  const [yMin, setYMin] = useState(-5);
  const [yMax, setYMax] = useState(5);
  const [hoverCoord, setHoverCoord] = useState<{ x: number; y: number } | null>(null);
  const [plotError, setPlotError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const presets = [
    { label: 'sin(x)', expr: 'sin(x)' },
    { label: 'cos(x)', expr: 'cos(x)' },
    { label: 'x² - 4', expr: 'x^2 - 4' },
    { label: 'x³ - 3x', expr: 'x^3 - 3*x' },
    { label: 'eˣ', expr: 'e^x' },
    { label: 'ln(x)', expr: 'log(x)' },
    { label: '1/x', expr: '1/x' },
    { label: '√x', expr: 'sqrt(x)' },
    { label: 'Gaussian', expr: 'e^(-x^2)' },
  ];

  const drawGraph = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear background
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // Coordinates conversion
    const toCanvasX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
    const toCanvasY = (y: number) => height - ((y - yMin) / (yMax - yMin)) * height;
    const toMathX = (cx: number) => xMin + (cx / width) * (xMax - xMin);

    // Draw Grid
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#1e293b';
    ctx.fillStyle = '#64748b';
    ctx.font = '10px monospace';

    // Vertical grid lines
    const xStep = calculateGridStep(xMax - xMin);
    const firstX = Math.ceil(xMin / xStep) * xStep;
    for (let x = firstX; x <= xMax; x += xStep) {
      const cx = toCanvasX(x);
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, height);
      ctx.stroke();

      if (Math.abs(x) > 1e-6) {
        ctx.fillText(x.toFixed(xStep < 1 ? 2 : 0), cx + 2, height - 6);
      }
    }

    // Horizontal grid lines
    const yStep = calculateGridStep(yMax - yMin);
    const firstY = Math.ceil(yMin / yStep) * yStep;
    for (let y = firstY; y <= yMax; y += yStep) {
      const cy = toCanvasY(y);
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(width, cy);
      ctx.stroke();

      if (Math.abs(y) > 1e-6) {
        ctx.fillText(y.toFixed(yStep < 1 ? 2 : 0), 4, cy - 2);
      }
    }

    // Main Axes
    const originX = toCanvasX(0);
    const originY = toCanvasY(0);

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;

    // X Axis
    if (originY >= 0 && originY <= height) {
      ctx.beginPath();
      ctx.moveTo(0, originY);
      ctx.lineTo(width, originY);
      ctx.stroke();
    }

    // Y Axis
    if (originX >= 0 && originX <= width) {
      ctx.beginPath();
      ctx.moveTo(originX, 0);
      ctx.lineTo(originX, height);
      ctx.stroke();
    }

    // Compile function
    let compiled: math.EvalFunction;
    try {
      let processed = fnString
        .replace(/π/g, 'pi')
        .replace(/ln\(/g, 'log(')
        .replace(/(\d)(x)/g, '$1*x');
      compiled = math.compile(processed);
      setPlotError(null);
    } catch (err: any) {
      setPlotError(err.message || 'Invalid function');
      return;
    }

    // Plot function curve
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2.5;
    ctx.beginPath();

    let isDrawing = false;
    const samples = width * 2;
    for (let i = 0; i <= samples; i++) {
      const cx = (i / samples) * width;
      const x = toMathX(cx);

      try {
        const scope = { x, pi: Math.PI, e: Math.E };
        const rawY = compiled.evaluate(scope);
        let y = typeof rawY === 'number' ? rawY : NaN;

        if (!isFinite(y) || isNaN(y)) {
          isDrawing = false;
          continue;
        }

        const cy = toCanvasY(y);

        // Clip excessive jumps (asymptotes like tan(x))
        if (cy < -height || cy > height * 2) {
          isDrawing = false;
          continue;
        }

        if (!isDrawing) {
          ctx.moveTo(cx, cy);
          isDrawing = true;
        } else {
          ctx.lineTo(cx, cy);
        }
      } catch {
        isDrawing = false;
      }
    }
    ctx.stroke();

    // Hover dot
    if (hoverCoord && compiled) {
      try {
        const scope = { x: hoverCoord.x, pi: Math.PI, e: Math.E };
        const yVal = compiled.evaluate(scope);
        if (typeof yVal === 'number' && isFinite(yVal)) {
          const hcx = toCanvasX(hoverCoord.x);
          const hcy = toCanvasY(yVal);

          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(hcx, hcy, 5, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      } catch {
        // ignore
      }
    }
  }, [fnString, xMin, xMax, yMin, yMax, hoverCoord]);

  // Dynamic canvas resizing
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current || !canvasRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      canvasRef.current.width = rect.width;
      canvasRef.current.height = Math.max(340, rect.height || 360);
      drawGraph();
    };

    handleResize();
    const observer = new ResizeObserver(handleResize);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, [drawGraph]);

  useEffect(() => {
    drawGraph();
  }, [drawGraph]);

  const handleZoom = (factor: number) => {
    setXMin((prev) => prev * factor);
    setXMax((prev) => prev * factor);
    setYMin((prev) => prev * factor);
    setYMax((prev) => prev * factor);
  };

  const handleResetView = () => {
    setXMin(-10);
    setXMax(10);
    setYMin(-5);
    setYMax(5);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    const x = xMin + (cx / canvas.width) * (xMax - xMin);
    const y = yMax - (cy / canvas.height) * (yMax - yMin);
    setHoverCoord({ x, y });
  };

  return (
    <div id="graph-plotter-container" className="w-full flex flex-col gap-3.5">
      {/* Function Input Bar */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <span className="font-mono text-cyan-400 font-bold text-sm">f(x) =</span>
          <input
            type="text"
            id="graph-fn-input"
            value={fnString}
            onChange={(e) => setFnString(e.target.value)}
            placeholder="e.g. sin(x) + 0.5*cos(2x)"
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleZoom(0.8)}
            title="Zoom In"
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleZoom(1.25)}
            title="Zoom Out"
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetView}
            title="Reset View"
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {onInsertToCalculator && (
            <button
              onClick={() => onInsertToCalculator(fnString)}
              className="flex items-center gap-1 px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-xs"
            >
              <span>Use in Calc</span>
            </button>
          )}
        </div>
      </div>

      {/* Preset Functions */}
      <div className="flex flex-wrap items-center gap-1.5 px-1">
        <span className="text-[11px] text-slate-500 mr-1">Presets:</span>
        {presets.map((p) => (
          <button
            key={p.expr}
            onClick={() => setFnString(p.expr)}
            className={`text-xs px-2.5 py-1 rounded-lg font-mono transition-colors ${
              fnString === p.expr
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Canvas Graph Viewport */}
      <div
        ref={containerRef}
        className="relative w-full h-[360px] sm:h-[420px] rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl overflow-hidden cursor-crosshair"
      >
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverCoord(null)}
          className="w-full h-full block"
        />

        {/* Hover Coordinate Badge */}
        {hoverCoord && (
          <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono text-cyan-300 shadow-lg pointer-events-none">
            x = {hoverCoord.x.toFixed(3)}
          </div>
        )}

        {/* Error overlay */}
        {plotError && (
          <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center p-4">
            <div className="text-center">
              <p className="text-rose-400 font-semibold text-sm">Unable to plot function</p>
              <p className="text-slate-400 text-xs mt-1 font-mono">{plotError}</p>
            </div>
          </div>
        )}
      </div>

      {/* Axis range info */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 px-2 font-mono">
        <span>X: [{xMin.toFixed(1)}, {xMax.toFixed(1)}]</span>
        <span>Y: [{yMin.toFixed(1)}, {yMax.toFixed(1)}]</span>
      </div>
    </div>
  );
};

function calculateGridStep(range: number): number {
  const roughStep = range / 8;
  const power = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const normalized = roughStep / power;

  if (normalized < 2) return 1 * power;
  if (normalized < 5) return 2 * power;
  return 5 * power;
}
