"use client";

import React, { useState, useEffect, Suspense, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search as SearchIcon,
  X,
  Play,
  Pause,
  Disc,
  Clock,
  Trash2,
  Flame,
  Music2,
} from "lucide-react";
import { Track } from "@/types/music";
import { TrackRow } from "@/components/TrackRow";
import { usePlayerStore } from "@/store/player-store";
import { getHighResThumbnail, handleImageError } from "@/lib/image";

const MOODS = [
  {
    name: "Nocturne Ambient",
    sub: "Atmospheric & Calm",
    gradient: "from-[#191614] to-[#231F1B]",
    query: "Ambient Nocturne Calm Atmospheric",
  },
  {
    name: "Carbon Electronic",
    sub: "Deep Synth & Bass",
    gradient: "from-[#161413] to-[#26211D]",
    query: "Electronic Synthwave Deep Bass Melodic",
  },
  {
    name: "Neoclassical & Piano",
    sub: "Strings & Keys",
    gradient: "from-[#1A1614] to-[#29221D]",
    query: "Neoclassical Piano Strings Contemporary",
  },
  {
    name: "Deep House & Groove",
    sub: "Late Night Melodic",
    gradient: "from-[#171513] to-[#28221C]",
    query: "Deep House Melodic Late Night",
  },
  {
    name: "Lo-Fi Resonance",
    sub: "Tapes & Vinyl Heat",
    gradient: "from-[#1B1714] to-[#2E251E]",
    query: "Lo-Fi Hip Hop Chill Beats Vinyl",
  },
  {
    name: "Cinematic Horizons",
    sub: "Film Scores & Epics",
    gradient: "from-[#151413] to-[#241E1A]",
    query: "Cinematic Film Score Hans Zimmer Orchestral",
  },
  {
    name: "Soul & Warm Jazz",
    sub: "Analog Brass & Rhodes",
    gradient: "from-[#1D1713] to-[#32241B]",
    query: "Soul Jazz Rhodes Analog Brass Warm",
  },
  {
    name: "Acoustic Reference",
    sub: "Studio Vocal & Unplugged",
    gradient: "from-[#1E1814] to-[#362519]",
    query: "Audiophile Reference Acoustic Unplugged",
  },
];

const QUICK_FILTERS = [
  "Audiophile Reference",
  "Hans Zimmer",
  "Miles Davis",
  "Daft Punk",
  "Ludovico Einaudi",
  "Cigarettes After Sex",
  "Max Richter",
  "Nils Frahm",
  "FKJ",
  "Bonobo",
];

