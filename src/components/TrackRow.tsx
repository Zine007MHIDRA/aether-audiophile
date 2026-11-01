"use client";

import React from "react";
import { Play, Bookmark, MoreHorizontal, ChevronUp, ChevronDown, Trash2 } from "lucide-react";
import { Track } from "@/types/music";
import { usePlayerStore } from "@/store/player-store";
import { useContextMenuStore } from "@/store/context-menu-store";
import { getHighResThumbnail, handleImageError } from "@/lib/image";

interface TrackRowProps {
  track: Track;
  index: number;
  tracksContext?: Track[];
  onRemove?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function TrackRow({
  track,
  index,
  tracksContext,
  onRemove,
  onMoveUp,
  onMoveDown,
}: TrackRowProps) {
  const {
    currentTrack,
    isPlaying,
    likedTrackIds,
    playTrack,
    togglePlay,
    toggleLike,
  } = usePlayerStore();
  const { openContextMenu } = useContextMenuStore();

  const isCurrent = currentTrack?.id === track.id;
  const isLiked = likedTrackIds.includes(track.id);
  const thumbnailSrc = getHighResThumbnail(track.thumbnail, track.id);

  const handleRowClick = () => {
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
      onClick={handleRowClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleRowClick();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Play ${track.title} by ${track.artist}`}
      onContextMenu={handleContextMenu}
      className={`group flex items-center justify-between px-3 py-2.5 rounded-xl transition cursor-pointer select-none text-xs focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:outline-none ${
        isCurrent
          ? "bg-[#D4AF37]/10 border border-[#D4AF37]/30"
          : "border border-transparent hover:bg-white/5 hover:border-white/10"
      }`}
    >
      {/* Left: Index / Equalizer & Track Details */}
      <div className="flex items-center gap-3.5 flex-1 min-w-0 pr-4">
        {/* Index or Live Equalizer */}
        <div className="w-5 text-center text-aether-muted text-[11px] font-mono shrink-0 flex items-center justify-center">
          {isCurrent && isPlaying ? (
            <div className="flex items-end gap-0.5 h-3.5">
              <span className="w-0.5 bg-[#D4AF37] rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-full" />
              <span className="w-0.5 bg-[#F3E5AB] rounded-full animate-[pulse_0.9s_ease-in-out_infinite_0.15s] h-2.5" />
              <span className="w-0.5 bg-[#D4AF37] rounded-full animate-[pulse_0.75s_ease-in-out_infinite_0.3s] h-3.5" />
            </div>
          ) : isCurrent ? (
            <Play className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
          ) : (
            <>
              <span className="group-hover:hidden">{track.rank ? `#${track.rank}` : index + 1}</span>
              <Play className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37] hidden group-hover:block" />
            </>
          )}
        </div>

        {/* Artwork Thumbnail */}
        <div className="w-10 h-10 rounded-lg overflow-hidden bg-aether-highlight shrink-0 shadow border border-aether-border/40">
          <img
            src={thumbnailSrc}
            alt={track.title}
            onError={(e) => handleImageError(e, track.id)}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Title & Artist */}
        <div className="flex flex-col min-w-0">
          <span
            className={`font-medium tracking-wide truncate ${
              isCurrent ? "text-[#F3E5AB] font-semibold" : "text-white"
            }`}
          >
            {track.title}
          </span>
          <span className="text-aether-subdued text-[11px] truncate group-hover:text-aether-text transition mt-0.5">
            {track.artist}
          </span>
        </div>
      </div>

      {/* Center: Album */}
      <div
        className={`hidden md:block w-1/4 truncate text-[11px] pr-4 transition-colors ${
          isCurrent ? "text-zinc-300 font-medium" : "text-aether-muted group-hover:text-zinc-300"
        }`}
      >
        {track.album || "Single"}
      </div>

      {/* Right: Actions & Duration */}
      <div className="flex items-center gap-2.5 md:gap-3 shrink-0 text-aether-subdued text-[11px] font-mono tabular-nums">
        {(onMoveUp !== undefined || onMoveDown !== undefined) && (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition mr-1">
            <button
              disabled={!onMoveUp}
              onClick={(e) => {
                e.stopPropagation();
                onMoveUp?.();
              }}
              className={`p-1 rounded hover:bg-white/10 transition ${
                onMoveUp
                  ? "text-zinc-400 hover:text-[#D4AF37]"
                  : "text-zinc-600 opacity-25 cursor-not-allowed"
              }`}
              title="Move up"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={!onMoveDown}
              onClick={(e) => {
                e.stopPropagation();
                onMoveDown?.();
              }}
              className={`p-1 rounded hover:bg-white/10 transition ${
                onMoveDown
                  ? "text-zinc-400 hover:text-[#D4AF37]"
                  : "text-zinc-600 opacity-25 cursor-not-allowed"
              }`}
              title="Move down"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleLike(track);
          }}
          className={`p-1 rounded transition ${
            isLiked
              ? "text-aether-gold opacity-100"
              : "opacity-0 group-hover:opacity-100 hover:text-white"
          }`}
          title={isLiked ? "Saved in Vault" : "Save to Vault"}
        >
          <Bookmark
            className={`w-3.5 h-3.5 ${isLiked ? "fill-aether-gold" : ""}`}
          />
        </button>

        {onRemove && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="p-1 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition opacity-0 group-hover:opacity-100"
            title="Remove from collection"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}

        <span className="w-10 text-right">{track.durationFormatted}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            openContextMenu(track, { x: e.clientX, y: e.clientY }, tracksContext);
          }}
          className="p-1 rounded text-zinc-400 hover:text-white transition opacity-60 md:opacity-0 group-hover:opacity-100 hover:bg-white/10"
          title="More options"
        >
          <MoreHorizontal className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
