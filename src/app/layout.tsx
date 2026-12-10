import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { MobileNav } from "@/components/MobileNav";
import { PlayerBar } from "@/components/PlayerBar";
import { LyricsModal } from "@/components/LyricsModal";
import { AuthModal } from "@/components/AuthModal";
import { CreatePlaylistModal } from "@/components/CreatePlaylistModal";
import { AuthInitializer } from "@/components/AuthInitializer";
import { TrackContextMenu } from "@/components/TrackContextMenu";
import { QueueDrawer } from "@/components/QueueDrawer";
import { KeyboardShortcutsModal } from "@/components/KeyboardShortcutsModal";
import { AudioVisualizerModal } from "@/components/AudioVisualizerModal";
import { AudioEqualizerModal } from "@/components/AudioEqualizerModal";
import { SleepTimerModal } from "@/components/SleepTimerModal";
import { AudioDynamicsModal } from "@/components/AudioDynamicsModal";
import { EditPlaylistModal } from "@/components/EditPlaylistModal";
import { AccountSecurityModal } from "@/components/AccountSecurityModal";
import { AppIntroSplash } from "@/components/AppIntroSplash";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aether: Audiophile Music",
  description: "Minimalist, zero-storage high-fidelity music player with cloud sync",
  applicationName: "Aether",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Aether",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0A09",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="h-screen w-screen flex flex-col bg-aether-black text-aether-text font-sans overflow-hidden antialiased">
        {/* Mobile Navigation Header (< md) */}
        <MobileNav />

        {/* Main Application Area (Sidebar + Canvas) */}
        <div className="flex-1 flex overflow-hidden p-2 md:p-3 md:pb-24 gap-3">
          <Sidebar />
          <main className="flex-1 bg-aether-dark rounded-xl md:rounded-2xl border border-aether-border overflow-y-auto relative flex flex-col shadow-2xl pb-44 md:pb-10">
            {children}
            {/* Bottom spacer for floating dynamic island on mobile */}
            <div className="h-12 md:h-4 shrink-0" />
          </main>
        </div>

        {/* Floating Dynamic Island Luxury Player Bar */}
        <PlayerBar />

        {/* Session Initializer */}
        <AuthInitializer />

        {/* Modals & Overlays */}
        <LyricsModal />
        <AuthModal />
        <AccountSecurityModal />
        <CreatePlaylistModal />
        <TrackContextMenu />
        <QueueDrawer />
        <KeyboardShortcutsModal />
        <AudioVisualizerModal />
        <AudioEqualizerModal />
        <SleepTimerModal />
        <AudioDynamicsModal />
        <EditPlaylistModal />

        {/* Audiophile Boot Sequence */}
        <AppIntroSplash />
      </body>
    </html>
  );
}