const RECENT_SEARCHES_KEY = "aether-recent-searches";

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "tracks" | "spotlight">("all");

  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayerStore();

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (stored) {
        setRecentSearches(JSON.parse(stored));
      }
    } catch {
      // Ignore localStorage error
    }
  }, []);

  // Save to recent searches
  const saveRecentSearch = useCallback((term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;

    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (item) => item.toLowerCase() !== trimmed.toLowerCase()
      );
      const updated = [trimmed, ...filtered].slice(0, 8);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage error
      }
      return updated;
    });
  }, []);

  // Remove single recent search
  const removeRecentSearch = (e: React.MouseEvent, termToRemove: string) => {
    e.stopPropagation();
    setRecentSearches((prev) => {
      const updated = prev.filter((term) => term !== termToRemove);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage error
      }
      return updated;
    });
  };

  // Clear all recent searches
  const clearAllRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // Ignore storage error
    }
  };

  // Search execution with debounce
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(() => {
      setLoading(true);

      // Sync URL without full page reload
      const newUrl = `/search?q=${encodeURIComponent(query.trim())}`;
      window.history.replaceState(null, "", newUrl);

      fetch(`/api/search?q=${encodeURIComponent(query.trim())}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.tracks) {
            setResults(data.tracks);
            if (data.tracks.length > 0) {
              saveRecentSearch(query.trim());
            }
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("Search error:", err);
          setLoading(false);
        });
    }, 320);

    return () => clearTimeout(timer);
  }, [query, saveRecentSearch]);

  const topResult = results[0];
  const isTopPlaying = currentTrack?.id === topResult?.id && isPlaying;

  const handleSelectQuery = (selectedQuery: string) => {
    setQuery(selectedQuery);
  };

  return (
    <div className="flex-1 p-6 md:p-8 flex flex-col gap-6 pb-36 select-none">
      {/* Search Input Bar & Quick Filters */}
      <div className="flex flex-col gap-3 max-w-2xl">
        <div className="relative w-full">
          <SearchIcon className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-aether-copper" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search artist, track, or album... (Press / to focus)"
            autoFocus
            className="w-full bg-aether-surface border border-aether-border text-aether-text placeholder-aether-muted text-xs rounded-xl pl-12 pr-10 py-3.5 focus:outline-none focus:border-aether-copper focus:ring-1 focus:ring-aether-copper/50 transition-all shadow-inner"
          />
          {query && (
            <button
              onClick={() => {
                setQuery("");
                window.history.replaceState(null, "", "/search");
              }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-aether-muted hover:text-aether-text transition"
              title="Clear Search"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Quick Suggestion Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1 text-[11px]">
          <span className="text-[11px] font-medium text-aether-muted shrink-0 mr-1 flex items-center gap-1">
            <Flame className="w-3 h-3 text-aether-copper" />
            Trending:
          </span>
          {QUICK_FILTERS.map((filter) => (
            <button
              key={filter}
              onClick={() => handleSelectQuery(filter)}
              className="px-2.5 py-1 rounded-md bg-aether-surface border border-aether-border hover:border-aether-copper/50 hover:bg-aether-copper/10 text-aether-subdued hover:text-aether-copper-bright transition whitespace-nowrap shrink-0 text-[11px]"
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Indicator */}
      {loading && (
        <div className="flex items-center gap-2 text-aether-copper-bright text-xs font-medium animate-pulse">
          <span className="w-2 h-2 rounded-full bg-aether-copper animate-ping" />
          <span>Searching music catalog...</span>
        </div>
      )}

      {/* Recent Searches Tray (Visible when query is empty) */}
      {!query && recentSearches.length > 0 && (
        <div className="flex flex-col gap-2.5 max-w-2xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-aether-subdued flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-aether-copper" />
              Recent Searches
            </span>
            <button
              onClick={clearAllRecentSearches}
              className="text-[11px] text-aether-muted hover:text-rose-400 transition flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear History</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {recentSearches.map((term) => (
              <div
                key={term}
                onClick={() => handleSelectQuery(term)}
                className="group flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-aether-surface border border-aether-border hover:border-aether-copper/45 hover:bg-aether-copper/10 text-aether-subdued hover:text-aether-text text-xs cursor-pointer transition shadow-sm"
              >
                <Clock className="w-3 h-3 text-aether-muted group-hover:text-aether-copper transition" />
                <span>{term}</span>
                <button
                  onClick={(e) => removeRecentSearch(e, term)}
                  className="p-0.5 rounded text-aether-muted hover:text-aether-text hover:bg-aether-highlight ml-0.5 transition"
                  title="Remove from history"
                  aria-label={`Remove ${term} from search history`}
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results Category Tabs (Visible when results exist) */}
      {!loading && results.length > 0 && (
        <div className="flex items-center gap-2 border-b border-aether-border pb-3">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
              activeTab === "all"
                ? "bg-aether-copper text-[#0B0A09] font-semibold"
                : "text-aether-subdued hover:text-aether-text hover:bg-aether-surface"
            }`}
          >
            All Results ({results.length})
          </button>

          {topResult && (
            <button
              onClick={() => setActiveTab("spotlight")}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                activeTab === "spotlight"
                  ? "bg-aether-copper text-[#0B0A09] font-semibold"
                  : "text-aether-subdued hover:text-aether-text hover:bg-aether-surface"
              }`}
            >
              Top Result
            </button>
          )}

          <button
            onClick={() => setActiveTab("tracks")}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
              activeTab === "tracks"
                ? "bg-aether-copper text-[#0B0A09] font-semibold"
                : "text-aether-subdued hover:text-aether-text hover:bg-aether-surface"
            }`}
          >
            Tracks ({results.length})
          </button>
        </div>
      )}

      {/* Active Results Display */}
      {!loading && results.length > 0 && (
        <div className="flex flex-col gap-8 animate-in fade-in duration-200">
          {(activeTab === "all" || activeTab === "spotlight") && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Top Spotlight Result */}
              {topResult && (
                <div className="lg:col-span-1 flex flex-col gap-3">
                  <span className="text-xs font-semibold text-aether-muted">
                    Top Result
                  </span>
                  <div
                    onClick={() => playTrack(topResult, results)}
                    className="group bg-aether-surface hover:bg-aether-elevated border border-aether-border hover:border-aether-copper/45 p-6 rounded-2xl flex flex-col justify-between cursor-pointer transition relative shadow-xl overflow-hidden"
                  >
                    {/* Artwork Container */}
                    <div className="relative w-28 h-28 rounded-xl overflow-hidden bg-aether-highlight shadow-lg mb-5 border border-aether-border group-hover:border-aether-copper/45 transition-all duration-300 shrink-0 z-10">
                      <img
                        src={getHighResThumbnail(
                          topResult.thumbnail,
                          topResult.id
                        )}
                        alt={topResult.title}
                        onError={(e) => handleImageError(e, topResult.id)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Metadata */}
                    <div className="z-10 pr-14">
                      <h3 className="font-serif font-normal text-3xl text-aether-text tracking-[-0.02em] leading-tight line-clamp-2">
                        {topResult.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="text-aether-subdued text-xs font-medium truncate">
                          {topResult.artist}
                        </span>
                        {topResult.durationFormatted && (
                          <span className="text-[11px] font-mono tabular-nums text-aether-copper-bright bg-aether-copper/10 border border-aether-copper/30 px-2 py-0.5 rounded-md">
                            {topResult.durationFormatted}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Circular Copper Play/Pause Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (currentTrack?.id === topResult.id) {
                          togglePlay();
                        } else {
                          playTrack(topResult, results);
                        }
                      }}
                      aria-label={isTopPlaying ? `Pause ${topResult.title}` : `Play ${topResult.title}`}
                      className="absolute bottom-6 right-6 w-12 h-12 rounded-full bg-aether-copper hover:bg-aether-copper-bright text-[#0B0A09] flex items-center justify-center shadow-copper-glow hover:scale-105 active:scale-95 transition-all duration-150 z-10"
                      title={isTopPlaying ? "Pause" : "Play"}
                    >
                      {isTopPlaying ? (
                        <Pause className="w-5 h-5 fill-[#0B0A09] text-[#0B0A09]" />
                      ) : (
                        <Play className="w-5 h-5 fill-[#0B0A09] text-[#0B0A09] ml-0.5" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Compositions Songs List */}
              {activeTab === "all" && (
                <div className="lg:col-span-2 flex flex-col gap-3">
                  <span className="text-xs font-semibold text-aether-muted">
                    Top Tracks
                  </span>
                  <div className="flex flex-col">
                    {results.slice(0, 5).map((track, idx) => (
                      <TrackRow
                        key={track.id}
                        track={track}
                        index={idx}
                        tracksContext={results}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Extended Discography List */}
          {(activeTab === "all" || activeTab === "tracks") && (
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold text-aether-muted">
                {activeTab === "tracks"
                  ? `All Results (${results.length})`
                  : "More Results"}
              </span>
              <div className="flex flex-col">
                {(activeTab === "tracks" ? results : results.slice(5)).map(
                  (track, idx) => (
                    <TrackRow
                      key={track.id}
                      track={track}
                      index={activeTab === "tracks" ? idx : idx + 5}
                      tracksContext={results}
                    />
                  )
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Zero Results State */}
      {!loading && query && results.length === 0 && (
        <div className="p-12 rounded-2xl border border-dashed border-aether-border text-center flex flex-col items-center justify-center gap-3 max-w-md mx-auto my-8">
          <Music2 className="w-8 h-8 text-aether-muted mb-1" />
          <h3 className="text-sm font-semibold text-aether-text">
            No matching tracks found
          </h3>
          <p className="text-xs text-aether-subdued">
            We couldn&apos;t find matching tracks for &ldquo;{query}&rdquo;.
            Try searching by artist name, album, or explore curated soundscapes
            below.
          </p>
          <button
            onClick={() => setQuery("")}
            className="mt-2 px-4 py-2 rounded-xl bg-aether-surface hover:bg-aether-elevated border border-aether-border text-xs text-aether-text font-medium transition"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* Curated Soundscape Discovery Trays */}
      {!loading && !query && (
        <div className="flex flex-col gap-4 mt-2">
          <div className="flex items-center gap-2 border-b border-aether-border pb-3">
            <Disc className="w-4 h-4 text-aether-copper" />
            <h2 className="font-serif font-normal text-2xl text-aether-text tracking-[-0.01em]">
              Curated Soundscapes
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {MOODS.map((mood) => (
              <div
                key={mood.name}
                onClick={() => handleSelectQuery(mood.query || mood.name)}
                className={`p-5 rounded-xl bg-gradient-to-br ${mood.gradient} border border-aether-border hover:border-aether-copper/50 flex flex-col justify-between cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all shadow-sm group select-none`}
              >
                <span className="font-serif font-normal text-xl text-aether-text tracking-tight group-hover:text-aether-copper-bright transition">
                  {mood.name}
                </span>
                <span className="text-[11px] text-aether-subdued mt-4">
                  {mood.sub}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 p-6 md:p-8 flex flex-col gap-4">
          <div className="h-10 w-96 rounded-xl bg-aether-surface animate-pulse" />
          <div className="h-32 rounded-2xl bg-aether-surface animate-pulse mt-4" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
