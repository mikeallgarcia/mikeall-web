import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { pageI18n } from "@/lib/i18n/server";
import { getDict, isLocale } from "@/lib/i18n";
import { PageTitle } from "@/components/ui";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLocale(lang) ? lang : "es").faq.title };
}

export default async function FaqPage({ params }: { params: Promise<{ lang: string }> }) {
  const { t } = await pageI18n(params);
  return (
    <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
      <PageTitle title={t.faq.title} />
      <div className="mt-10 border-t border-line">
        {t.faq.items.map((item) => (
          <details key={item.q} className="group border-b border-line">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
              {item.q}
              <ChevronDown size={20} aria-hidden className="flex-none text-muted transition group-open:rotate-180" />
            </summary>
            <p className="pb-5 text-[15px] leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
