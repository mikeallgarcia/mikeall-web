import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TabBar } from "@/components/tab-bar";
import { QuoteFunnel } from "@/components/quote-funnel";
import { getDict, isLocale } from "@/lib/i18n";

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: raw } = await params;
  const lang = isLocale(raw) ? raw : "es";
  const t = getDict(lang);
  return (
    <>
      <SiteHeader />
      <main id="contenido">{children}</main>
      <SiteFooter lang={lang} t={t} />
      <TabBar />
      <QuoteFunnel />
    </>
  );
}
