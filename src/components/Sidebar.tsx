"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Search,
  Bookmark,
  Plus,
  ListMusic,
  User,
  LogOut,
  LogIn,
  UploadCloud,
  Disc,
  Keyboard,
  CloudUpload,
} from "lucide-react";
import { usePlayerStore } from "@/store/player-store";
import { useAuthStore } from "@/store/auth-store";
import { usePlaylistStore } from "@/store/playlist-store";

export function Sidebar() {
  const pathname = usePathname();
  const likedCount = usePlayerStore((state) => state.likedTrackIds.length);
  const { user, openAuthModal, openSecurityModal, signOut, initAuth } = useAuthStore();
  const {
    playlists,
    openCreateModal,
    openImportModal,
    fetchPlaylists,
    syncStatus,
    startBackgroundSync,
    syncAllLocalPlaylistsToCloud,
  } = usePlaylistStore();

  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const hasLocalPlaylists = playlists.some((p) => p.id.startsWith("local-pl-"));

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    if (user) {
      fetchPlaylists();
    }
  }, [user, fetchPlaylists]);

  // Automatically start background sync if any playlists contain pending tracks
  useEffect(() => {
    const hasPending = playlists.some((pl) =>
      pl.tracks?.some((t) => t.id.startsWith("pending:"))
    );
    if (hasPending && !syncStatus) {
      startBackgroundSync();
    }
  }, [playlists, syncStatus, startBackgroundSync]);

  return (
    <aside className="hidden md:flex w-64 bg-aether-dark border border-aether-border rounded-2xl flex-col p-4 select-none justify-between shadow-2xl shrink-0">
      <div className="flex flex-col gap-6 overflow-hidden">
        {/* Brand Header */}
        <div className="flex items-center gap-3.5 px-2 pt-2">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-aether-border bg-aether-elevated shrink-0">
            <img
              src="/branding/aether-logo.jpg"
              alt="Aether"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-aether-text font-normal text-2xl leading-none tracking-tight">
              Aether
            </span>
            <span className="text-[11px] text-aether-copper font-medium tracking-wide mt-0.5">
              Audio Studio
            </span>
          </div>
        </div>

        {/* Primary Navigation */}
        <nav className="flex flex-col gap-1.5" aria-label="Main navigation">
          <span className="text-[11px] font-semibold text-aether-muted px-3 mb-1">
            Menu
          </span>
          <Link
            href="/"
            className={`flex items-center gap-3.5 px-3 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 ${
              pathname === "/"
                ? "text-aether-copper-bright bg-aether-elevated border border-aether-copper/35"
                : "text-aether-subdued hover:text-aether-text hover:bg-aether-surface"
            }`}
          >
            <Compass className={`w-4 h-4 ${pathname === "/" ? "text-aether-copper" : ""}`} />
            <span>Discover</span>
          </Link>
          <Link
            href="/search"
            className={`flex items-center gap-3.5 px-3 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 ${
              pathname === "/search"
                ? "text-aether-copper-bright bg-aether-elevated border border-aether-copper/35"
                : "text-aether-subdued hover:text-aether-text hover:bg-aether-surface"
            }`}
          >
            <Search className={`w-4 h-4 ${pathname === "/search" ? "text-aether-copper" : ""}`} />
            <span>Search</span>
          </Link>
          <Link
            href="/collection/tracks"
            className={`flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 ${
              pathname === "/collection/tracks"
                ? "text-aether-copper-bright bg-aether-elevated border border-aether-copper/35"
                : "text-aether-subdued hover:text-aether-text hover:bg-aether-surface"
            }`}
          >
            <div className="flex items-center gap-3.5">
              <Bookmark className={`w-4 h-4 ${pathname === "/collection/tracks" ? "text-aether-copper" : ""}`} />
              <span>Vault</span>
            </div>
            {likedCount > 0 && (
              <span className="text-[10px] font-mono tabular-nums bg-aether-surface px-2 py-0.5 rounded-md border border-aether-border text-aether-copper-bright">
                {likedCount}
              </span>
            )}
          </Link>
        </nav>

        {/* Playlists Section */}
        <div className="flex flex-col gap-2 flex-1 overflow-hidden">
          <div className="flex items-center justify-between px-3">
            <span className="text-[11px] font-semibold text-aether-muted">
              Playlists
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={openImportModal}
                className="p-1 rounded-md text-aether-subdued hover:text-aether-copper-bright hover:bg-aether-elevated transition"
                title="Import Playlist (Spotify, YouTube, Deezer, Apple Music, CSV)"
                aria-label="Import playlist"
              >
                <UploadCloud className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => openCreateModal("create")}
                className="p-1 rounded-md text-aether-subdued hover:text-aether-copper-bright hover:bg-aether-elevated transition"
                title="Create New Blank Playlist"
                aria-label="Create new playlist"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Background Audio Sync Status Pill */}
          {syncStatus && syncStatus.isSyncing && (
            <div className="mx-1 px-2.5 py-1.5 rounded-xl bg-aether-copper/10 border border-aether-copper/30 flex items-center gap-2 text-[11px] text-aether-copper-bright">
              <Disc className="w-3 h-3 animate-spin text-aether-copper shrink-0" />
              <span className="truncate">
                Syncing audio: <span className="font-mono tabular-nums">{syncStatus.resolved}/{syncStatus.total}</span>
              </span>
            </div>
          )}

          <div className="flex flex-col gap-1 overflow-y-auto max-h-48 pr-1">
            {playlists.length === 0 ? (
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => openCreateModal("create")}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-aether-muted hover:text-aether-copper-bright hover:bg-aether-elevated/60 transition text-left"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="text-[11px]">New Playlist...</span>
                </button>
                <button
                  onClick={openImportModal}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-aether-muted hover:text-aether-copper-bright hover:bg-aether-elevated/60 transition text-left"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span className="text-[11px]">Import Playlist...</span>
                </button>
              </div>
            ) : (
              <>
                {playlists.map((pl) => {
                  const isLocal = pl.id.startsWith("local-pl-");
                  return (
                    <Link
                      key={pl.id}
                      href={`/playlist/${pl.id}`}
                      className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs truncate transition ${
                        pathname === `/playlist/${pl.id}`
                          ? "text-aether-copper-bright bg-aether-elevated border border-aether-copper/25"
                          : "text-aether-subdued hover:text-aether-text hover:bg-aether-surface"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ListMusic className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{pl.name}</span>
                      </div>
                      {isLocal && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-aether-copper/80 shrink-0 group-hover:scale-125 transition"
                          title="Local Vault collection"
                        />
                      )}
                    </Link>
                  );
                })}

                {user && hasLocalPlaylists && (
                  <button
                    onClick={async () => {
                      setIsSyncingAll(true);
                      await syncAllLocalPlaylistsToCloud();
                      setIsSyncingAll(false);
                    }}
                    disabled={isSyncingAll}
                    className="w-full mt-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-aether-copper/10 hover:bg-aether-copper/20 border border-aether-copper/30 text-aether-copper-bright text-[11px] font-medium transition"
                    title="Upload all local playlists to Supabase Cloud"
                  >
                    <CloudUpload
                      className={`w-3 h-3 ${isSyncingAll ? "animate-bounce" : ""}`}
                    />
                    <span>
                      {isSyncingAll
                        ? "Syncing Vault..."
                        : "Sync Vault to Cloud"}
                    </span>
                  </button>
                )}

                <div className="pt-1.5 flex items-center gap-1 border-t border-aether-border mt-1">
                  <button
                    onClick={() => openCreateModal("create")}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] text-aether-muted hover:text-aether-copper-bright hover:bg-aether-surface transition"
                    title="Create New Playlist"
                  >
                    <Plus className="w-3 h-3" />
                    <span>New</span>
                  </button>
                  <button
                    onClick={openImportModal}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] text-aether-muted hover:text-aether-copper-bright hover:bg-aether-surface transition"
                    title="Import Playlist"
                  >
                    <UploadCloud className="w-3 h-3" />
                    <span>Import</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* User Auth Section */}
      <div className="pt-3 border-t border-aether-border">
        {user ? (
          <div className="flex items-center justify-between p-2 rounded-xl bg-aether-surface border border-aether-border">
            <button
              onClick={openSecurityModal}
              className="flex items-center gap-2.5 min-w-0 pr-1 text-left hover:opacity-90 transition group flex-1"
              title="Open Account Security Center"
            >
              <div className="w-7 h-7 rounded-lg bg-aether-copper/15 border border-aether-copper/30 flex items-center justify-center text-aether-copper shrink-0 group-hover:border-aether-copper transition">
                <User className="w-4 h-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-aether-text text-[11px] font-semibold truncate group-hover:text-aether-copper-bright transition">
                  {user.email?.split("@")[0]}
                </span>
                <span className="text-[10px] text-aether-copper truncate">
                  Security &amp; Key
                </span>
              </div>
            </button>
            <button
              onClick={signOut}
              className="p-1.5 text-aether-muted hover:text-rose-400 rounded-lg hover:bg-aether-elevated transition"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={openAuthModal}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-aether-surface hover:bg-aether-elevated border border-aether-copper/35 hover:border-aether-copper text-aether-copper-bright font-medium text-xs transition shadow-sm"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In / Join</span>
          </button>
        )}

        <button
          onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "?" }))}
          className="flex items-center justify-between w-full px-2.5 py-1.5 rounded-lg text-[11px] text-aether-muted hover:text-aether-text hover:bg-aether-surface transition mt-2"
          title="View Keyboard Shortcuts (?)"
        >
          <span className="flex items-center gap-2">
            <Keyboard className="w-3.5 h-3.5 text-aether-copper" />
            <span>Hotkeys</span>
          </span>
          <kbd className="px-1.5 py-0.5 rounded bg-aether-surface border border-aether-border font-mono text-[10px] text-aether-copper-bright">
            ?
          </kbd>
        </button>
      </div>
    </aside>
  );
}
