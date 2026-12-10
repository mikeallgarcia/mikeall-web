import type { Localized } from "@/lib/types";

/**
 * Cotizador por pasos (pantalla completa) de la web. Lo que cuesta cada cosa vive aquí, no en las pantallas.
 * Precios de ejemplo en centavos de dólar. En Fase 1 salen de la tabla services y los cambia Mikeall en el panel.
 * El total que se cobra lo recalcula siempre el servidor con estos mismos datos (ver quoteTotal).
 */

export type QuotePath = "song" | "jingle" | "live" | "master" | "session" | "meeting";

export type Choice = { key: string; label: Localized; text?: Localized; price: number };
/** Zona del evento: el cargo de traslado se suma una vez, o por cada músico si es fuera del país. */
export type Zone = Choice & { perMusician?: boolean; askCountry?: boolean };

export const quote = {
  /** Fotos de cada camino (tarjetas del primer paso y fondo del asistente). */
  images: {
    song: "/images/fotos/cancion.jpg",
    jingle: "/images/fotos/jingle.jpg",
    live: "/images/fotos/en-vivo.jpg",
    master: "/images/evento-2782.jpg",
    session: "/images/fotos/sesion.jpg",
    meeting: "/images/fotos/llamada.jpg",
  } as Record<QuotePath, string>,

  song: {
    base: 35000,
    depositPercent: 50,
    occasions: [
      { key: "boda", label: { es: "Boda", en: "Wedding" }, price: 0 },
      { key: "aniversario", label: { es: "Aniversario", en: "Anniversary" }, price: 0 },
      { key: "quince", label: { es: "Quinceañera", en: "Quinceañera" }, price: 0 },
      { key: "cumple", label: { es: "Cumpleaños", en: "Birthday" }, price: 0 },
      { key: "artista", label: { es: "Tema para un artista", en: "Song for an artist" }, price: 10000 },
      { key: "otra", label: { es: "Otra ocasión", en: "Something else" }, price: 0 },
    ] as Choice[],
    genres: [
      { key: "balada", label: { es: "Balada", en: "Ballad" }, price: 0 },
      { key: "bachata", label: { es: "Bachata", en: "Bachata" }, price: 0 },
      { key: "merengue", label: { es: "Merengue", en: "Merengue" }, price: 0 },
      { key: "pop", label: { es: "Pop latino", en: "Latin pop" }, price: 0 },
      { key: "salsa", label: { es: "Salsa", en: "Salsa" }, price: 0 },
      { key: "urbano", label: { es: "Urbano", en: "Urban" }, price: 0 },
    ] as Choice[],
    extras: [
      {
        key: "video",
        label: { es: "Video con la letra", en: "Lyric video" },
        text: { es: "Para compartir en redes o proyectar en el evento.", en: "To share or show at the event." },
        price: 4000,
      },
      {
        key: "instrumental",
        label: { es: "Versión instrumental", en: "Instrumental version" },
        text: { es: "Para cantarla tú o usarla de fondo.", en: "To sing it yourself or use as background." },
        price: 3000,
      },
      {
        key: "express",
        label: { es: "Entrega express", en: "Express delivery" },
        text: { es: "Lista en 7 días en vez de 21.", en: "Ready in 7 days instead of 21." },
        price: 8000,
      },
      {
        key: "vivo",
        label: { es: "Mikeall la canta en vivo", en: "Mikeall sings it live" },
        text: {
          es: "En tu evento. Fuera de Santo Domingo se suma el traslado.",
          en: "At your event. Travel is added outside Santo Domingo.",
        },
        price: 25000,
      },
    ] as Choice[],
  },

  jingle: {
    depositPercent: 50,
    durations: [
      {
        key: "15",
        label: { es: "15 segundos", en: "15 seconds" },
        text: { es: "Redes y pre-roll", en: "Social and pre-roll" },
        price: 20000,
      },
      {
        key: "30",
        label: { es: "30 segundos", en: "30 seconds" },
        text: { es: "La cuña clásica de radio", en: "The classic radio spot" },
        price: 30000,
      },
      {
        key: "60",
        label: { es: "60 segundos", en: "60 seconds" },
        text: { es: "Canción de marca completa", en: "Full brand song" },
        price: 45000,
      },
    ] as Choice[],
    licenses: [
      {
        key: "redes",
        label: { es: "Redes sociales", en: "Social media" },
        text: { es: "1 año, República Dominicana", en: "1 year, Dominican Republic" },
        price: 8000,
      },
      {
        key: "radio",
        label: { es: "Radio y redes", en: "Radio and social" },
        text: { es: "1 año, República Dominicana", en: "1 year, Dominican Republic" },
        price: 15000,
      },
      {
        key: "todo",
        label: { es: "Todos los medios", en: "All media" },
        text: { es: "TV, radio, redes y eventos, 1 año", en: "TV, radio, social and events, 1 year" },
        price: 25000,
      },
    ] as Choice[],
    extras: [
      {
        key: "cortes",
        label: { es: "Versiones cortas extra", en: "Extra cut-downs" },
        text: { es: "6 y 10 segundos", en: "6 and 10 seconds" },
        price: 5000,
      },
      {
        key: "locucion",
        label: { es: "Locución hablada", en: "Spoken voice-over" },
        text: { es: "Con el mensaje de tu marca", en: "With your brand message" },
        price: 4000,
      },
      {
        key: "express",
        label: { es: "Entrega express", en: "Express delivery" },
        text: { es: "En 4 días", en: "In 4 days" },
        price: 8000,
      },
    ] as Choice[],
  },

  live: {
    depositPercent: 50,
    maxHours: 6,
    daysAhead: 120,
    formats: [
      {
        key: "solo",
        label: { es: "Mikeall solo", en: "Mikeall solo" },
        text: { es: "Voz con piano o guitarra", en: "Vocals with piano or guitar" },
        price: 25000,
        musicians: 1,
      },
      {
        key: "duo",
        label: { es: "Dúo", en: "Duo" },
        text: { es: "Voz y un músico", en: "Vocals and one musician" },
        price: 40000,
        musicians: 2,
      },
      {
        key: "banda",
        label: { es: "Banda completa", en: "Full band" },
        text: { es: "Voz, bajo, batería y teclados", en: "Vocals, bass, drums and keys" },
        price: 90000,
        musicians: 4,
      },
    ] as (Choice & { musicians: number })[],
    /**
     * Dónde es el evento. Mikeall tiene base en Santo Domingo y toca en todo el país y fuera.
     * Demo: montos de ejemplo; los define Mikeall en Servicios y precios.
     */
    zones: [
      {
        key: "local",
        label: { es: "Santo Domingo y alrededores", en: "Santo Domingo area" },
        text: { es: "Sin cargo de traslado", en: "No travel fee" },
        price: 0,
      },
      {
        key: "interior",
        label: { es: "Interior del país", en: "Elsewhere in the Dominican Republic" },
        text: {
          es: "Santiago, Punta Cana, Samaná, Puerto Plata… Traslado del equipo.",
          en: "Santiago, Punta Cana, Samaná, Puerto Plata… Gear and travel.",
        },
        price: 15000,
      },
      {
        key: "internacional",
        label: { es: "Fuera de República Dominicana", en: "Outside the Dominican Republic" },
        text: {
          es: "Pasaje, estadía y comidas de cada músico.",
          en: "Flights, lodging and meals for each musician.",
        },
        price: 50000,
        perMusician: true,
        askCountry: true,
      },
    ] as Zone[],
    eventTypes: [
      { key: "boda", label: { es: "Boda", en: "Wedding" }, price: 0 },
      { key: "corporativo", label: { es: "Corporativo", en: "Corporate" }, price: 0 },
      { key: "hotel", label: { es: "Hotel o restaurante", en: "Hotel or restaurant" }, price: 0 },
      { key: "privado", label: { es: "Fiesta privada", en: "Private party" }, price: 0 },
      { key: "concierto", label: { es: "Concierto", en: "Concert" }, price: 0 },
    ] as Choice[],
    extras: [
      {
        key: "sonido",
        label: { es: "Sonido profesional", en: "Pro sound system" },
        text: { es: "Hasta 300 personas", en: "Up to 300 people" },
        price: 20000,
      },
      {
        key: "luces",
        label: { es: "Iluminación", en: "Lighting" },
        text: { es: "Luces de tarima", en: "Stage lights" },
        price: 15000,
      },
    ] as Choice[],
  },

  master: {
    depositPercent: 100,
    maxSongs: 20,
    options: [
      {
        key: "mezcla",
        label: { es: "Mezcla", en: "Mixing" },
        text: { es: "Balance, efectos y espacio", en: "Balance, effects and space" },
        price: 8000,
      },
      {
        key: "master",
        label: { es: "Masterización", en: "Mastering" },
        text: { es: "Lista para plataformas", en: "Streaming ready" },
        price: 4000,
      },
      {
        key: "stems",
        label: { es: "Stems", en: "Stems" },
        text: { es: "Pistas por grupo para remixes", en: "Grouped tracks for remixes" },
        price: 2000,
      },
    ] as Choice[],
  },

  session: {
    perHour: 4500,
    depositPercent: 50,
    extras: [
      {
        key: "video",
        label: { es: "Video de la sesión", en: "Session video" },
        text: { es: "Cámara fija, para tus redes", en: "Fixed camera, for your socials" },
        price: 3000,
      },
      {
        key: "edicion",
        label: { es: "Edición y afinación", en: "Editing and tuning" },
        text: { es: "Voces listas para mezclar", en: "Vocals ready to mix" },
        price: 2500,
      },
    ] as Choice[],
  },

  meeting: {
    minutes: 30,
    daysAhead: 14,
    /** Horario de llamadas de Mikeall (hora de República Dominicana). */
    hours: { open: 10, close: 18 },
    topics: [
      { key: "cancion", label: { es: "Una canción a la medida", en: "A custom song" }, price: 0 },
      { key: "jingle", label: { es: "Un jingle para mi marca", en: "A jingle for my brand" }, price: 0 },
      { key: "evento", label: { es: "Música para un evento", en: "Music for an event" }, price: 0 },
      { key: "produccion", label: { es: "Producir mi tema", en: "Producing my track" }, price: 0 },
      { key: "otro", label: { es: "Otra cosa", en: "Something else" }, price: 0 },
    ] as Choice[],
  },
} as const;

