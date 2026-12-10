"use client";

import React, { useEffect, useState } from "react";

const BOOT_STAGES = [
  { progress: 25, label: "Initializing audio playback engine..." },
  { progress: 55, label: "Loading Billboard Hot 100 catalog..." },
  { progress: 85, label: "Preparing direct stream pipeline..." },
  { progress: 100, label: "Aether Audio Studio ready" },
];

export function AppIntroSplash() {
  const [stageIndex, setStageIndex] = useState(0);
  const [progress, setProgress] = useState(15);
  const [isDataReady, setIsDataReady] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isMounted, setIsMounted] = useState(true);

  useEffect(() => {
    const handleReady = () => {
      setIsDataReady(true);
    };

    window.addEventListener("aether-ready", handleReady);

    const timer1 = setTimeout(() => {
      setStageIndex(1);
      setProgress(45);
    }, 300);

    const timer2 = setTimeout(() => {
      setStageIndex(2);
      setProgress(75);
    }, 700);

    const timer3 = setTimeout(() => {
      setStageIndex(3);
      setProgress(100);
    }, 1100);

    const fallbackTimer = setTimeout(() => {
      setIsDataReady(true);
    }, 2800);

    return () => {
      window.removeEventListener("aether-ready", handleReady);
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    if (stageIndex >= 2 && isDataReady && !isExiting) {
      const exitTimer = setTimeout(() => {
        setIsExiting(true);
      }, 350);

      const unmountTimer = setTimeout(() => {
        setIsMounted(false);
      }, 1100);

      return () => {
        clearTimeout(exitTimer);
        clearTimeout(unmountTimer);
      };
    }
  }, [stageIndex, isDataReady, isExiting]);

  if (!isMounted) return null;

  const currentStage = BOOT_STAGES[stageIndex] || BOOT_STAGES[0];

  return (
    <div
      className={`fixed inset-0 z-[9999] bg-aether-black flex flex-col items-center justify-center select-none overflow-hidden transition-all duration-700 ease-out ${
        isExiting
          ? "opacity-0 scale-[1.03] pointer-events-none"
          : "opacity-100 scale-100"
      }`}
    >
      {/* Center Soundwave Rings & Monogram */}
      <div className="relative flex flex-col items-center gap-7 z-10 max-w-sm w-full px-6 text-center">
        <div className="relative flex items-center justify-center w-28 h-28">
          <div className="absolute -inset-2 rounded-full border border-aether-copper/20 animate-[pulse_3s_ease-in-out_infinite]" />
          <div className="absolute -inset-6 rounded-full border border-aether-copper/10 animate-[pulse_4s_ease-in-out_infinite]" />

          {/* Copper Aether Emblem */}
          <div className="relative w-20 h-20 rounded-2xl bg-aether-surface border border-aether-copper/45 shadow-copper-glow flex items-center justify-center overflow-hidden p-1">
            <img
              src="/branding/aether-logo.jpg"
              alt="Aether"
              className="w-full h-full object-cover rounded-xl"
            />
          </div>
        </div>

        {/* Brand Name & Studio Subtitle */}
        <div className="flex flex-col items-center gap-1.5">
          <h1 className="font-serif font-normal text-aether-text text-4xl tracking-[0.12em]">
            AETHER
          </h1>
          <p className="text-aether-copper-bright text-xs font-medium tracking-wide">
            High-Fidelity Audio Studio
          </p>
        </div>

        {/* Progress Bar */}
        <div className="flex flex-col items-center gap-3 w-full mt-2">
          <div className="relative w-48 h-1 rounded-full bg-aether-highlight overflow-hidden border border-aether-border">
            <div
              className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-aether-copper-deep via-aether-copper to-aether-copper-bright transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-aether-subdued">
            <span className="truncate">{currentStage.label}</span>
          </div>
        </div>
      </div>

      {/* Subtle Footer Spec */}
      <div className="absolute bottom-8 flex items-center gap-3 text-[11px] text-aether-muted">
        <span>Direct Stream Engine</span>
        <span>•</span>
        <span>Cloud Playlist Sync</span>
      </div>
    </div>
  );
}
