"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Track } from "@/types/music";
import { TrackCard } from "@/components/TrackCard";
import { TrackRow } from "@/components/TrackRow";
import { Play, TrendingUp, Disc, Radio, Flame, Zap, Moon, RefreshCw, AlertCircle } from "lucide-react";
import { usePlayerStore } from "@/store/player-store";
import { getHighResThumbnail, handleImageError } from "@/lib/image";

interface CategoryOption {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CATEGORIES: CategoryOption[] = [
  { id: "all", label: "Billboard Hot 100", icon: TrendingUp },
  { id: "pop", label: "Pop Anthems", icon: Disc },
  { id: "hiphop", label: "Hip-Hop & R&B", icon: Flame },
  { id: "electronic", label: "Electronic & Dance", icon: Zap },
  { id: "rock", label: "Rock & Alternative", icon: Radio },
  { id: "chill", label: "Acoustic & Chill", icon: Moon },
];

function formatChartWeek(dateStr?: string | null): string {
  if (!dateStr) return "Late October 2026";
  try {
    const d = new Date(`${dateStr}T00:00:00Z`);
    return `Week of ${d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    })}`;
  } catch {
    return dateStr;
  }
}

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [trendingTracks, setTrendingTracks] = useState<Track[]>([]);
  const [chartDate, setChartDate] = useState<string | null>("2026-10-24");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const playTrack = usePlayerStore((state) => state.playTrack);

