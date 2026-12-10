"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Moon,
  Timer,
  Clock,
  Plus,
  Trash2,
  Disc,
} from "lucide-react";
import { useSleepTimerStore } from "@/store/sleep-timer-store";
import { usePlayerStore } from "@/store/player-store";

function formatCountdown(totalSec: number): string {
  if (totalSec <= 0) return "00:00";
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

const PRESET_MINUTES = [15, 30, 45, 60];

export function SleepTimerModal() {
  const {
    isOpen,
    isActive,
    mode,
    durationMinutes,
    remainingSeconds,
    isFadingOut,
    closeModal,
    startMinutesTimer,
    startEndOfTrackTimer,
    addFiveMinutes,
    cancelTimer,
  } = useSleepTimerStore();

  const { currentTrack, duration, progress } = usePlayerStore();
  const [customMinutes, setCustomMinutes] = useState(25);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeModal]);

  if (!isOpen) return null;

  const trackRemainingSec =
    currentTrack && duration > 0 ? Math.max(0, Math.round(duration - progress)) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={closeModal}
        className="fixed inset-0 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      />

      {/* Modal Dialog */}
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-aether-dark border border-aether-border shadow-2xl p-6 select-none animate-in zoom-in-95 duration-200 flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-aether-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-aether-copper/15 border border-aether-copper/35 flex items-center justify-center text-aether-copper shadow-inner">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif font-normal text-xl text-aether-text">
                  Sleep Timer
                </h2>
                {isActive && (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md border bg-aether-copper/20 text-aether-copper-bright border-aether-copper/45 animate-pulse">
                    {isFadingOut ? "Fading out" : "Active"}
                  </span>
                )}
              </div>
              <p className="text-xs text-aether-subdued mt-0.5">
                Gradual 10-second fade-out before pause
              </p>
            </div>
          </div>

          <button
            onClick={closeModal}
            aria-label="Close Sleep Timer"
            className="p-2 rounded-xl text-aether-subdued hover:text-aether-text hover:bg-aether-surface transition"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* State A: Running Timer Display */}
        {isActive ? (
          <div className="flex flex-col items-center gap-4 py-3">
            {/* Countdown Clock Face */}
            <div className="relative w-44 h-44 rounded-full border border-aether-border flex flex-col items-center justify-center bg-aether-black/50 shadow-inner">
              <div
                className={`absolute inset-0 rounded-full border-2 border-aether-copper ${
                  isFadingOut ? "animate-ping opacity-30" : ""
                }`}
              />

              <Timer className="w-6 h-6 text-aether-copper mb-1" />
              <span className="text-3xl font-bold font-mono text-aether-text tracking-tight tabular-nums">
                {formatCountdown(remainingSeconds)}
              </span>
              <span className="text-[11px] text-aether-subdued mt-1">
                {isFadingOut
                  ? "Fading volume out..."
                  : mode === "end_of_track"
                  ? "End of track"
                  : `${durationMinutes} min timer`}
              </span>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-3 w-full mt-2">
              <button
                onClick={addFiveMinutes}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-aether-surface hover:bg-aether-elevated border border-aether-border text-aether-text text-xs font-medium transition"
              >
                <Plus className="w-3.5 h-3.5 text-aether-copper" />
                <span>Add 5 Min</span>
              </button>

              <button
                onClick={cancelTimer}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-medium transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Cancel Timer</span>
              </button>
            </div>
          </div>
        ) : (
          /* State B: Inactive / Setup Mode */
          <div className="flex flex-col gap-4">
            {/* Presets Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              {PRESET_MINUTES.map((mins) => (
                <button
                  key={mins}
                  onClick={() => startMinutesTimer(mins)}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-aether-surface hover:bg-aether-copper/15 border border-aether-border-subtle hover:border-aether-copper/45 text-left transition group"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-aether-text group-hover:text-aether-copper-bright">
                      <span className="font-mono tabular-nums">{mins}</span> Minutes
                    </span>
                    <span className="text-[11px] text-aether-muted">
                      Standard Session
                    </span>
                  </div>
                  <Clock className="w-4 h-4 text-aether-muted group-hover:text-aether-copper transition" />
                </button>
              ))}
            </div>

            {/* End of Current Track Option */}
            {currentTrack && (
              <button
                onClick={startEndOfTrackTimer}
                className="flex items-center justify-between p-3.5 rounded-xl bg-aether-surface border border-aether-copper/35 hover:border-aether-copper/60 text-left transition group"
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <div className="w-8 h-8 rounded-lg bg-aether-copper/20 border border-aether-copper/40 flex items-center justify-center text-aether-copper shrink-0">
                    <Disc className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-semibold text-aether-text truncate">
                      End of Current Track
                    </span>
                    <span className="text-[11px] text-aether-copper-bright truncate mt-0.5">
                      {currentTrack.title} (<span className="font-mono tabular-nums">{formatCountdown(trackRemainingSec)}</span>{" "}
                      left)
                    </span>
                  </div>
                </div>

                <span className="text-[11px] text-aether-copper-bright font-medium shrink-0">
                  Select
                </span>
              </button>
            )}

            {/* Custom Minutes Slider */}
            <div className="p-3.5 rounded-xl bg-aether-surface border border-aether-border-subtle flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-aether-subdued font-medium">Custom Time</span>
                <span className="font-mono font-bold text-sm text-aether-copper-bright tabular-nums">
                  {customMinutes} min
                </span>
              </div>

              <div className="relative flex items-center w-full h-1.5 bg-aether-highlight rounded-full">
                <div
                  className="h-full bg-gradient-to-r from-aether-copper-deep via-aether-copper to-aether-copper-bright rounded-full pointer-events-none"
                  style={{
                    width: `${((customMinutes - 5) / (120 - 5)) * 100}%`,
                  }}
                />
                <input
                  type="range"
                  min={5}
                  max={120}
                  step={5}
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(parseInt(e.target.value, 10))}
                  aria-label="Custom timer minutes"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>

              <button
                onClick={() => startMinutesTimer(customMinutes)}
                className="mt-1 w-full py-2.5 rounded-xl bg-aether-copper hover:bg-aether-copper-bright text-[#0B0A09] font-semibold text-xs transition shadow-sm"
              >
                Start {customMinutes} Min Timer
              </button>
            </div>
          </div>
        )}

        {/* Acoustic Protection Note */}
        <div className="pt-3 border-t border-aether-border flex items-start gap-2.5 text-[11px] text-aether-muted">
          <Clock className="w-3.5 h-3.5 text-aether-copper shrink-0 mt-0.5" />
          <span>
            Playback fades out smoothly over 10 seconds before pausing to avoid abrupt audio cuts.
          </span>
        </div>
      </div>
    </div>
  );
}
