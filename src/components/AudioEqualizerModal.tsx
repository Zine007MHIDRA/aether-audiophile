"use client";

import React, { useEffect, useRef } from "react";
import {
  X,
  Sliders,
  RotateCcw,
  Power,
  Volume2,
  Check,
} from "lucide-react";
import {
  useEqualizerStore,
  EQUALIZER_PRESETS,
} from "@/store/equalizer-store";
import { usePlayerStore } from "@/store/player-store";

const BAND_FREQUENCIES = [
  { label: "Sub-Bass", freq: "60 Hz", min: -12, max: 12 },
  { label: "Bass & Warmth", freq: "250 Hz", min: -12, max: 12 },
  { label: "Midrange", freq: "1 kHz", min: -12, max: 12 },
  { label: "Presence", freq: "4 kHz", min: -12, max: 12 },
  { label: "Air & Sparkle", freq: "12 kHz", min: -12, max: 12 },
];

export function AudioEqualizerModal() {
  const {
    isOpen,
    isEnabled,
    activePresetId,
    bands,
    toggleEqualizer,
    setIsOpen,
    setIsEnabled,
    setBandGain,
    applyPreset,
    resetToFlat,
  } = useEqualizerStore();

  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, setIsOpen]);

  // Spline Curve Visualizer on Canvas
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let phase = 0;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const centerY = height / 2;
      const dbRange = 24; // -12 to +12 dB
      const pixelsPerDb = (height * 0.75) / dbRange;

      // Draw Grid Lines (-12dB, -6dB, 0dB, +6dB, +12dB)
      const gridLevels = [-12, -6, 0, 6, 12];
      gridLevels.forEach((db) => {
        const y = centerY - db * pixelsPerDb;
        ctx.beginPath();
        ctx.strokeStyle = db === 0 ? "rgba(217, 119, 66, 0.4)" : "rgba(245, 240, 232, 0.06)";
        ctx.lineWidth = db === 0 ? 1.5 : 1;
        if (db !== 0) ctx.setLineDash([3, 4]);
        ctx.moveTo(20, y);
        ctx.lineTo(width - 20, y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Label dB
        ctx.fillStyle = db === 0 ? "rgba(237, 160, 109, 0.8)" : "rgba(181, 173, 163, 0.45)";
        ctx.font = "9px monospace";
        ctx.textAlign = "right";
        ctx.fillText(`${db > 0 ? "+" : ""}${db}dB`, 18, y + 3);
      });

      // Calculate the 5 band control points
      const paddingX = 40;
      const usableW = width - paddingX * 2;
      const points: { x: number; y: number }[] = [];

      // Edge start anchor
      const firstGain = isEnabled ? bands[0] : 0;
      points.push({ x: 0, y: centerY - firstGain * pixelsPerDb });

      bands.forEach((gain, index) => {
        const effectiveGain = isEnabled ? gain : 0;
        const x = paddingX + (index / (bands.length - 1)) * usableW;
        const y = centerY - effectiveGain * pixelsPerDb;
        points.push({ x, y });
      });

      // Edge end anchor
      const lastGain = isEnabled ? bands[bands.length - 1] : 0;
      points.push({ x: width, y: centerY - lastGain * pixelsPerDb });

      // Subtle live oscillation when playing
      if (isPlaying && isEnabled) {
        phase += 0.06;
      }

      // Draw Spline Curve via Catmull-Rom or Cardinal Spline
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);

      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[Math.max(0, i - 1)];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[Math.min(points.length - 1, i + 2)];

        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;

        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;

        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
      }

      // Fill underneath curve
      ctx.save();
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      const fillGrad = ctx.createLinearGradient(0, 0, 0, height);
      fillGrad.addColorStop(0, isEnabled ? "rgba(217, 119, 66, 0.26)" : "rgba(245, 240, 232, 0.04)");
      fillGrad.addColorStop(1, "rgba(217, 119, 66, 0)");
      ctx.fillStyle = fillGrad;
      ctx.fill();
      ctx.restore();

      // Stroke curve line
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[Math.max(0, i - 1)];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[Math.min(points.length - 1, i + 2)];

        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;

        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;

        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
      }
      ctx.strokeStyle = isEnabled ? "#EDA06D" : "rgba(245, 240, 232, 0.3)";
      ctx.lineWidth = 2.5;
      ctx.shadowColor = isEnabled ? "#D97742" : "transparent";
      ctx.shadowBlur = isEnabled ? 10 : 0;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Draw Key Control Points (Dots on the 5 bands)
      bands.forEach((gain, index) => {
        const effectiveGain = isEnabled ? gain : 0;
        const x = paddingX + (index / (bands.length - 1)) * usableW;
        const y = centerY - effectiveGain * pixelsPerDb;

        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = isEnabled ? "#EDA06D" : "#8D857B";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.strokeStyle = isEnabled ? "#D97742" : "#554F49";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      ctx.restore();

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isOpen, isEnabled, bands, isPlaying]);

  if (!isOpen) return null;

  const currentPreset = EQUALIZER_PRESETS.find((p) => p.id === activePresetId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={() => setIsOpen(false)}
        className="fixed inset-0 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-xl rounded-2xl bg-aether-dark border border-aether-border shadow-2xl p-6 select-none animate-in zoom-in-95 duration-200 flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-aether-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-aether-copper/15 border border-aether-copper/35 flex items-center justify-center text-aether-copper shadow-inner">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif font-normal text-xl text-aether-text">
                  Acoustic DSP Equalizer
                </h2>
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-md border ${
                    isEnabled
                      ? "bg-aether-copper/20 text-aether-copper-bright border-aether-copper/45"
                      : "bg-aether-surface text-aether-muted border-aether-border"
                  }`}
                >
                  {isEnabled ? "Active" : "Bypassed"}
                </span>
              </div>
              <p className="text-xs text-aether-subdued mt-0.5">
                5-Band Master Filter with Bezier Spline Curve
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* DSP Master Power Button */}
            <button
              onClick={() => setIsEnabled(!isEnabled)}
              aria-label={isEnabled ? "Bypass Equalizer" : "Enable Equalizer"}
              className={`p-2 rounded-xl border transition flex items-center justify-center ${
                isEnabled
                  ? "bg-aether-copper/20 border-aether-copper/50 text-aether-copper-bright"
                  : "bg-aether-surface border-aether-border text-aether-muted hover:text-aether-text"
              }`}
              title={isEnabled ? "Bypass Equalizer" : "Enable Equalizer"}
            >
              <Power className="w-4 h-4" />
            </button>

            {/* Close Modal */}
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close Equalizer"
              className="p-2 rounded-xl text-aether-subdued hover:text-aether-text hover:bg-aether-surface transition"
              title="Close Equalizer (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Section 1: Dynamic Canvas Spline Curve */}
        <div className="relative w-full h-32 rounded-xl bg-aether-black border border-aether-border overflow-hidden shadow-inner flex items-center justify-center">
          <canvas
            ref={canvasRef}
            className="w-full h-full block"
          />
        </div>

        {/* Section 2: Preset Selector Tray */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-aether-subdued">
              Tuning Presets
            </span>
            <span className="text-[11px] text-aether-copper-bright truncate max-w-xs text-right">
              {currentPreset?.description || "Custom curve adjusted"}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1">
            {EQUALIZER_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => applyPreset(preset.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    isActive
                      ? "bg-aether-copper text-[#0B0A09] font-semibold shadow-sm"
                      : "bg-aether-surface border border-aether-border text-aether-subdued hover:text-aether-text hover:bg-aether-elevated"
                  }`}
                >
                  {isActive && <Check className="w-3 h-3 stroke-[3]" />}
                  <span>{preset.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 3: 5 Precision Gain Vertical Sliders */}
        <div className="grid grid-cols-5 gap-3 pt-2">
          {BAND_FREQUENCIES.map((band, idx) => {
            const gain = bands[idx];

            return (
              <div
                key={band.freq}
                className="flex flex-col items-center gap-2 p-3 rounded-xl bg-aether-surface border border-aether-border-subtle hover:border-aether-border transition group"
              >
                {/* dB Gain Readout */}
                <span
                  className={`text-[11px] font-mono font-semibold tabular-nums transition ${
                    gain > 0
                      ? "text-aether-copper-bright"
                      : gain < 0
                      ? "text-aether-subdued"
                      : "text-aether-muted"
                  }`}
                >
                  {gain > 0 ? `+${gain.toFixed(1)}` : gain.toFixed(1)}
                  <span className="text-[9px] font-normal text-aether-muted ml-0.5">
                    dB
                  </span>
                </span>

                {/* Vertical Range Slider Track */}
                <div className="relative h-32 w-7 flex items-center justify-center my-1">
                  <div className="absolute top-1/2 left-0 w-full h-px bg-aether-border pointer-events-none" />

                  <input
                    type="range"
                    min={-12}
                    max={12}
                    step={0.5}
                    value={gain}
                    onChange={(e) =>
                      setBandGain(idx, parseFloat(e.target.value))
                    }
                    disabled={!isEnabled}
                    aria-label={`${band.label} gain`}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
                  />

                  <div className="w-1.5 h-full rounded-full bg-aether-highlight relative overflow-hidden pointer-events-none">
                    {gain >= 0 ? (
                      <div
                        className="absolute bottom-1/2 w-full bg-gradient-to-t from-aether-copper to-aether-copper-bright rounded-full"
                        style={{ height: `${(gain / 12) * 50}%` }}
                      />
                    ) : (
                      <div
                        className="absolute top-1/2 w-full bg-gradient-to-b from-aether-copper-deep to-aether-highlight rounded-full"
                        style={{ height: `${(Math.abs(gain) / 12) * 50}%` }}
                      />
                    )}
                  </div>

                  {/* Thumb Handle */}
                  <div
                    className="absolute w-4 h-4 rounded-full bg-aether-copper-bright border-2 border-aether-copper pointer-events-none transition-transform group-hover:scale-110"
                    style={{
                      bottom: `calc(${((gain + 12) / 24) * 100}% - 8px)`,
                    }}
                  />
                </div>

                {/* Frequency & Band Label */}
                <div className="flex flex-col items-center text-center mt-1">
                  <span className="text-[11px] font-semibold text-aether-text font-mono tracking-tight">
                    {band.freq}
                  </span>
                  <span className="text-[10px] text-aether-subdued truncate mt-0.5">
                    {band.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-aether-border flex items-center justify-between text-xs text-aether-muted">
          <button
            onClick={resetToFlat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-aether-subdued hover:text-aether-text hover:bg-aether-surface transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Flat</span>
          </button>

          <span className="text-[11px] text-aether-muted font-mono">
            5-Band Parametric EQ
          </span>
        </div>
      </div>
    </div>
  );
}
