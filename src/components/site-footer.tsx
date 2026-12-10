import { ArrowRight } from "lucide-react";
import { site } from "@/config/site";
import { appHref } from "@/config/urls";
import { href, type Locale } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/es";
import { SECTIONS } from "@/config/sections";
import { Wordmark } from "./wordmark";

export function SiteFooter({ lang, t }: { lang: Locale; t: Dict }) {
  const col = "flex flex-col gap-2.5 text-[14px] text-muted";
  const en = lang === "en";
  return (
    <footer className="border-t border-line pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <a
          href="#cotizar"
          className="group flex flex-col gap-4 border-b border-line pb-14 sm:flex-row sm:items-end sm:justify-between"
        >
          <span className="font-display text-[clamp(2.6rem,8vw,6.5rem)] leading-[0.88] font-black tracking-[-0.04em] uppercase [font-stretch:72%]">
            {en ? "Let's make" : "Hagamos"}
            <br />
            <span className="text-accent-ink">{en ? "your music." : "tu música."}</span>
          </span>
          <span className="inline-flex min-h-14 items-center gap-2 self-start rounded-full bg-accent px-7 font-display text-[16px] font-bold text-on-accent transition group-hover:bg-accent-soft sm:self-auto">
            {en ? "Get a quote" : "Cotizar ahora"} <ArrowRight size={18} aria-hidden />
          </span>
        </a>
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <Wordmark className="h-14 self-start" />
          <p className="max-w-xs text-[14px] text-muted">{t.footer.tagline}</p>
          <p className="text-[13px] text-faint">{site.city}</p>
        </div>
        <div className={col}>
          {SECTIONS.map((s) => (
            <a key={s.id} href={href(lang, `/#${s.id}`)} className="hover:text-ink">
              {s[lang]}
            </a>
          ))}
        </div>
        <div className={col}>
          <a href="#agendar" className="hover:text-ink">
            {en ? "Book a call" : "Agendar una llamada"}
          </a>
          <a href={href(lang, "/#preguntas")} className="hover:text-ink">
            {t.footer.faq}
          </a>
          <a href={href(lang, "/legal")} className="hover:text-ink">
            {t.footer.legal}
          </a>
          <a href={appHref(lang, "/cuenta")} className="hover:text-ink">
            {t.nav.account}
          </a>
        </div>
        <div className={col}>
          <a href={site.social.instagram} target="_blank" rel="noreferrer" className="hover:text-ink">
            Instagram
          </a>
          <a href={site.social.soundcloud} target="_blank" rel="noreferrer" className="hover:text-ink">
            SoundCloud
          </a>
          <a href={site.social.facebook} target="_blank" rel="noreferrer" className="hover:text-ink">
            Facebook
          </a>
          <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-ink">
            WhatsApp
          </a>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-4 py-5 text-[12px] text-faint sm:px-6">
          <span>
            © {new Date().getFullYear()} Mikeall García. {t.footer.rights}
          </span>
          <span>{t.footer.poweredBy}</span>
        </div>
      </div>
    </footer>
  );
}
