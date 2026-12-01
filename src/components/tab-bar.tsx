"use client";

import { AudioLines, Home, LayoutGrid, Plus, UserRound } from "lucide-react";
import { appHref } from "@/config/urls";
import { useI18n } from "./i18n-provider";
import { useActiveSection } from "./site-header";
import { cx } from "./ui";

/**
 * Barra de abajo en el teléfono (la mayoría llega desde Instagram). El botón del centro abre el cotizador.
 */
export function TabBar() {
  const { lang, t } = useI18n();
  const active = useActiveSection();
  const en = lang === "en";
  const items = [
    { href: "#inicio", id: "inicio", label: en ? "Home" : "Inicio", Icon: Home },
    { href: "#musica", id: "musica", label: en ? "Music" : "Música", Icon: AudioLines },
    { href: "#cotizar", id: "cotizar", label: en ? "Quote" : "Cotizar", Icon: Plus, main: true },
    { href: "#servicios", id: "servicios", label: en ? "Services" : "Servicios", Icon: LayoutGrid },
    { href: appHref(lang, "/cuenta"), id: "cuenta", label: t.nav.account, Icon: UserRound },
  ];
  return (
    <nav
      aria-label={t.common.menu}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto grid h-[4.5rem] max-w-md grid-cols-5 items-center px-2">
        {items.map(({ href, id, label, Icon, main }) => (
          <li key={id} className="flex justify-center">
            <a
              href={href}
              aria-current={active === id ? "true" : undefined}
              className={cx(
                "flex min-w-14 flex-col items-center gap-1 text-[10.5px] font-semibold",
                main ? "text-ink" : active === id ? "text-accent-ink" : "text-muted",
              )}
            >
              {main ? (
                <span className="-mt-5 flex h-13 w-13 items-center justify-center rounded-full bg-accent text-on-accent shadow-lg ring-4 shadow-accent/30 ring-canvas">
                  <Icon size={24} aria-hidden />
                </span>
              ) : (
                <Icon size={21} aria-hidden />
              )}
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
