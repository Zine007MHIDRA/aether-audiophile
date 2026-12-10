"use client";

import React from "react";
import Link from "next/link";
import { Bookmark, Clock, Compass, Play } from "lucide-react";
import { TrackRow } from "@/components/TrackRow";
import { usePlayerStore } from "@/store/player-store";

export default function VaultPage() {
  const { likedTracks, playTrack } = usePlayerStore();

  const handlePlayAll = () => {
    if (likedTracks.length > 0) {
      playTrack(likedTracks[0], likedTracks);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header Banner */}
      <div className="bg-gradient-to-b from-aether-surface via-aether-elevated to-aether-dark p-6 md:p-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-aether-border">
        <div className="flex items-center sm:items-end gap-5">
          <div className="w-24 h-24 sm:w-36 sm:h-36 md:w-44 md:h-44 rounded-2xl bg-gradient-to-br from-aether-surface via-aether-elevated to-aether-highlight border border-aether-copper/40 flex items-center justify-center text-aether-copper shadow-copper-glow shrink-0">
            <Bookmark className="w-10 h-10 sm:w-16 sm:h-16 fill-aether-copper/20 text-aether-copper" />
          </div>
          <div className="flex flex-col gap-1 sm:gap-2">
            <span className="text-aether-copper-bright text-xs font-medium tracking-wide">
              Personal Collection
            </span>
            <h1 className="font-serif font-normal text-3xl sm:text-5xl md:text-6xl text-aether-text tracking-[-0.02em] leading-[1.05]">
              The Vault
            </h1>
            <div className="flex items-center gap-2 text-xs text-aether-subdued mt-0.5 sm:mt-1 font-mono tabular-nums">
              <span>Saved Tracks</span>
              <span>•</span>
              <span className="text-aether-copper-bright font-medium">
                {likedTracks.length} {likedTracks.length === 1 ? "Track" : "Tracks"}
              </span>
            </div>
          </div>
        </div>

        {likedTracks.length > 0 && (
          <button
            onClick={handlePlayAll}
            className="flex items-center gap-2.5 bg-aether-copper hover:bg-aether-copper-bright text-[#0B0A09] font-semibold text-xs px-6 py-3 rounded-xl transition-all duration-150 self-start sm:self-auto"
          >
            <Play className="w-4 h-4 fill-[#0B0A09] text-[#0B0A09]" />
            <span>Play Vault</span>
          </button>
        )}
      </div>

      {/* Main Content */}
      <div className="p-4 md:p-8 flex-1 flex flex-col gap-6">
        {likedTracks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <Bookmark className="w-12 h-12 text-aether-muted stroke-[1.5]" />
            <h2 className="font-serif font-normal text-2xl text-aether-text tracking-tight">
              Your Vault is Empty
            </h2>
            <p className="text-aether-subdued text-xs max-w-sm leading-relaxed">
              Bookmark tracks to save them directly in your personal library.
            </p>
            <Link
              href="/search"
              className="flex items-center gap-2 bg-aether-copper hover:bg-aether-copper-bright text-[#0B0A09] font-semibold text-xs px-6 py-3 rounded-xl transition-all mt-3"
            >
              <Compass className="w-4 h-4" />
              <span>Browse Catalog</span>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="border-b border-aether-border pb-2 px-3 flex items-center justify-between text-[11px] text-aether-muted mb-2">
              <div className="flex items-center gap-4">
                <span className="w-5 text-center font-mono">#</span>
                <span>Track</span>
              </div>
              <div className="flex items-center gap-6">
                <Clock className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="flex flex-col">
              {likedTracks.map((track, idx) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={idx}
                  tracksContext={likedTracks}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
