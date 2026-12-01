import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getWork, listWorks } from "@/lib/portfolio/data";
import { pageI18n } from "@/lib/i18n/server";
import { href } from "@/lib/i18n/config";
import { services } from "@/config/services";
import { Badge, ButtonLink, ExampleTag } from "@/components/ui";
import { PlayButton } from "@/components/player";
import { WorkRow } from "@/components/work-row";

const SERVICE_FOR: Record<string, string> = {
  custom_song: "cancion-a-la-medida",
  jingle: "jingles",
  live: "en-vivo",
  production: "sesiones-de-grabacion",
  mix_master: "mezcla-y-masterizacion",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const work = await getWork(slug);
  return { title: work?.title ?? "Portafolio" };
}

export default async function WorkPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { slug } = await params;
  const { lang, t } = await pageI18n(params);
  const work = await getWork(slug);
  if (!work) notFound();
  const others = (await listWorks()).filter((w) => w.slug !== work.slug).slice(0, 3);
  const service = services.find((s) => s.slug === SERVICE_FOR[work.category]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
      <Link
        href={href(lang, "/portafolio")}
        className="inline-flex items-center gap-2 text-[14px] text-muted hover:text-ink"
      >
        <ArrowLeft size={16} aria-hidden />
        {t.portfolio.title}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1fr]">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent" icon={false}>
              {t.portfolio.categories[work.category]}
            </Badge>
            {work.real ? (
              <Badge tone="good">{t.portfolio.realWork}</Badge>
            ) : (
              <ExampleTag>{t.portfolio.exampleWork}</ExampleTag>
            )}
          </div>
          <h1 className="font-display text-[clamp(2.2rem,6vw,4.2rem)] leading-[0.95] font-extrabold tracking-[-0.03em] [font-stretch:85%]">
            {work.title}
          </h1>
          <p className="max-w-xl text-[17px] leading-relaxed text-muted">{work.description[lang]}</p>

          {work.embed.provider === "soundcloud" && (
            <div className="flex flex-col gap-3">
              <PlayButton track={{ slug: work.slug, title: work.title, soundcloudUrl: work.embed.url }} size="lg" />
            </div>
          )}
          {work.embed.provider === "none" && <p className="text-[14px] text-faint">{t.portfolio.noAudio}</p>}

          <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 text-[14px] sm:grid-cols-3">
            <div>
              <dt className="text-faint">{t.portfolio.role}</dt>
              <dd className="mt-1">{work.role[lang]}</dd>
            </div>
            <div>
              <dt className="text-faint">{t.portfolio.year}</dt>
              <dd className="mt-1 tabular-nums">{work.year}</dd>
            </div>
            {work.clientName && (
              <div>
                <dt className="text-faint">{t.portfolio.client}</dt>
                <dd className="mt-1">{work.clientName}</dd>
              </div>
            )}
            <div className="col-span-full">
              <dt className="text-faint">{t.portfolio.credits}</dt>
              <dd className="mt-1">{work.credits.map((c) => `${c.name} (${c.role})`).join(", ")}</dd>
            </div>
          </dl>

          {service && (
            <ButtonLink
              href={href(
                lang,
                `/servicios/${service.slug}${service.type === "mix_master" ? "#pedido" : service.type === "recording_session" ? "#reserva" : "#solicitud"}`,
              )}
              className="self-start"
            >
              {t.portfolio.hireSimilar}
              <ArrowRight size={16} aria-hidden />
            </ButtonLink>
          )}
        </div>

        <div>
          {work.embed.provider === "self_hosted_video" ? (
            <video
              src={work.embed.url}
              poster={work.embed.poster}
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full rounded-3xl bg-black object-cover"
            />
          ) : (
            <div className="relative aspect-square overflow-hidden rounded-3xl bg-surface-2">
              <Image src={work.cover} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
          )}
        </div>
      </div>

      <section className="mt-20">
        <h2 className="font-display text-[28px] font-extrabold">{t.portfolio.related}</h2>
        <ol className="mt-4 border-t border-line">
          {others.map((w, i) => (
            <WorkRow key={w.slug} work={w} index={i} lang={lang} t={t} />
          ))}
        </ol>
      </section>
    </div>
  );
}
