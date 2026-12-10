"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { liveVideo } from "@/config/live";
import { useI18n } from "./i18n-provider";
import { usePlayer } from "./player";

/**
 * Show en vivo con sonido real. Muestra la foto con un botón de play y solo al tocarlo carga el
 * reproductor de YouTube (youtube-nocookie), ya sonando. Pausa el reproductor del sitio para no mezclar audio.
 */
export function LiveVideo() {
  const { lang } = useI18n();
  const { stop } = usePlayer();
  const [playing, setPlaying] = useState(false);
  const title = liveVideo.title[lang];
  const cta = lang === "en" ? "Play with sound" : "Dale play con sonido";

  if (playing)
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-3xl bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${liveVideo.id}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full"
        />
      </div>
    );

  return (
    <button
      type="button"
      onClick={() => {
        stop();
        setPlaying(true);
      }}
      aria-label={`${cta}: ${title} (YouTube)`}
      className="group relative aspect-video w-full cursor-pointer overflow-hidden rounded-3xl bg-black text-left"
    >
      <Image
        src={liveVideo.poster}
        alt=""
        fill
        sizes="(min-width: 1024px) 55vw, 100vw"
        className="object-cover opacity-80 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-90"
      />
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-14 w-14 -translate-y-4 items-center justify-center rounded-full bg-accent text-on-accent shadow-2xl shadow-black/50 transition group-hover:scale-110 group-focus-visible:scale-110 sm:h-24 sm:w-24 sm:translate-y-0">
          <Play className="ml-1 h-6 w-6 fill-current sm:ml-1.5 sm:h-9 sm:w-9" aria-hidden />
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 sm:p-6">
        <span className="hidden text-[11px] font-bold tracking-[0.2em] text-accent-bright uppercase sm:block">
          {cta}
        </span>
        <span className="font-display text-[15px] leading-tight font-bold text-white sm:text-[clamp(1.15rem,2.2vw,1.6rem)]">
          {title}
        </span>
      </span>
    </button>
  );
}
