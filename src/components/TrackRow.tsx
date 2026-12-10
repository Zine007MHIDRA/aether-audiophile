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
      className={`group flex items-center justify-between px-3 py-2.5 rounded-xl transition cursor-pointer select-none text-xs focus-visible:ring-2 focus-visible:ring-aether-copper focus-visible:outline-none ${
        isCurrent
          ? "bg-aether-copper/12 border border-aether-copper/35"
          : "border border-transparent hover:bg-aether-surface hover:border-aether-border"
      }`}
    >
      {/* Left: Index / Equalizer & Track Details */}
      <div className="flex items-center gap-3.5 flex-1 min-w-0 pr-4">
        {/* Index or Live Equalizer */}
        <div className="w-5 text-center text-aether-muted text-[11px] font-mono tabular-nums shrink-0 flex items-center justify-center">
          {isCurrent && isPlaying ? (
            <div className="flex items-end gap-0.5 h-3.5">
              <span className="w-0.5 bg-aether-copper rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-full" />
              <span className="w-0.5 bg-aether-copper-bright rounded-full animate-[pulse_0.9s_ease-in-out_infinite_0.15s] h-2.5" />
              <span className="w-0.5 bg-aether-copper rounded-full animate-[pulse_0.75s_ease-in-out_infinite_0.3s] h-3.5" />
            </div>
          ) : isCurrent ? (
            <Play className="w-3.5 h-3.5 fill-aether-copper text-aether-copper" />
          ) : (
            <>
              <span className="group-hover:hidden">{track.rank ? `#${track.rank}` : index + 1}</span>
              <Play className="w-3.5 h-3.5 fill-aether-copper text-aether-copper hidden group-hover:block" />
            </>
          )}
        </div>

        {/* Artwork Thumbnail */}
        <div className="w-10 h-10 rounded-lg overflow-hidden bg-aether-highlight shrink-0 shadow border border-aether-border">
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
            className={`font-medium truncate ${
              isCurrent ? "text-aether-copper-bright font-semibold" : "text-aether-text"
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
          isCurrent ? "text-aether-subdued font-medium" : "text-aether-muted group-hover:text-aether-subdued"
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
              aria-label="Move track up"
              className={`p-1 rounded hover:bg-aether-elevated transition ${
                onMoveUp
                  ? "text-aether-subdued hover:text-aether-copper-bright"
                  : "text-aether-muted opacity-25 cursor-not-allowed"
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
              aria-label="Move track down"
              className={`p-1 rounded hover:bg-aether-elevated transition ${
                onMoveDown
                  ? "text-aether-subdued hover:text-aether-copper-bright"
                  : "text-aether-muted opacity-25 cursor-not-allowed"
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
          aria-label={isLiked ? "Remove from Vault" : "Save to Vault"}
          className={`p-1 rounded transition ${
            isLiked
              ? "text-aether-copper opacity-100"
              : "opacity-0 group-hover:opacity-100 hover:text-aether-text"
          }`}
          title={isLiked ? "Saved in Vault" : "Save to Vault"}
        >
          <Bookmark
            className={`w-3.5 h-3.5 ${isLiked ? "fill-aether-copper" : ""}`}
          />
        </button>

        {onRemove && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            aria-label="Remove track"
            className="p-1 rounded text-aether-muted hover:text-rose-400 hover:bg-rose-500/10 transition opacity-0 group-hover:opacity-100"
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
          aria-label="More options"
          className="p-1 rounded text-aether-subdued hover:text-aether-text transition opacity-60 md:opacity-0 group-hover:opacity-100 hover:bg-aether-elevated"
          title="More options"
        >
          <MoreHorizontal className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
