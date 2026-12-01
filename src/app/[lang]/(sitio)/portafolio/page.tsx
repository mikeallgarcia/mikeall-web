import Link from "next/link";
import type { Metadata } from "next";
import { listWorks } from "@/lib/portfolio/data";
import { pageI18n } from "@/lib/i18n/server";
import { getDict, href, isLocale } from "@/lib/i18n";
import type { WorkCategory } from "@/lib/types";
import { PageTitle, cx } from "@/components/ui";
import { WorkRow } from "@/components/work-row";

const CATEGORIES: WorkCategory[] = ["live", "production", "custom_song", "jingle", "mix_master"];

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLocale(lang) ? lang : "es").portfolio.title };
}

export default async function PortfolioPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { lang, t } = await pageI18n(params);
  const { categoria } = await searchParams;
  const active = CATEGORIES.find((c) => c === categoria);
  const works = await listWorks(active);

  const chip = (label: string, to: string, on: boolean) => (
    <Link
      key={to}
      href={to}
      aria-current={on ? "page" : undefined}
      className={cx(
        "inline-flex min-h-10 items-center rounded-full border px-4 text-[14px] whitespace-nowrap transition",
        on ? "border-ink bg-ink text-canvas" : "border-line-strong text-soft hover:border-ink",
      )}
    >
      {label}
    </Link>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
      <PageTitle title={t.portfolio.title} lead={t.portfolio.lead} />
      <nav aria-label={t.portfolio.title} className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4">
        {chip(t.portfolio.all, href(lang, "/portafolio"), !active)}
        {CATEGORIES.map((c) =>
          chip(t.portfolio.categories[c], `${href(lang, "/portafolio")}?categoria=${c}`, active === c),
        )}
      </nav>
      <ol className="mt-6 border-t border-line">
        {works.map((w, i) => (
          <WorkRow key={w.slug} work={w} index={i} lang={lang} t={t} />
        ))}
      </ol>
      {works.length === 0 && <p className="py-10 text-muted">{t.common.empty}</p>}
    </div>
  );
}
