import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { activeServices } from "@/config/services";
import { pageI18n } from "@/lib/i18n/server";
import { getDict, href, isLocale } from "@/lib/i18n";
import { money } from "@/lib/format";
import { PageTitle, SectionTitle } from "@/components/ui";
import { RequestForm } from "@/components/request-form";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLocale(lang) ? lang : "es").services.title };
}

export default async function ServicesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const services = activeServices();
  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
      <PageTitle title={t.services.title} lead={t.services.lead} />
      <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <li key={s.slug}>
            <Link href={href(lang, `/servicios/${s.slug}`)} className="group flex flex-col gap-4">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-2">
                <Image
                  src={s.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="font-display text-[24px] leading-tight font-extrabold group-hover:text-accent-ink">
                    {s.title[lang]}
                  </span>
                  <span className="text-[14px] text-muted">{s.tagline[lang]}</span>
                  <span className="pt-1 text-[14px] text-soft">
                    {s.basePrice !== null
                      ? `${t.common.from} ${money(s.basePrice, lang)} ${s.unit[lang]}`
                      : t.common.quoteOnly}
                  </span>
                </div>
                <ArrowUpRight size={20} aria-hidden className="mt-1 flex-none text-faint group-hover:text-accent-ink" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[12px] text-faint">{t.common.priceExample}</p>

      <section id="solicitud" className="mt-24 grid scroll-mt-24 gap-10 lg:grid-cols-[1fr_1.4fr]">
        <SectionTitle title={t.services.requestTitle} lead={t.services.requestLead} />
        <RequestForm />
      </section>
    </div>
  );
}
