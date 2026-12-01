import Image from "next/image";
import { Plus, Star } from "lucide-react";
import { listWorks } from "@/lib/portfolio/data";
import { pageI18n } from "@/lib/i18n/server";
import { Badge, Button, ExampleTag, Panel, ScreenHeader } from "@/components/ui";

export default async function PanelPortfolio({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const works = await listWorks();
  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader title={t.panel.nav.portfolio} lead={t.panel.portfolioLead}>
        <Button>
          <Plus size={16} aria-hidden />
          {t.panel.addWork}
        </Button>
      </ScreenHeader>
      <Panel>
        <ul className="-my-2 divide-y divide-line">
          {works.map((w) => (
            <li key={w.slug} className="flex flex-wrap items-center gap-3 py-3">
              <div className="relative h-12 w-12 flex-none overflow-hidden rounded-lg bg-surface-2">
                <Image src={w.cover} alt="" fill sizes="48px" className="object-cover" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[15px] font-semibold">{w.title}</span>
                <span className="text-[12px] text-muted">
                  {t.portfolio.categories[w.category]} · {w.year} ·{" "}
                  {w.embed.provider === "soundcloud"
                    ? "SoundCloud"
                    : w.embed.provider === "self_hosted_video"
                      ? "Video"
                      : "—"}
                  {w.clientName ? ` · ${t.portfolio.client}: ${w.clientName}` : ""}
                </span>
              </div>
              {w.featured && (
                <Badge tone="accent" icon={false}>
                  <Star size={12} aria-hidden /> {t.panel.featuredLabel}
                </Badge>
              )}
              {w.real ? <Badge tone="good">{t.panel.published}</Badge> : <ExampleTag>{t.common.example}</ExampleTag>}
            </li>
          ))}
        </ul>
      </Panel>
      <p className="text-[12px] text-faint">
        {lang === "es"
          ? "Los trabajos de SoundCloud son reales; los demás son ejemplos."
          : "SoundCloud works are real; the rest are examples."}
      </p>
    </div>
  );
}
