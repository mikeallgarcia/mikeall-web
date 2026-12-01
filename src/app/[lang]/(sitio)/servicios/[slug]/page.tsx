import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Check } from "lucide-react";
import { activeServices, getService } from "@/config/services";
import { pageI18n } from "@/lib/i18n/server";
import { fmt, href } from "@/lib/i18n/config";
import { money } from "@/lib/format";
import { busySlots } from "@/lib/sessions/data";
import { listWorks } from "@/lib/portfolio/data";
import { ExampleTag, SectionTitle } from "@/components/ui";
import { RequestForm } from "@/components/request-form";
import { MasterOrder } from "@/components/master-order";
import { BookingFlow } from "@/components/booking-flow";
import { WorkRow } from "@/components/work-row";

// Las horas ocupadas del calendario son relativas a hoy: se recalculan cada hora.
export const revalidate = 3600;

export function generateStaticParams() {
  return activeServices().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const s = getService(slug);
  return { title: s ? s.title[lang === "en" ? "en" : "es"] : undefined };
}

export default async function ServicePage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { slug } = await params;
  const { lang, t } = await pageI18n(params);
  const service = getService(slug);
  if (!service) notFound();

  const busy = service.type === "recording_session" ? await busySlots() : [];
  const related = service.type === "live_show" ? (await listWorks("live")).slice(0, 3) : [];

  const facts = [
    service.turnaroundDays ? fmt(t.services.turnaround, { days: service.turnaroundDays }) : null,
    service.revisionsIncluded === 1
      ? t.services.revision
      : service.revisionsIncluded
        ? fmt(t.services.revisions, { n: service.revisionsIncluded })
        : null,
    service.depositPercent < 100 ? fmt(t.services.deposit, { percent: service.depositPercent }) : null,
  ].filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
      <Link
        href={href(lang, "/servicios")}
        className="inline-flex items-center gap-2 text-[14px] text-muted hover:text-ink"
      >
        <ArrowLeft size={16} aria-hidden />
        {t.services.title}
      </Link>

      <section className="mt-6 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div className="flex flex-col gap-5">
          <h1 className="font-display text-[clamp(2.6rem,8vw,6rem)] leading-[0.9] font-black tracking-[-0.035em] uppercase [font-stretch:75%]">
            {service.title[lang]}
          </h1>
          <p className="max-w-xl text-[18px] leading-relaxed text-muted">{service.description[lang]}</p>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {service.basePrice !== null ? (
              <>
                <span className="text-[14px] text-muted">{t.common.from}</span>
                <span className="font-display text-[40px] leading-none font-extrabold tabular-nums">
                  {money(service.basePrice, lang)}
                </span>
                <span className="text-[14px] text-muted">{service.unit[lang]}</span>
                <ExampleTag>{t.common.priceExample}</ExampleTag>
              </>
            ) : (
              <span className="font-display text-[28px] font-extrabold">{t.common.quoteOnly}</span>
            )}
          </div>
          {facts.length > 0 && <p className="text-[14px] text-soft">{facts.join(" · ")}</p>}
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-surface-2">
          <Image
            src={service.image}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section className="mt-16 grid gap-10 border-t border-line pt-10 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-[24px] font-extrabold">{t.services.includes}</h2>
          <ul className="flex flex-col gap-3">
            {service.includes[lang].map((item) => (
              <li key={item} className="flex gap-3 text-[15px]">
                <Check size={18} aria-hidden className="mt-0.5 flex-none text-accent-ink" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-[24px] font-extrabold">{t.services.how}</h2>
          <ol className="flex flex-col gap-3">
            {service.steps[lang].map((step, i) => (
              <li key={step} className="flex gap-3 text-[15px]">
                <span className="w-6 flex-none font-display font-extrabold text-accent-ink tabular-nums">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {service.type === "live_show" && (
        <section className="mt-16 grid gap-6">
          <video
            src="/video/en-vivo.mp4"
            poster="/images/en-vivo-poster.jpg"
            controls
            playsInline
            preload="none"
            className="aspect-video w-full rounded-3xl bg-black object-cover"
          />
          {related.length > 0 && (
            <ol className="border-t border-line">
              {related.map((w, i) => (
                <WorkRow key={w.slug} work={w} index={i} lang={lang} t={t} />
              ))}
            </ol>
          )}
        </section>
      )}

      {service.type === "mix_master" ? (
        <section id="pedido" className="mt-20 grid scroll-mt-24 gap-10 lg:grid-cols-[1fr_1.2fr]">
          <SectionTitle title={t.master.title} lead={service.tagline[lang]} />
          <MasterOrder />
        </section>
      ) : service.type === "recording_session" ? (
        <section id="reserva" className="mt-20 flex scroll-mt-24 flex-col gap-8">
          <SectionTitle title={t.booking.title} lead={service.tagline[lang]} />
          <BookingFlow busy={busy} />
        </section>
      ) : (
        <section id="solicitud" className="mt-20 grid scroll-mt-24 gap-10 lg:grid-cols-[1fr_1.4fr]">
          <SectionTitle title={t.services.requestTitle} lead={t.services.requestLead} />
          <RequestForm fixedSlug={service.slug} />
        </section>
      )}
    </div>
  );
}
