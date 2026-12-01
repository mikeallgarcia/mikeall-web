import Image from "next/image";
import type { Metadata } from "next";
import { pageI18n } from "@/lib/i18n/server";
import { getDict, isLocale } from "@/lib/i18n";
import { ExampleTag, PageTitle } from "@/components/ui";

const GALLERY = ["evento-2394", "evento-2810", "evento-2366", "evento-2392", "evento-2380", "evento-2445"];

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLocale(lang) ? lang : "es").about.title };
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { t } = await pageI18n(params);
  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
        <div className="flex flex-col gap-6">
          <PageTitle title={t.about.title} lead={t.about.lead} />
          <ExampleTag>{t.common.exampleData}</ExampleTag>
          <div className="flex max-w-xl flex-col gap-4 text-[16px] leading-relaxed text-soft">
            {t.about.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-surface-2">
          <Image
            src="/images/mikeall-hero.jpg"
            alt="Mikeall García"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[68%_25%]"
          />
        </div>
      </div>

      <section className="mt-20">
        <h2 className="font-display text-[28px] font-extrabold">{t.about.gallery}</h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
          {GALLERY.map((name) => (
            <li key={name} className="relative aspect-square overflow-hidden rounded-2xl bg-surface-2">
              <Image
                src={`/images/${name}.jpg`}
                alt=""
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover"
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20 border-t border-line pt-10">
        <h2 className="font-display text-[28px] font-extrabold">{t.about.press}</h2>
        <p className="mt-3 text-[15px] text-muted">{t.about.pressEmpty}</p>
      </section>
    </div>
  );
}
