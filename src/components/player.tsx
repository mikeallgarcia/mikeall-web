"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Pause, Play, X } from "lucide-react";
import { href } from "@/lib/i18n/config";
import { useI18n } from "./i18n-provider";
import { cx } from "./ui";

/**
 * Reproductor que sigue sonando al navegar: vive en el layout, así que no se desmonta al cambiar de página.
 * Usa el reproductor oficial de SoundCloud (embed). Fase 1 suma audio propio y YouTube/Spotify por la misma interfaz.
 */
export type Track = { slug: string; title: string; soundcloudUrl: string };

const PlayerContext = createContext<{ current: Track | null; play: (t: Track) => void; stop: () => void } | null>(null);

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer fuera de PlayerProvider");
  return ctx;
}

function embedSrc(url: string) {
  const params = new URLSearchParams({
    url,
    color: "#ff3e9a",
    auto_play: "true",
    hide_related: "true",
    show_comments: "false",
    show_user: "false",
    show_reposts: "false",
    show_teaser: "false",
  });
  return `https://w.soundcloud.com/player/?${params.toString()}`;
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState<Track | null>(null);
  return (
    <PlayerContext.Provider value={{ current, play: setCurrent, stop: () => setCurrent(null) }}>
      {children}
      <PlayerBar />
    </PlayerContext.Provider>
  );
}

function PlayerBar() {
  const { lang, t } = useI18n();
  const { current, stop } = usePlayer();
  // Le dice al botón flotante del demo cuánto subir para no quedar debajo del reproductor.
  useEffect(() => {
    document.documentElement.style.setProperty("--player-h", current ? "64px" : "0px");
  }, [current]);
  if (!current) return null;
  return (
    <div
      role="region"
      aria-label={t.player.nowPlaying}
      className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 border-t border-line bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85 lg:bottom-0"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
        <div className="flex min-w-0 flex-[0_1_260px] flex-col">
          <span className="text-[11px] text-faint">{t.player.nowPlaying}</span>
          <a href={href(lang, "/#musica")} className="truncate text-[14px] font-semibold hover:underline">
            {current.title}
          </a>
        </div>
        <iframe
          key={current.soundcloudUrl}
          title={current.title}
          src={embedSrc(current.soundcloudUrl)}
          allow="autoplay"
          className="h-[20px] min-w-0 flex-1"
        />
        <button
          type="button"
          onClick={stop}
          aria-label={t.player.close}
          className="flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
    </div>
  );
}

export function PlayButton({ track, size = "md", label }: { track: Track; size?: "md" | "lg"; label?: string }) {
  const { t } = useI18n();
  const { current, play, stop } = usePlayer();
  const playing = current?.soundcloudUrl === track.soundcloudUrl;
  return (
    <button
      type="button"
      onClick={() => (playing ? stop() : play(track))}
      aria-pressed={playing}
      aria-label={`${playing ? t.common.pause : t.common.listen}: ${track.title}`}
      className={cx(
        "inline-flex flex-none cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition",
        playing ? "bg-ink text-canvas" : "bg-accent text-on-accent hover:brightness-110",
        size === "lg" ? "h-14 min-w-14 px-5 text-[15px]" : "h-11 min-w-11 px-4 text-[13px]",
      )}
    >
      {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden className="translate-x-px" />}
      {label !== undefined ? label : playing ? t.common.playing : t.common.listen}
    </button>
  );
}
