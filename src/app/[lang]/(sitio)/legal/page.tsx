import type { Metadata } from "next";
import { pageI18n } from "@/lib/i18n/server";
import { getDict, isLocale } from "@/lib/i18n";
import { ExampleTag, PageTitle } from "@/components/ui";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLocale(lang) ? lang : "es").legal.title };
}

export default async function LegalPage({ params }: { params: Promise<{ lang: string }> }) {
  const { t } = await pageI18n(params);
  const sections = [
    { id: "terminos", title: t.legal.terms, body: t.legal.termsBody },
    { id: "cancelacion", title: t.legal.cancellation, body: t.legal.cancellationBody },
    { id: "privacidad", title: t.legal.privacy, body: t.legal.privacyBody },
  ];
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 pb-24 sm:px-6">
      <PageTitle title={t.legal.title} />
      <p className="mt-4">
        <ExampleTag>{t.legal.draft}</ExampleTag>
      </p>
      <nav className="mt-8 flex flex-wrap gap-2">
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="rounded-full border border-line-strong px-4 py-2 text-[14px] hover:border-ink"
          >
            {s.title}
          </a>
        ))}
      </nav>
      {sections.map((s) => (
        <section key={s.id} id={s.id} className="mt-12 scroll-mt-24 border-t border-line pt-8">
          <h2 className="font-display text-[26px] font-extrabold">{s.title}</h2>
          <ul className="mt-4 flex list-disc flex-col gap-3 pl-5 text-[15px] leading-relaxed text-soft">
            {s.body.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
