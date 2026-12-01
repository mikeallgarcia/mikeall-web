"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Menu, UserRound, X } from "lucide-react";
import { SECTIONS } from "@/config/sections";
import { appHref } from "@/config/urls";
import { usePathname } from "next/navigation";
import { href, stripLocale } from "@/lib/i18n/config";
import { useI18n } from "./i18n-provider";
import { CurrencySwitch } from "./currency-switch";
import { LangSwitch } from "./lang-switch";
import { ThemeToggle } from "./theme-toggle";
import { cx } from "./ui";
import { Wordmark } from "./wordmark";

export { Wordmark };

/** Sección visible ahora mismo (para marcarla en el menú). */
export function useActiveSection() {
  const [active, setActive] = useState<string>("inicio");
  useEffect(() => {
    const ids = ["inicio", ...SECTIONS.map((s) => s.id)];
    const els = ids.map((id) => document.getElementById(id)).filter((x): x is HTMLElement => Boolean(x));
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

/**
 * Barra de arriba, como la de dB Studios: transparente sobre el video del inicio y, al bajar,
 * se convierte en una barra flotante con bordes redondeados. Un solo botón de acción: Cotizar.
 */
export function SiteHeader() {
  const { lang, t } = useI18n();
  // Fuera del inicio no hay video detrás: la barra va sólida desde arriba.
  const home = stripLocale(usePathname()) === "/";
  const [pastTop, setPastTop] = useState(false);
  const scrolled = pastTop || !home;
  const [open, setOpen] = useState(false);
  const active = useActiveSection();

  useEffect(() => {
    const on = () => setPastTop(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, [open]);

  const cta = lang === "en" ? "Get a quote" : "Cotizar";
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-2 pt-2 sm:px-4 sm:pt-3">
      <div
        className={cx(
          "mx-auto flex h-[60px] max-w-7xl items-center gap-3 rounded-2xl px-3 transition-[background,border-color,box-shadow] duration-300 sm:px-4",
          scrolled || open
            ? "border border-line bg-canvas/85 shadow-xl shadow-black/30 backdrop-blur-xl"
            : "border border-transparent",
        )}
      >
        <a
          href={href(lang, "/#inicio")}
          aria-label="Mikeall García"
          className="mr-auto text-white"
          data-on-video={!scrolled}
        >
          <Wordmark className={cx("h-10 sm:h-11", scrolled || open ? "text-ink" : "text-white")} />
        </a>
        <nav aria-label={t.common.menu} className="hidden items-center gap-0.5 lg:flex">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={active === s.id ? "true" : undefined}
              className={cx(
                "relative rounded-full px-3.5 py-2 text-[14px] font-medium transition",
                scrolled
                  ? active === s.id
                    ? "text-ink"
                    : "text-muted hover:text-ink"
                  : "text-white/80 hover:text-white",
              )}
            >
              {s[lang]}
              {active === s.id && scrolled && (
                <span aria-hidden className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-accent" />
              )}
            </a>
          ))}
        </nav>
        <div className={cx("flex items-center gap-0.5", !scrolled && !open && "text-white [&_button]:text-white")}>
          <LangSwitch />
          <CurrencySwitch />
          <ThemeToggle />
          <a
            href={appHref(lang, "/cuenta")}
            aria-label={t.nav.account}
            title={t.nav.account}
            className="hidden h-10 items-center gap-2 rounded-full px-3 text-[13px] font-medium hover:bg-surface-2/60 sm:flex"
          >
            <UserRound size={17} aria-hidden />
            <span className="hidden xl:inline">{t.nav.account}</span>
          </a>
          <a
            href="#cotizar"
            className="ml-1 hidden min-h-10 items-center gap-1.5 rounded-full bg-accent px-4 text-[13px] font-bold text-on-accent transition hover:bg-accent-soft sm:inline-flex"
          >
            {cta}
            <ArrowRight size={15} aria-hidden />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={t.common.menu}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full hover:bg-surface-2/60 lg:hidden"
          >
            {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="menu-movil"
          aria-label={t.common.menu}
          className="mg-funnel-in mx-auto mt-2 max-w-7xl rounded-2xl border border-line bg-canvas/95 px-4 pb-5 shadow-xl backdrop-blur-xl lg:hidden"
        >
          <ul className="flex flex-col">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={() => setOpen(false)}
                  className="flex min-h-14 items-center justify-between border-b border-line font-display text-[26px] font-extrabold [font-stretch:85%]"
                >
                  {s[lang]}
                  <ArrowRight size={18} aria-hidden className="text-faint" />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <a
              href={appHref(lang, "/cuenta")}
              className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-line-strong text-[14px] font-semibold"
            >
              <UserRound size={16} aria-hidden /> {t.nav.account}
            </a>
            <a
              href="#cotizar"
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center justify-center rounded-full bg-accent text-[14px] font-bold text-on-accent"
            >
              {cta}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
