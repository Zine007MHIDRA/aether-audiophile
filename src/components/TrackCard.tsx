"use client";

import React from "react";
import { Play, Pause, MoreHorizontal } from "lucide-react";
import { Track } from "@/types/music";
import { usePlayerStore } from "@/store/player-store";
import { useContextMenuStore } from "@/store/context-menu-store";
import { getHighResThumbnail, handleImageError } from "@/lib/image";

interface TrackCardProps {
  track: Track;
  tracksContext?: Track[];
}

export function TrackCard({ track, tracksContext }: TrackCardProps) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayerStore();
  const { openContextMenu } = useContextMenuStore();

  const isCurrent = currentTrack?.id === track.id;
  const thumbnailSrc = getHighResThumbnail(track.thumbnail, track.id);

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(track, tracksContext);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openContextMenu(track, { x: e.clientX, y: e.clientY }, tracksContext);
  };

  return (
    <div
      onClick={handlePlayClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handlePlayClick(e as any);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Play ${track.title} by ${track.artist}`}
      onContextMenu={handleContextMenu}
      className="group bg-aether-surface hover:bg-aether-elevated border border-aether-border-subtle hover:border-aether-copper/45 transition-all duration-200 p-3.5 rounded-xl flex flex-col gap-3 cursor-pointer relative shadow-sm focus-visible:ring-2 focus-visible:ring-aether-copper focus-visible:outline-none"
    >
      <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-aether-highlight">
        <img
          src={thumbnailSrc}
          alt={track.title}
          onError={(e) => handleImageError(e, track.id)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
        />

        {/* Billboard Hot 100 Rank Badge */}
        {track.rank ? (
          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-aether-black/85 border border-aether-copper/50 text-[10px] font-mono tabular-nums font-semibold text-aether-copper-bright flex items-center gap-1 shadow-md z-10">
            <span>#{track.rank}</span>
          </div>
        ) : null}

        {/* Floating 3-dots Context Menu Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            openContextMenu(track, { x: e.clientX, y: e.clientY }, tracksContext);
          }}
          aria-label="Track options"
          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-aether-black/65 border border-aether-border text-aether-subdued hover:text-aether-text hover:bg-aether-black/90 flex items-center justify-center transition-all duration-150 opacity-70 md:opacity-0 md:group-hover:opacity-100 shadow-md focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-aether-copper"
          title="Track options"
        >
          <MoreHorizontal className="w-3.5 h-3.5" />
        </button>

        {/* Brushed Copper Play Button */}
        <button
          onClick={handlePlayClick}
          aria-label={isCurrent && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          className={`absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-aether-copper hover:bg-aether-copper-bright text-[#0B0A09] flex items-center justify-center shadow-md transition-all duration-200 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-aether-copper ${
            isCurrent
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0"
          }`}
        >
          {isCurrent && isPlaying ? (
            <Pause className="w-4 h-4 fill-[#0B0A09]" />
          ) : (
            <Play className="w-4 h-4 fill-[#0B0A09] ml-0.5" />
          )}
        </button>
      </div>

      <div className="flex flex-col min-w-0 px-0.5">
        <span
          className={`font-semibold text-xs truncate ${
            isCurrent ? "text-aether-copper-bright" : "text-aether-text"
          }`}
        >
          {track.title}
        </span>
        <span className="text-aether-subdued text-[11px] truncate mt-1">
          {track.artist}
        </span>
      </div>
    </div>
  );
}