/** Lo que el cliente eligió en el asistente. Lo mismo se manda al servidor para cobrar. */
export type QuoteSelection = {
  path: QuotePath;
  occasion?: string;
  genre?: string;
  duration?: string;
  license?: string;
  format?: string;
  eventType?: string;
  zone?: string;
  extras: string[];
  hours: number;
  songs: number;
  titles?: string[];
  date?: string;
  start?: number;
  topic?: string;
  details: Record<string, string>;
};

const pick = <T extends Choice>(list: readonly T[], key?: string) => list.find((c) => c.key === key);

/** Cargo de traslado del show según la zona y cuántos músicos viajan. */
export function travelFee(sel: Pick<QuoteSelection, "zone" | "format">) {
  const zone = pick(quote.live.zones, sel.zone);
  if (!zone) return 0;
  const musicians = pick(quote.live.formats, sel.format)?.musicians ?? 1;
  return zone.perMusician ? zone.price * musicians : zone.price;
}
const sumExtras = (list: readonly Choice[], keys: string[]) =>
  list.filter((c) => keys.includes(c.key)).reduce((s, c) => s + c.price, 0);

/** Total y depósito, en centavos. Lo usan la pantalla y el servidor. */
export function quoteTotal(sel: QuoteSelection) {
  let total = 0;
  let depositPercent = 50;
  switch (sel.path) {
    case "song":
      total =
        quote.song.base +
        (pick(quote.song.occasions, sel.occasion)?.price ?? 0) +
        sumExtras(quote.song.extras, sel.extras);
      depositPercent = quote.song.depositPercent;
      break;
    case "jingle":
      total =
        (pick(quote.jingle.durations, sel.duration)?.price ?? 0) +
        (pick(quote.jingle.licenses, sel.license)?.price ?? 0) +
        sumExtras(quote.jingle.extras, sel.extras);
      depositPercent = quote.jingle.depositPercent;
      break;
    case "live":
      total =
        (pick(quote.live.formats, sel.format)?.price ?? 0) * Math.max(1, sel.hours) +
        sumExtras(quote.live.extras, sel.extras) +
        travelFee(sel);
      depositPercent = quote.live.depositPercent;
      break;
    case "master":
      total = sumExtras(quote.master.options, sel.extras) * Math.max(1, sel.songs);
      depositPercent = quote.master.depositPercent;
      break;
    case "session":
      total = quote.session.perHour * Math.max(1, sel.hours) + sumExtras(quote.session.extras, sel.extras);
      depositPercent = quote.session.depositPercent;
      break;
    case "meeting":
      total = 0;
      depositPercent = 0;
  }
  const deposit = Math.round((total * depositPercent) / 100);
  return { total, deposit, depositPercent, balance: total - deposit };
}

