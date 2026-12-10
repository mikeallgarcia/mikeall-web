import { quote, type Choice, type QuoteSelection } from "@/config/quote";
import type { Locale } from "@/lib/i18n/config";

/**
 * Resumen legible de lo elegido en el cotizador. Lo usan el último paso del asistente y el servidor
 * (para guardar el pedido tal como lo vio el cliente).
 */

const L = {
  es: {
    titles: {
      song: "Canción a la medida",
      jingle: "Jingle",
      live: "Show en vivo",
      master: "Mezcla y masterización",
      session: "Sesión de grabación",
      meeting: "Llamada con Mikeall",
    },
    occasion: "Ocasión",
    genre: "Estilo",
    extras: "Extras",
    duration: "Duración",
    license: "Licencia",
    format: "Formato",
    event: "Evento",
    place: "Lugar",
    date: "Fecha",
    time: "Hora",
    hours: "Horas",
    songs: "Canciones",
    includes: "Incluye",
    topic: "Tema",
    names: "Nombres",
    none: "Ninguno",
    hour: "hora",
    hoursWord: "horas",
    minutes: "minutos",
  },
  en: {
    titles: {
      song: "Custom song",
      jingle: "Jingle",
      live: "Live show",
      master: "Mixing and mastering",
      session: "Recording session",
      meeting: "Call with Mikeall",
    },
    occasion: "Occasion",
    genre: "Style",
    extras: "Extras",
    duration: "Length",
    license: "License",
    format: "Format",
    event: "Event",
    place: "Place",
    date: "Date",
    time: "Time",
    hours: "Hours",
    songs: "Songs",
    includes: "Includes",
    topic: "Topic",
    names: "Names",
    none: "None",
    hour: "hour",
    hoursWord: "hours",
    minutes: "minutes",
  },
};

export const clock = (t: number) => `${String(Math.floor(t)).padStart(2, "0")}:${t % 1 ? "30" : "00"}`;

export function dayLabel(date: string, lang: Locale) {
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "es-DO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

const name = (list: readonly Choice[], key: string | undefined, lang: Locale) =>
  list.find((c) => c.key === key)?.label[lang] ?? "";
const names = (list: readonly Choice[], keys: string[], lang: Locale, none: string) =>
  list
    .filter((c) => keys.includes(c.key))
    .map((c) => c.label[lang])
    .join(", ") || none;

export function quoteTitle(sel: QuoteSelection, lang: Locale) {
  const t = L[lang];
  const base = t.titles[sel.path];
  if (sel.path === "song" && sel.details.for_whom) return `${base} · ${sel.details.for_whom}`;
  if (sel.path === "jingle" && sel.details.brand) return `${base} · ${sel.details.brand}`;
  if (sel.path === "live") return `${base} · ${name(quote.live.eventTypes, sel.eventType, lang)}`;
  if (sel.path === "master")
    return `${base} · ${sel.songs} ${sel.songs === 1 ? (lang === "es" ? "canción" : "song") : t.songs.toLowerCase()}`;
  if (sel.path === "session") return `${base} · ${sel.hours} h`;
  return base;
}

export function quoteSummary(sel: QuoteSelection, lang: Locale): [string, string][] {
  const t = L[lang];
  const when = (): [string, string][] =>
    sel.date && sel.start !== undefined
      ? [
          [t.date, dayLabel(sel.date, lang)],
          [t.time, clock(sel.start)],
        ]
      : [];
  switch (sel.path) {
    case "song":
      return [
        [t.occasion, name(quote.song.occasions, sel.occasion, lang)],
        [t.genre, name(quote.song.genres, sel.genre, lang)],
        [t.extras, names(quote.song.extras, sel.extras, lang, t.none)],
      ];
    case "jingle":
      return [
        [t.duration, name(quote.jingle.durations, sel.duration, lang)],
        [t.license, name(quote.jingle.licenses, sel.license, lang)],
        [t.extras, names(quote.jingle.extras, sel.extras, lang, t.none)],
      ];
    case "live":
      return [
        [t.format, name(quote.live.formats, sel.format, lang)],
        [t.event, name(quote.live.eventTypes, sel.eventType, lang)],
        [
          t.place,
          [name(quote.live.zones, sel.zone, lang), sel.details.city, sel.details.country]
            .filter((x) => x?.trim())
            .join(" · "),
        ],
        ...when(),
        [t.hours, `${sel.hours} ${sel.hours === 1 ? t.hour : t.hoursWord}`],
        [t.extras, names(quote.live.extras, sel.extras, lang, t.none)],
      ];
    case "master":
      return [
        [t.includes, names(quote.master.options, sel.extras, lang, t.none)],
        [t.songs, String(sel.songs)],
        ...(sel.titles?.some((x) => x.trim())
          ? ([
              [
                t.names,
                sel.titles
                  .slice(0, sel.songs)
                  .map((x, i) => x.trim() || String(i + 1))
                  .join(", "),
              ],
            ] as [string, string][])
          : []),
      ];
    case "session":
      return [
        ...when(),
        [t.hours, `${sel.hours} ${sel.hours === 1 ? t.hour : t.hoursWord}`],
        [t.extras, names(quote.session.extras, sel.extras, lang, t.none)],
      ];
    case "meeting":
      return [
        [t.topic, name(quote.meeting.topics, sel.topic, lang)],
        ...when(),
        [t.duration, `${quote.meeting.minutes} ${t.minutes}`],
      ];
  }
}
