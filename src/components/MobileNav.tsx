"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Search, Bookmark, LogIn, LogOut } from "lucide-react";
import { usePlayerStore } from "@/store/player-store";
import { useAuthStore } from "@/store/auth-store";

export function MobileNav() {
  const pathname = usePathname();
  const likedCount = usePlayerStore((state) => state.likedTrackIds.length);
  const { user, openAuthModal, openSecurityModal, signOut } = useAuthStore();

  return (
    <header className="md:hidden flex items-center justify-between gap-2 px-3 py-2 bg-aether-dark border-b border-aether-border shrink-0 z-30 select-none overflow-hidden">
      <Link href="/" className="flex items-center gap-1.5 shrink-0">
        <div className="w-7 h-7 rounded-lg overflow-hidden border border-aether-border bg-aether-elevated shrink-0">
          <img
            src="/branding/aether-logo.jpg"
            alt="Aether"
            className="w-full h-full object-cover"
          />
        </div>
        <span className="font-serif text-aether-text font-normal text-base tracking-tight">
          Aether
        </span>
      </Link>

      <nav className="flex items-center gap-0.5 min-w-0 shrink-0" aria-label="Mobile navigation">
        <Link
          href="/"
          className={`flex items-center gap-1 px-1.5 py-2 rounded-lg text-[10px] font-medium transition whitespace-nowrap ${
            pathname === "/"
              ? "text-aether-copper-bright bg-aether-elevated"
              : "text-aether-subdued hover:text-aether-text"
          }`}
        >
          <Compass className="w-3.5 h-3.5 shrink-0" />
          <span>Discover</span>
        </Link>
        <Link
          href="/search"
          className={`flex items-center gap-1 px-1.5 py-2 rounded-lg text-[10px] font-medium transition whitespace-nowrap ${
            pathname === "/search"
              ? "text-aether-copper-bright bg-aether-elevated"
              : "text-aether-subdued hover:text-aether-text"
          }`}
        >
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span>Search</span>
        </Link>
        <Link
          href="/collection/tracks"
          className={`flex items-center gap-1 px-1.5 py-2 rounded-lg text-[10px] font-medium transition relative whitespace-nowrap ${
            pathname === "/collection/tracks"
              ? "text-aether-copper-bright bg-aether-elevated"
              : "text-aether-subdued hover:text-aether-text"
          }`}
        >
          <Bookmark className="w-3.5 h-3.5 shrink-0" />
          <span>Vault</span>
          {likedCount > 0 && (
            <span className="w-1.5 h-1.5 rounded-full bg-aether-copper shrink-0" />
          )}
        </Link>

        {user ? (
          <div className="flex items-center gap-1 bg-aether-surface border border-aether-copper/30 px-1.5 py-1 rounded-lg ml-0.5">
            <button
              onClick={openSecurityModal}
              className="text-aether-text text-[10px] font-semibold max-w-[56px] truncate hover:text-aether-copper-bright transition"
              title="Account Security Center"
            >
              {user.email?.split("@")[0]}
            </button>
            <button
              onClick={signOut}
              className="p-1 text-aether-muted hover:text-rose-400 rounded transition"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button
            onClick={openAuthModal}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-medium text-aether-copper-bright hover:bg-aether-elevated transition border border-aether-copper/35 ml-0.5 whitespace-nowrap shrink-0"
            title="Sign In"
          >
            <LogIn className="w-3 h-3 shrink-0" />
            <span>Join</span>
          </button>
        )}
      </nav>
    </header>
  );
}
