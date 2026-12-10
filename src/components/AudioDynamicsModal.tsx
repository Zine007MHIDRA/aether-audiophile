"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Sliders,
  RotateCcw,
  Volume2,
  Waves,
  ShieldCheck,
  Zap,
  Check,
} from "lucide-react";
import {
  useAudioDynamicsStore,
  LUFS_PRESETS,
  LUFSPreset,
} from "@/store/audio-dynamics-store";
import { usePlayerStore } from "@/store/player-store";

export function AudioDynamicsModal() {
  const {
    isOpen,
    crossfadeEnabled,
    crossfadeDuration,
    manualSkipFade,
    isCrossfading,
    loudnessNormalizationEnabled,
    targetLUFS,
    preampHeadroom,
    currentAppliedTrimDb,
    closeModal,
    setCrossfadeEnabled,
    setCrossfadeDuration,
    setManualSkipFade,
    setLoudnessNormalizationEnabled,
    setTargetLUFS,
    setPreampHeadroom,
    resetToDefaults,
  } = useAudioDynamicsStore();

  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeModal]);

  if (!isOpen) return null;

  const crossfadePresets = [2, 4, 6, 8, 12];
  const headroomOptions = [
    { label: "-0.5 dB", value: -0.5 },
    { label: "-1.0 dB (AES)", value: -1.0 },
    { label: "-2.0 dB (Purist)", value: -2.0 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={closeModal}
        className="fixed inset-0 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      />

      {/* Modal Dialog */}
      <div className="relative z-10 w-full max-w-xl rounded-2xl bg-aether-dark border border-aether-border shadow-2xl p-6 select-none animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-aether-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-aether-copper/15 border border-aether-copper/35 flex items-center justify-center text-aether-copper">
              <Waves className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif font-normal text-xl text-aether-text">
                  Audio Engine Dynamics
                </h2>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-aether-copper/20 text-aether-copper-bright border border-aether-copper/40">
                  DSP Stage
                </span>
                {isCrossfading && (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse">
                    Crossfading
                  </span>
                )}
              </div>
              <p className="text-xs text-aether-subdued mt-0.5">
                Track blending &amp; LUFS dynamic leveling
              </p>
            </div>
          </div>

          <button
            onClick={closeModal}
            aria-label="Close Audio Dynamics"
            className="p-1.5 rounded-xl text-aether-subdued hover:text-aether-text hover:bg-aether-surface transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="py-4 space-y-6 max-h-[68vh] overflow-y-auto custom-scrollbar pr-1">
          {/* SECTION 1: SEAMLESS CROSSFADE */}
          <div className="rounded-xl p-4 bg-aether-surface border border-aether-border-subtle space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-aether-elevated border border-aether-border flex items-center justify-center text-aether-copper">
                  <Sliders className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-aether-text">
                    Acoustic Crossfade
                  </h3>
                  <p className="text-[11px] text-aether-subdued">
                    Gradual volume blend between ending and incoming tracks
                  </p>
                </div>
              </div>

              {/* Master Crossfade Toggle */}
              <button
                onClick={() => setCrossfadeEnabled(!crossfadeEnabled)}
                aria-label="Toggle acoustic crossfade"
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-aether-copper ${
                  crossfadeEnabled
                    ? "bg-aether-copper"
                    : "bg-aether-highlight border border-aether-border"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-aether-black transition-transform ${
                    crossfadeEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {crossfadeEnabled && (
              <div className="space-y-3.5 pt-2 border-t border-aether-border-subtle animate-in fade-in duration-200">
                {/* Visualizer Curve */}
                <div className="h-14 rounded-lg bg-aether-black/60 border border-aether-border-subtle p-2 relative flex items-center justify-center overflow-hidden">
                  <svg className="w-full h-full" viewBox="0 0 300 40" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="fadeA" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#D97742" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#D97742" stopOpacity="0.05" />
                      </linearGradient>
                      <linearGradient id="fadeB" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#EDA06D" stopOpacity="0.05" />
                        <stop offset="100%" stopColor="#EDA06D" stopOpacity="0.9" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 10 8 C 120 8, 170 36, 290 36"
                      fill="none"
                      stroke="url(#fadeA)"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M 10 36 C 130 36, 180 8, 290 8"
                      fill="none"
                      stroke="url(#fadeB)"
                      strokeWidth="2.5"
                    />
                  </svg>
                  <div className="absolute inset-x-3 bottom-1.5 flex justify-between text-[10px] text-aether-muted">
                    <span>Track A (Fade Out)</span>
                    <span className="text-aether-copper-bright font-mono font-semibold">{crossfadeDuration}s Blend</span>
                    <span>Track B (Fade In)</span>
                  </div>
                </div>

                {/* Preset Chips */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-aether-subdued">Presets:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {crossfadePresets.map((sec) => (
                      <button
                        key={sec}
                        onClick={() => setCrossfadeDuration(sec)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition ${
                          crossfadeDuration === sec
                            ? "bg-aether-copper/20 border border-aether-copper/50 text-aether-copper-bright"
                            : "bg-aether-elevated border border-aether-border-subtle text-aether-subdued hover:text-aether-text"
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>

                {/* Range Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-aether-subdued">Duration Range</span>
                    <span className="text-aether-copper-bright font-mono font-semibold">{crossfadeDuration}s</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="12"
                    step="1"
                    value={crossfadeDuration}
                    onChange={(e) => setCrossfadeDuration(Number(e.target.value))}
                    aria-label="Crossfade duration seconds"
                    className="w-full accent-aether-copper bg-aether-highlight h-1.5 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-aether-muted">
                    <span>1s (Snappy)</span>
                    <span>4s (Recommended)</span>
                    <span>12s (Atmospheric)</span>
                  </div>
                </div>

                {/* Manual Skip Micro-Fade Checkbox */}
                <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={manualSkipFade}
                    onChange={(e) => setManualSkipFade(e.target.checked)}
                    className="rounded border-aether-border bg-aether-elevated text-aether-copper focus:ring-0 w-3.5 h-3.5"
                  />
                  <span className="text-xs text-aether-subdued">
                    Smooth transition on manual skip (eliminates abrupt audio cuts)
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* SECTION 2: SMART LOUDNESS NORMALIZATION */}
          <div className="rounded-xl p-4 bg-aether-surface border border-aether-border-subtle space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-aether-elevated border border-aether-border flex items-center justify-center text-aether-copper">
                  <Volume2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-aether-text">
                    Loudness Normalization
                  </h3>
                  <p className="text-[11px] text-aether-subdued">
                    Dynamic leveling prevents sudden volume spikes
                  </p>
                </div>
              </div>

              {/* Master Normalization Toggle */}
              <button
                onClick={() =>
                  setLoudnessNormalizationEnabled(!loudnessNormalizationEnabled)
                }
                aria-label="Toggle loudness normalization"
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-aether-copper ${
                  loudnessNormalizationEnabled
                    ? "bg-aether-copper"
                    : "bg-aether-highlight border border-aether-border"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-aether-black transition-transform ${
                    loudnessNormalizationEnabled
                      ? "translate-x-6"
                      : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {loudnessNormalizationEnabled && (
              <div className="space-y-4 pt-2 border-t border-aether-border-subtle animate-in fade-in duration-200">
                {/* Target LUFS Radio Cards */}
                <div className="space-y-2">
                  <span className="text-xs text-aether-subdued block">
                    Target Integrated Loudness:
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {LUFS_PRESETS.map((preset) => {
                      const isSelected = targetLUFS === preset.value;
                      return (
                        <div
                          key={preset.value}
                          onClick={() => setTargetLUFS(preset.value)}
                          className={`p-3 rounded-xl border cursor-pointer transition flex flex-col justify-between ${
                            isSelected
                              ? "bg-aether-copper/15 border-aether-copper/50"
                              : "bg-aether-elevated/50 border-aether-border-subtle hover:border-aether-border"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span
                                className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded ${
                                  isSelected
                                    ? "bg-aether-copper text-[#0B0A09]"
                                    : "bg-aether-highlight text-aether-subdued"
                                }`}
                              >
                                {preset.tag}
                              </span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-aether-copper" />}
                            </div>
                            <h4
                              className={`text-xs font-semibold ${
                                isSelected ? "text-aether-text" : "text-aether-subdued"
                              }`}
                            >
                              {preset.title}
                            </h4>
                          </div>
                          <p className="text-[10px] text-aether-muted mt-2 leading-relaxed">
                            {preset.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Preamp Headroom Protection */}
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <span className="text-xs font-medium text-aether-text flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-aether-copper" />
                      True Peak Headroom
                    </span>
                    <p className="text-[11px] text-aether-muted">
                      Guards against DAC inter-sample clipping
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {headroomOptions.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setPreampHeadroom(opt.value)}
                        className={`px-2 py-1 rounded-lg text-xs font-mono transition ${
                          preampHeadroom === opt.value
                            ? "bg-aether-copper/20 border border-aether-copper/50 text-aether-copper-bright font-semibold"
                            : "bg-aether-elevated border border-aether-border-subtle text-aether-subdued hover:text-aether-text"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Real-Time Live Leveling Status Pill */}
                <div className="p-3 rounded-xl bg-aether-black/50 border border-aether-border-subtle flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-aether-copper" />
                    <div>
                      <span className="text-[11px] font-semibold text-aether-text block">
                        Active Stream Trim
                      </span>
                      <span className="text-[11px] text-aether-subdued">
                        {currentTrack ? `Track: ${currentTrack.title}` : "Ready for playback"}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-aether-copper-bright">
                      {currentAppliedTrimDb >= 0 ? `+${currentAppliedTrimDb.toFixed(1)} dB` : `${currentAppliedTrimDb.toFixed(1)} dB`}
                    </span>
                    <span className="text-[10px] font-mono text-aether-muted block">
                      Target {targetLUFS} LUFS
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-aether-border flex items-center justify-between">
          <button
            onClick={resetToDefaults}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-aether-subdued hover:text-aether-text hover:bg-aether-surface transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>

          <button
            onClick={closeModal}
            className="px-5 py-2 rounded-xl bg-aether-copper hover:bg-aether-copper-bright text-[#0B0A09] font-semibold text-xs transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
