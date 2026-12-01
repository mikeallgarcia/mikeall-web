"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Fondo del inicio: un loop corto armado con clips de los eventos de Mikeall (público, tarima, equipo).
 * Sin sonido, se pausa con un botón (WCAG 2.2.2) y no arranca si la persona pidió menos movimiento.
 */
export function HeroVideo({
  src,
  poster,
  pauseLabel,
  playLabel,
}: {
  src: string;
  poster: string;
  pauseLabel: string;
  playLabel: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => undefined);
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => undefined);
    else v.pause();
  };

  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? pauseLabel : playLabel}
        className="absolute top-24 right-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur transition hover:bg-black/60 sm:right-6 lg:top-auto lg:bottom-2.5"
      >
        {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden className="translate-x-px" />}
      </button>
    </>
  );
}

/** Palabra que va cambiando en el título ("Música para tu boda / tu marca / tu evento…"). */
export function RotatingWord({ words, className }: { words: string[]; className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % words.length), 2400);
    return () => window.clearInterval(id);
  }, [words.length]);
  return (
    <span className={className}>
      <span className="sr-only">{words.join(", ")}</span>
      <span key={i} aria-hidden className="mg-word inline-block">
        {words[i]}
      </span>
    </span>
  );
}