  const fetchCategoryTracks = useCallback(async (cat: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/home?category=${encodeURIComponent(cat)}`);
      if (!res.ok) {
        throw new Error(`Failed to load music catalog (${res.status})`);
      }
      const data = await res.json();
      if (data.chartDate) {
        setChartDate(data.chartDate);
      }
      if (data.tracks && Array.isArray(data.tracks)) {
        setTrendingTracks(data.tracks);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("aether-ready"));
        }
      } else {
        throw new Error("No tracks returned from catalog provider");
      }
    } catch (err: any) {
      console.error("Aether catalog error:", err);
      setError(err?.message || "Failed to load music catalog");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategoryTracks(selectedCategory);
  }, [selectedCategory, fetchCategoryTracks]);

  const heroTrack = trendingTracks[0];

  return (
    <div className="flex-1 p-6 md:p-8 flex flex-col gap-8 max-w-7xl mx-auto w-full">
      {/* Category Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none select-none">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-150 shrink-0 border ${
                isActive
                  ? "bg-aether-copper text-[#0B0A09] border-aether-copper font-semibold"
                  : "bg-aether-surface border-aether-border text-aether-subdued hover:text-aether-text hover:border-aether-copper/45 hover:bg-aether-elevated"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[#0B0A09]" : "text-aether-copper"}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* User-facing Error State with Retry Button */}
      {error && trendingTracks.length === 0 && (
        <div className="p-6 rounded-2xl bg-rose-950/25 border border-rose-800/40 text-rose-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <div>
              <p className="text-sm font-medium text-aether-text">{error}</p>
              <p className="text-xs text-rose-300/80">Check your internet connection or click retry below.</p>
            </div>
          </div>
          <button
            onClick={() => fetchCategoryTracks(selectedCategory)}
            className="px-4 py-2 rounded-xl bg-rose-900/40 hover:bg-rose-900/60 border border-rose-700/50 text-aether-text text-xs font-semibold flex items-center gap-2 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Connection</span>
          </button>
        </div>
      )}

      {/* Editorial Spotlight Banner */}
      {heroTrack && !loading ? (
        <div className="relative rounded-2xl overflow-hidden border border-aether-border bg-aether-surface p-6 md:p-10 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 transition-all duration-300">
          <div className="flex flex-col gap-3.5 max-w-xl z-10 text-center md:text-left items-center md:items-start">
            <div className="flex items-center gap-2 text-xs font-medium text-aether-copper-bright tracking-wide">
              <TrendingUp className="w-4 h-4 text-aether-copper" />
              <span>
                {selectedCategory === "all"
                  ? `Billboard Hot 100 • #1 Record • ${formatChartWeek(chartDate || heroTrack.chartDate)}`
                  : "Featured Genre Spotlight"}
              </span>
            </div>
            <h1 className="font-serif font-normal text-3xl md:text-5xl lg:text-6xl text-aether-text tracking-[-0.02em] leading-[1.06] line-clamp-2">
              {heroTrack.title}
            </h1>
            <p className="text-aether-subdued text-xs md:text-sm">
              by <span className="text-aether-text font-medium">{heroTrack.artist}</span> • <span className="font-serif italic text-base text-aether-subdued">{heroTrack.album || "Single Release"}</span>
            </p>

            <div className="flex items-center gap-4 mt-2">
              <button
                onClick={() => playTrack(heroTrack, trendingTracks)}
                className="flex items-center gap-2.5 bg-aether-copper hover:bg-aether-copper-bright text-[#0B0A09] font-semibold text-xs px-6 py-3 rounded-xl transition-all duration-150"
              >
                <Play className="w-4 h-4 fill-[#0B0A09]" />
                <span>Begin Listening</span>
              </button>
            </div>
          </div>

          {/* Hero Visual Disk */}
          <div className="relative w-40 h-40 md:w-52 md:h-52 rounded-xl overflow-hidden border border-aether-border shadow-2xl shrink-0 group">
            <img
              src={getHighResThumbnail(heroTrack.thumbnail, heroTrack.id)}
              alt={heroTrack.title}
              onError={(e) => handleImageError(e, heroTrack.id)}
              fetchPriority="high"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-aether-black/65 to-transparent" />
            <div className="absolute bottom-3 left-3 text-[10px] font-medium text-aether-text bg-aether-black/80 px-2.5 py-0.5 rounded-md border border-aether-border">
              High-Fidelity Stereo
            </div>
          </div>
        </div>
      ) : loading && trendingTracks.length === 0 ? (
        /* Quiet, subtle dark skeleton */
        <div className="relative rounded-2xl overflow-hidden border border-aether-border-subtle bg-aether-surface p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
          <div className="flex flex-col gap-3 max-w-xl w-full items-center md:items-start">
            <div className="h-4 w-48 rounded bg-aether-highlight" />
            <div className="h-10 w-4/5 rounded bg-aether-highlight" />
            <div className="h-4 w-1/2 rounded bg-aether-elevated" />
            <div className="h-10 w-40 rounded-xl bg-aether-highlight mt-2" />
          </div>
          <div className="w-40 h-40 md:w-52 md:h-52 rounded-xl bg-aether-elevated shrink-0" />
        </div>
      ) : null}

      {/* Grid: Global Discoveries */}
      <section className="flex flex-col gap-5">
        <div className="flex items-center justify-between border-b border-aether-border pb-3">
          <div className="flex items-center gap-2.5">
            <Disc className="w-4 h-4 text-aether-copper" />
            <h2 className="font-serif font-normal text-2xl text-aether-text tracking-[-0.01em]">
              {selectedCategory === "all"
                ? `Billboard Hot 100 (${formatChartWeek(chartDate)})`
                : CATEGORIES.find((c) => c.id === selectedCategory)?.label || "Selected Releases"}
            </h2>
          </div>
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-aether-copper-bright">
              <span>Loading catalog...</span>
            </div>
          ) : (
            <span className="text-xs font-mono tabular-nums text-aether-muted">
              {`${trendingTracks.length} tracks`}
            </span>
          )}
        </div>

        {/* Tracks Grid or Quiet Skeletons */}
        {loading && trendingTracks.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="bg-aether-surface border border-aether-border-subtle rounded-xl p-3.5 flex flex-col gap-3"
              >
                <div className="aspect-square w-full rounded-lg bg-aether-elevated" />
                <div className="flex flex-col gap-2">
                  <div className="h-3.5 bg-aether-highlight rounded w-4/5" />
                  <div className="h-2.5 bg-aether-elevated rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 transition-opacity duration-200 ${
              loading ? "opacity-60" : "opacity-100"
            }`}
          >
            {trendingTracks.slice(1, 11).map((track) => (
              <TrackCard
                key={track.id}
                track={track}
                tracksContext={trendingTracks}
              />
            ))}
          </div>
        )}
      </section>

      {/* Detailed Acoustics List */}
      {!loading && trendingTracks.length > 11 && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-aether-border pb-3">
            <div className="flex items-center gap-2.5">
              <Radio className="w-4 h-4 text-aether-copper" />
              <h2 className="font-serif font-normal text-2xl text-aether-text tracking-[-0.01em]">
                Full Chart Roster
              </h2>
            </div>
            <span className="text-xs font-mono tabular-nums text-aether-muted">
              {trendingTracks.length - 11} tracks
            </span>
          </div>

          <div className="flex flex-col">
            {trendingTracks.slice(11).map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                index={idx + 10}
                tracksContext={trendingTracks}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
