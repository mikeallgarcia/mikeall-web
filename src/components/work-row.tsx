import Image from "next/image";
import { Video } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/es";
import type { Work } from "@/lib/types";
import { PlayButton } from "./player";
import { ExampleTag } from "./ui";

/** Fila de un trabajo: se escucha ahí mismo. Los trabajos los maneja Mikeall desde su panel. */
export function WorkRow({ work, index, lang, t }: { work: Work; index: number; lang: Locale; t: Dict }) {
  return (
    <li className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-line py-4 transition hover:bg-surface/60 sm:grid-cols-[2.5rem_64px_1fr_auto_auto] sm:gap-5 sm:px-2">
      <span className="hidden font-display text-[15px] font-bold text-faint tabular-nums sm:block">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="relative h-16 w-16 overflow-hidden rounded-lg bg-surface-2">
        <Image
          src={work.cover}
          alt=""
          fill
          sizes="64px"
          className="object-cover transition duration-500 group-hover:scale-110"
        />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <span className="truncate text-[16px] font-semibold">{work.title}</span>
        <span className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
          {t.portfolio.categories[work.category]} · {work.year}
          {work.clientName && <span className="text-faint">· {work.clientName}</span>}
          {!work.real && <ExampleTag>{t.common.example}</ExampleTag>}
        </span>
      </div>
      <span className="hidden text-[13px] text-faint md:block">{work.role[lang]}</span>
      {work.embed.provider === "soundcloud" ? (
        <PlayButton track={{ slug: work.slug, title: work.title, soundcloudUrl: work.embed.url }} />
      ) : work.embed.provider === "self_hosted_video" ? (
        <a
          href="#en-vivo"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-[13px] font-semibold hover:border-ink"
        >
          <Video size={16} aria-hidden />
          Video
        </a>
      ) : (
        <span className="text-right text-[12px] text-faint">{t.portfolio.noAudio}</span>
      )}
    </li>
  );
}