/** Servicio del catálogo al que pertenece cada camino (para el pedido y el panel). */
export const PATH_SERVICE: Record<QuotePath, string> = {
  song: "cancion-a-la-medida",
  jingle: "jingles",
  live: "en-vivo",
  master: "mezcla-y-masterizacion",
  session: "sesiones-de-grabacion",
  meeting: "reunion",
};

/** Precio "desde" de cada camino, para las tarjetas del inicio y del primer paso. */
export function fromPrice(path: QuotePath): number {
  switch (path) {
    case "song":
      return quote.song.base;
    case "jingle":
      return quote.jingle.durations[0].price + quote.jingle.licenses[0].price;
    case "live":
      return quote.live.formats[0].price;
    case "master":
      return quote.master.options.find((o) => o.key === "master")?.price ?? 0;
    case "session":
      return quote.session.perHour;
    default:
      return 0;
  }
}

export type QuoteLine = { label: Localized; amount: number };

/** Partidas del pedido, para el recibo que se arma mientras el cliente elige. Suman lo mismo que quoteTotal. */
export function quoteLines(sel: QuoteSelection): QuoteLine[] {
  const lines: QuoteLine[] = [];
  const add = (c: Choice | undefined, times = 1, suffix?: Localized) => {
    if (!c || !c.price) return;
    lines.push({
      label: suffix ? { es: `${c.label.es} · ${suffix.es}`, en: `${c.label.en} · ${suffix.en}` } : c.label,
      amount: c.price * times,
    });
  };
  const extras = (list: readonly Choice[]) => list.filter((c) => sel.extras.includes(c.key)).forEach((c) => add(c));
  const h = Math.max(1, sel.hours);
  const hours: Localized = { es: `${h} h`, en: `${h} h` };
  switch (sel.path) {
    case "song":
      lines.push({ label: { es: "Canción a la medida", en: "Custom song" }, amount: quote.song.base });
      add(pick(quote.song.occasions, sel.occasion));
      extras(quote.song.extras);
      break;
    case "jingle":
      add(pick(quote.jingle.durations, sel.duration), 1, { es: "jingle", en: "jingle" });
      add(pick(quote.jingle.licenses, sel.license), 1, { es: "licencia", en: "license" });
      extras(quote.jingle.extras);
      break;
    case "live":
      add(pick(quote.live.formats, sel.format), h, hours);
      extras(quote.live.extras);
      {
        const zone = pick(quote.live.zones, sel.zone);
        const fee = travelFee(sel);
        if (zone && fee)
          lines.push({
            label: { es: `Traslado · ${zone.label.es}`, en: `Travel · ${zone.label.en}` },
            amount: fee,
          });
      }
      break;
    case "master": {
      const n = Math.max(1, sel.songs);
      quote.master.options
        .filter((c) => sel.extras.includes(c.key))
        .forEach((c) => add(c, n, { es: `× ${n}`, en: `× ${n}` }));
      break;
    }
    case "session":
      lines.push({ label: { es: `Sesión · ${h} h`, en: `Session · ${h} h` }, amount: quote.session.perHour * h });
      extras(quote.session.extras);
      break;
  }
  return lines;
}
