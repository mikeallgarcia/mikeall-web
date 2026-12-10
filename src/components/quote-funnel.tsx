"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronUp,
  Copy,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
  Minus,
  Plus,
  Upload,
  X,
} from "lucide-react";
import {
  fromPrice,
  quote,
  quoteLines,
  quoteTotal,
  type Choice,
  type QuotePath,
  type QuoteSelection,
} from "@/config/quote";
import { schedule } from "@/config/schedule";
import { appHref } from "@/config/urls";
import { clock, dayLabel, quoteSummary, quoteTitle } from "@/lib/quote-summary";
import { DOP_PER_USD, toPesos } from "@/config/currency";
import { bankAccounts, receiptUpload } from "@/config/payments";
import { shrinkReceipt } from "@/lib/receipt-image";
import { CurrencyToggle, useCurrency, usePrice } from "./currency-switch";
import { useI18n } from "./i18n-provider";
import { Wordmark } from "./wordmark";

/**
 * Cotizador de Mikeall García, a pantalla completa.
 * El flujo es el del módulo de cotizaciones de Millstone (pasos, precio, pago, cuenta); la piel es propia de este sitio:
 * los pasos son "pistas" numeradas, las opciones se eligen como en el listado de canciones de un disco,
 * a la derecha se va armando el resumen con el total en vivo, y el resumen final son los créditos del pedido.
 * Se abre con #cotizar (o #cotizar/cancion, #cotizar/jingle, #cotizar/en-vivo, #cotizar/master, #cotizar/sesion)
 * y con #agendar (llamada con Mikeall). El total que se cobra lo recalcula el servidor.
 */

type Step =
  | "que"
  | "ocasion"
  | "genero"
  | "duracion"
  | "licencia"
  | "formato"
  | "evento"
  | "opciones"
  | "cantidad"
  | "nombres"
  | "tema"
  | "lugar"
  | "dia"
  | "horas"
  | "hora"
  | "extras"
  | "detalles"
  | "datos"
  | "resumen";

const HASH_PATH: Record<string, QuotePath> = {
  cancion: "song",
  jingle: "jingle",
  "en-vivo": "live",
  master: "master",
  sesion: "session",
};

const STEPS: Record<QuotePath, Step[]> = {
  song: ["que", "ocasion", "genero", "extras", "detalles", "datos", "resumen"],
  jingle: ["que", "duracion", "licencia", "extras", "detalles", "datos", "resumen"],
  live: ["que", "formato", "evento", "lugar", "dia", "horas", "hora", "extras", "detalles", "datos", "resumen"],
  master: ["que", "opciones", "cantidad", "nombres", "datos", "resumen"],
  session: ["que", "dia", "horas", "hora", "extras", "detalles", "datos", "resumen"],
  meeting: ["que", "tema", "dia", "hora", "datos", "resumen"],
};

const PATHS: QuotePath[] = ["song", "jingle", "live", "master", "session", "meeting"];

/** Nombre corto de cada paso, para la fila de pistas de arriba. */
const STEP_NAME: Record<Step, { es: string; en: string }> = {
  que: { es: "Servicio", en: "Service" },
  ocasion: { es: "Ocasión", en: "Occasion" },
  genero: { es: "Estilo", en: "Style" },
  duracion: { es: "Duración", en: "Length" },
  licencia: { es: "Licencia", en: "License" },
  formato: { es: "Formato", en: "Format" },
  evento: { es: "Evento", en: "Event" },
  lugar: { es: "Lugar", en: "Place" },
  opciones: { es: "Trabajo", en: "Work" },
  cantidad: { es: "Canciones", en: "Songs" },
  nombres: { es: "Títulos", en: "Titles" },
  tema: { es: "Tema", en: "Topic" },
  dia: { es: "Día", en: "Day" },
  horas: { es: "Horas", en: "Hours" },
  hora: { es: "Hora", en: "Time" },
  extras: { es: "Extras", en: "Extras" },
  detalles: { es: "Detalles", en: "Details" },
  datos: { es: "Tus datos", en: "Your info" },
  resumen: { es: "Créditos", en: "Credits" },
};

const COPY = {
  es: {
    title: "Cotizador",
    meetingTitle: "Llamada con Mikeall",
    close: "Cerrar",
    back: "Atrás",
    next: "Continuar",
    skip: "Seguir sin extras",
    que: { q: "¿Qué vamos a hacer?", hint: "Elige y armamos el precio paso a paso. Al final pagas y listo." },
    paths: {
      song: { title: "Canción a la medida", text: "Tu historia convertida en canción." },
      jingle: { title: "Jingle para tu marca", text: "Que tu marca se quede sonando." },
      live: { title: "Show en vivo", text: "Música en vivo para tu evento." },
      master: { title: "Mezcla y máster", text: "Sube tu canción y recíbela lista." },
      session: { title: "Sesión de grabación", text: "Horas para grabar con Mikeall." },
      meeting: { title: "Todavía no sé", text: "Agenda una llamada de 30 minutos, gratis." },
    },
    from: "desde {price}",
    free: "gratis",
    ocasion: { q: "¿Para qué ocasión?" },
    genero: { q: "¿Qué estilo te gusta?", hint: "Mikeall lo adapta a la historia." },
    duracion: { q: "¿Cuánto dura el jingle?" },
    licencia: { q: "¿Dónde va a sonar?", hint: "La licencia de uso queda escrita en tu pedido." },
    formato: { q: "¿Qué formato quieres?", per: "/ hora" },
    evento: { q: "¿Qué tipo de evento es?" },
    lugar: {
      q: "¿Dónde es el evento?",
      hint: "Mikeall sale desde Santo Domingo y toca en todo el país y fuera.",
      free: "Sin cargo",
      perMusician: "por músico",
    },
    opciones: { q: "¿Qué le hacemos a tu música?", hint: "Puedes elegir varias.", per: "/ canción" },
    cantidad: { q: "¿Cuántas canciones?", hint: "Después subes los archivos de cada una desde tu cuenta." },
    nombres: { q: "¿Cómo se llaman?", hint: "Así sabemos cuál es cuál.", ph: "Canción {n}" },
    tema: { q: "¿De qué quieres hablar?", hint: "30 minutos con Mikeall para aclarar dudas. No se cobra." },
    dia: { q: "¿Qué día?", today: "Hoy", tomorrow: "Mañana", other: "¿Otra fecha?", closed: "Cerrado" },
    horas: { qLive: "¿Cuántas horas de show?", qSession: "¿Cuántas horas?", hour: "hora", hours: "horas" },
    hora: {
      qSession: "¿A qué hora empiezas?",
      qLive: "¿A qué hora empieza el show?",
      qMeeting: "¿A qué hora te llamamos?",
      loading: "Buscando horas libres…",
      none: "Ese día no quedan horas libres. Prueba otro día.",
      error: "No pudimos ver las horas libres. Inténtalo otra vez.",
      morning: "Mañana",
      afternoon: "Tarde",
      night: "Noche",
    },
    extras: { q: "¿Le agregamos algo?", hint: "Opcional." },
    detalles: {
      q: "Cuéntanos un poco más",
      for_whom: "¿Para quién es?",
      for_whomPh: "Ej.: mi esposo Ramón",
      story: "La historia",
      storyPh: "Nombres, cómo se conocieron, frases que no pueden faltar…",
      deadline: "¿Para cuándo la necesitas?",
      brand: "Marca o negocio",
      brief: "Mensaje y tono",
      briefPh: "Ej.: alegre, tropical, que diga el nombre dos veces",
      city: "Ciudad",
      country: "País",
      countryPh: "Ej.: Puerto Rico",
      venue: "Lugar (opcional)",
      what: "¿Qué vamos a grabar?",
      whatPh: "Ej.: voces de un tema propio",
    },
    datos: {
      q: "¿A nombre de quién?",
      hint: "Con tu correo creamos tu cuenta para seguir el pedido, subir archivos y pagar el resto.",
      hintMeeting: "Te mandamos la invitación a tu correo.",
      name: "Nombre",
      email: "Correo",
      phone: "WhatsApp (opcional)",
      errName: "Escribe tu nombre.",
      errEmail: "Escribe un correo válido.",
    },
    resumen: {
      q: "Créditos",
      qMeeting: "Tu llamada",
      by: "Producido por Mikeall García",
      client: "Para",
      total: "Total",
      today: "Hoy pagas",
      deposit: "Depósito del {p}%. El resto, antes de la entrega.",
      full: "Pago completo.",
      pay: "Pagar {amount}",
      book: "Agendar llamada",
      paying: "Procesando el pago…",
      booking: "Agendando…",
      secure: "Pago seguro con tarjeta. En el demo no se cobra nada.",
      pesos: "En pesos a la tasa de referencia de RD${rate} por US$1. Se cobra en dólares: {usd}.",
      account: "Al pagar se crea tu cuenta con {email}.",
      taken: "Esa hora se acaba de ocupar. Elige otra.",
      error: "No se pudo completar. Inténtalo otra vez.",
      method: "¿Cómo vas a pagar?",
      card: "Tarjeta",
      cardHint: "Pago en línea al momento.",
      transfer: "Transferencia",
      transferHint: "Transfieres y subes el comprobante.",
      transferTo: "Transfiere {amount} a una de estas cuentas:",
      orPesos: "o {pesos} a la cuenta en pesos",
      bank: "Banco",
      accountType: "Tipo",
      accountNumber: "Número",
      holder: "Titular",
      taxId: "Cédula o RNC",
      copy: "Copiar número",
      copied: "Copiado",
      upload: "Sube la foto del comprobante",
      uploadHint: "JPG o PNG. Una captura de la app del banco sirve.",
      change: "Cambiar",
      reading: "Preparando la imagen…",
      uploadError: "No pudimos leer esa imagen. Prueba con otra.",
      send: "Enviar comprobante",
      sending: "Enviando…",
      transferNote: "Mikeall revisa el comprobante y te confirma por correo.",
      needReceipt: "Sube el comprobante para continuar.",
    },
    receipt: {
      title: "Tu pedido",
      empty: "Lo que elijas va apareciendo aquí.",
      see: "Ver pedido",
      meeting: "Llamada de 30 min",
    },
    done: {
      eyebrow: "Listo",
      title: "¡Gracias, {name}!",
      paid: "Pagaste {amount}. Tu pedido {number} ya le llegó a Mikeall.",
      transfer:
        "Recibimos tu comprobante por {amount}. Mikeall lo revisa y te confirma por correo. Tu pedido es el {number}.",
      account: "Creamos tu cuenta con {email}. En la vida real te llega un correo para entrar.",
      meeting: "Tu llamada quedó para el {date} a las {time}. Te llega la invitación a {email}.",
      upload: "Siguiente paso: sube tus archivos desde tu cuenta.",
      goAccount: "Ir a mi cuenta",
      stay: "Seguir en la web",
    },
  },
  en: {
    title: "Quote",
    meetingTitle: "Call with Mikeall",
    close: "Close",
    back: "Back",
    next: "Continue",
    skip: "Continue without extras",
    que: {
      q: "What are we making?",
      hint: "Pick one and we'll build the price step by step. Pay at the end and you're done.",
    },
    paths: {
      song: { title: "Custom song", text: "Your story turned into a song." },
      jingle: { title: "Jingle for your brand", text: "Make your brand stick." },
      live: { title: "Live show", text: "Live music for your event." },
      master: { title: "Mixing and mastering", text: "Upload your song, get it ready." },
      session: { title: "Recording session", text: "Hours to record with Mikeall." },
      meeting: { title: "Not sure yet", text: "Book a free 30-minute call." },
    },
    from: "from {price}",
    free: "free",
    ocasion: { q: "What's the occasion?" },
    genero: { q: "Which style do you like?", hint: "Mikeall adapts it to the story." },
    duracion: { q: "How long is the jingle?" },
    licencia: { q: "Where will it play?", hint: "The usage license is written in your order." },
    formato: { q: "Which format?", per: "/ hour" },
    evento: { q: "What kind of event?" },
    lugar: {
      q: "Where is the event?",
      hint: "Mikeall travels from Santo Domingo and plays all over the country and abroad.",
      free: "No fee",
      perMusician: "per musician",
    },
    opciones: { q: "What should we do to your music?", hint: "You can pick more than one.", per: "/ song" },
    cantidad: { q: "How many songs?", hint: "You'll upload the files for each one from your account." },
    nombres: { q: "What are they called?", hint: "So we know which is which.", ph: "Song {n}" },
    tema: { q: "What do you want to talk about?", hint: "30 minutes with Mikeall to answer your questions. Free." },
    dia: { q: "Which day?", today: "Today", tomorrow: "Tomorrow", other: "Another date?", closed: "Closed" },
    horas: { qLive: "How many hours of show?", qSession: "How many hours?", hour: "hour", hours: "hours" },
    hora: {
      qSession: "What time do you start?",
      qLive: "What time does the show start?",
      qMeeting: "What time should we call?",
      loading: "Looking for free times…",
      none: "No free times left that day. Try another day.",
      error: "We couldn't load the free times. Please try again.",
      morning: "Morning",
      afternoon: "Afternoon",
      night: "Evening",
    },
    extras: { q: "Anything to add?", hint: "Optional." },
    detalles: {
      q: "Tell us a bit more",
      for_whom: "Who is it for?",
      for_whomPh: "E.g.: my husband Ramón",
      story: "The story",
      storyPh: "Names, how you met, lines that must be in it…",
      deadline: "When do you need it?",
      brand: "Brand or business",
      brief: "Message and tone",
      briefPh: "E.g.: upbeat, tropical, says the name twice",
      city: "City",
      country: "Country",
      countryPh: "E.g.: Puerto Rico",
      venue: "Venue (optional)",
      what: "What are we recording?",
      whatPh: "E.g.: vocals for my own song",
    },
    datos: {
      q: "Whose name is it under?",
      hint: "We create your account with your email to follow the order, upload files and pay the rest.",
      hintMeeting: "We'll send the invite to your email.",
      name: "Name",
      email: "Email",
      phone: "WhatsApp (optional)",
      errName: "Enter your name.",
      errEmail: "Enter a valid email.",
    },
    resumen: {
      q: "Credits",
      qMeeting: "Your call",
      by: "Produced by Mikeall García",
      client: "For",
      total: "Total",
      today: "You pay today",
      deposit: "{p}% deposit. The rest before delivery.",
      full: "Full payment.",
      pay: "Pay {amount}",
      book: "Book the call",
      paying: "Processing payment…",
      booking: "Booking…",
      secure: "Secure card payment. Nothing is charged in the demo.",
      pesos: "In pesos at the reference rate of RD${rate} per US$1. Charged in dollars: {usd}.",
      account: "Paying creates your account with {email}.",
      taken: "That time was just taken. Pick another.",
      error: "It didn't go through. Please try again.",
      method: "How will you pay?",
      card: "Card",
      cardHint: "Pay online right away.",
      transfer: "Bank transfer",
      transferHint: "Transfer and upload the receipt.",
      transferTo: "Transfer {amount} to one of these accounts:",
      orPesos: "or {pesos} to the peso account",
      bank: "Bank",
      accountType: "Type",
      accountNumber: "Number",
      holder: "Holder",
      taxId: "ID or tax number",
      copy: "Copy number",
      copied: "Copied",
      upload: "Upload a photo of the receipt",
      uploadHint: "JPG or PNG. A screenshot from your bank app works.",
      change: "Change",
      reading: "Preparing the image…",
      uploadError: "We couldn't read that image. Try another one.",
      send: "Send receipt",
      sending: "Sending…",
      transferNote: "Mikeall checks the receipt and confirms by email.",
      needReceipt: "Upload the receipt to continue.",
    },
    receipt: { title: "Your order", empty: "What you pick shows up here.", see: "See order", meeting: "30-min call" },
    done: {
      eyebrow: "Done",
      title: "Thank you, {name}!",
      paid: "You paid {amount}. Your order {number} is already with Mikeall.",
      transfer: "We got your receipt for {amount}. Mikeall checks it and confirms by email. Your order is {number}.",
      account: "We created your account with {email}. In real life you get an email to sign in.",
      meeting: "Your call is on {date} at {time}. The invite goes to {email}.",
      upload: "Next step: upload your files from your account.",
      goAccount: "Go to my account",
      stay: "Stay on the site",
    },
  },
};

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
const two = (n: number) => String(n).padStart(2, "0");

/** Fecha y hora de ahora en República Dominicana. */
function nowDR() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: schedule.timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) + Number(p.minute) / 60 };
}
const addDays = (date: string, n: number) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const weekday = (date: string) => new Date(`${date}T12:00:00Z`).getUTCDay();

type Status =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "error"; text: string }
  | { kind: "done"; number: string | null; paid: number; transfer: boolean };

export function QuoteFunnel() {
  const { lang } = useI18n();
  const c = COPY[lang];
  const L = lang === "en" ? "en-US" : "es-DO";
  const money = usePrice();
  const cur = useCurrency();
  /** Lo cobrado se muestra siempre en dólares, que es la moneda del cobro. */
  const usd = useCallback(
    (cents: number) =>
      new Intl.NumberFormat(L, {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: cents % 100 ? 2 : 0,
      }).format(cents / 100),
    [L],
  );

  const [open, setOpen] = useState(false);
  const [path, setPath] = useState<QuotePath | null>(null);
  const [index, setIndex] = useState(0);
  const [sel, setSel] = useState<QuoteSelection>({ path: "song", extras: [], hours: 2, songs: 1, details: {} });
  const [contact, setContact] = useState({ name: "", email: "", phone: "", website: "" });
  const [touched, setTouched] = useState(false);
  const [taken, setTaken] = useState<[number, number][] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [method, setMethod] = useState<"card" | "transfer">("card");
  const [receiptImg, setReceiptImg] = useState<string | null>(null);
  const [receiptState, setReceiptState] = useState<"idle" | "reading" | "error">("idle");
  const [copied, setCopied] = useState<string | null>(null);
  const [hover, setHover] = useState<QuotePath>("song");
  const [sheet, setSheet] = useState(false);
  const [dir, setDir] = useState<1 | -1>(1);
  const scroller = useRef<HTMLDivElement>(null);

  const steps = path ? STEPS[path] : (["que"] as Step[]);
  const step = steps[index] ?? "que";
  const update = (patch: Partial<QuoteSelection>) => setSel((s) => ({ ...s, ...patch }));
  const details = (k: string, v: string) => setSel((s) => ({ ...s, details: { ...s.details, [k]: v } }));

  const start = useCallback((p: QuotePath) => {
    setDir(1);
    setPath(p);
    setIndex(1);
    setStatus({ kind: "idle" });
    setSel({
      path: p,
      extras: p === "master" ? ["mezcla", "master"] : [],
      hours: p === "live" ? 3 : 2,
      songs: 1,
      details: {},
    });
  }, []);
  const reset = () => {
    setDir(-1);
    setPath(null);
    setIndex(0);
    setStatus({ kind: "idle" });
    setMethod("card");
    setReceiptImg(null);
    setReceiptState("idle");
  };

  // Abrir con #cotizar, #cotizar/<servicio> o #agendar. El enlace se limpia para poder volver a usarlo.
  useEffect(() => {
    const sync = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (!h.startsWith("cotizar") && h !== "agendar") return;
      setOpen(true);
      if (h === "agendar") start("meeting");
      else {
        const p = HASH_PATH[h.split("/")[1] ?? ""];
        if (p) start(p);
        else reset();
      }
      history.replaceState(null, "", location.pathname + location.search);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [start]);

  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [step, status.kind]);

  // Horas ocupadas del día elegido (agenda de Mikeall).
  useEffect(() => {
    if (step !== "hora" || !sel.date) return;
    let alive = true;
    const id = window.setTimeout(() => {
      setTaken(null);
      setLoadError(false);
      fetch(`/api/demo/availability?dia=${sel.date}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((j: { taken: [number, number][] }) => alive && setTaken(j.taken ?? []))
        .catch(() => alive && setLoadError(true));
    }, 0);
    return () => {
      alive = false;
      window.clearTimeout(id);
    };
  }, [step, sel.date]);

  const goTo = (i: number) => {
    setDir(i >= index ? 1 : -1);
    setIndex(Math.max(0, Math.min(steps.length - 1, i)));
  };
  const go = (n = 1) => goTo(index + n);
  const back = () => (index <= 1 ? reset() : go(-1));

  const now = nowDR();
  const days = useMemo(() => {
    const out: string[] = [];
    for (let i = 0; i < 14; i++) out.push(addDays(now.date, i));
    return out;
  }, [now.date]);

  /** Horario del día según el camino: sesiones con el horario de trabajo, llamadas con el de llamadas, shows de 12 a 24. */
  const hoursOf = (date: string): { open: number; close: number } | null => {
    if (path === "meeting") return weekday(date) === 0 ? null : quote.meeting.hours;
    if (path === "live") return { open: 12, close: 24 };
    return schedule.days[weekday(date)] ?? null;
  };
  const length = path === "meeting" ? quote.meeting.minutes / 60 : sel.hours;
  const stepSize = path === "meeting" ? 0.5 : 1;
  const starts = useMemo(() => {
    if (!sel.date || taken === null) return [];
    const h = hoursOf(sel.date);
    if (!h) return [];
    const first = sel.date === now.date ? Math.max(h.open, Math.ceil((now.hour + 1) / stepSize) * stepSize) : h.open;
    const out: number[] = [];
    for (let t = first; t + length <= h.close; t += stepSize) out.push(t);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel.date, taken, length, path]);
  const isTaken = (t: number) => (taken ?? []).some(([a, b]) => t < b && a < t + length);

  const full = path ? { ...sel, path } : null;
  const totals = full ? quoteTotal(full) : null;
  const lines = full ? quoteLines(full) : [];
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim());
  const nameOk = contact.name.trim().length >= 2;

  const transferPay = method === "transfer" && path !== "meeting";

  async function submit() {
    if (!path) return;
    if (transferPay && !receiptImg) {
      setStatus({ kind: "error", text: c.resumen.needReceipt });
      return;
    }
    setStatus({ kind: "busy" });
    try {
      const res = await fetch("/api/demo/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          contact: { name: contact.name, email: contact.email, phone: contact.phone || undefined },
          website: contact.website || undefined,
          method: transferPay ? "transfer" : "card",
          receipt: transferPay ? (receiptImg ?? undefined) : undefined,
          selection: { ...sel, path, titles: path === "master" ? (sel.titles ?? []).slice(0, sel.songs) : undefined },
        }),
      });
      const j = (await res.json()) as { ok?: boolean; orderNumber?: string | null; paid?: number; error?: string };
      if (!res.ok || !j.ok) {
        setStatus({ kind: "error", text: j.error === "taken" ? c.resumen.taken : c.resumen.error });
        return;
      }
      setSheet(false);
      setStatus({ kind: "done", number: j.orderNumber ?? null, paid: j.paid ?? 0, transfer: transferPay });
    } catch {
      setStatus({ kind: "error", text: c.resumen.error });
    }
  }

  if (!open) return null;

  const done = status.kind === "done";
  const meeting = path === "meeting";
  const multi = step === "extras" || step === "opciones";
  /** El evento es fuera del país: se piden país y ciudad. */
  const abroad = Boolean(quote.live.zones.find((z) => z.key === sel.zone)?.askCountry);
  const detailsOk =
    step !== "detalles" ||
    (path === "song"
      ? Boolean(sel.details.for_whom?.trim())
      : path === "jingle"
        ? Boolean(sel.details.brand?.trim())
        : path === "live"
          ? Boolean(sel.details.city?.trim()) && (!abroad || Boolean(sel.details.country?.trim()))
          : true);
  const datosOk = step !== "datos" || (nameOk && emailOk);
  const needsContinue = ["extras", "opciones", "horas", "cantidad", "nombres", "detalles", "datos"].includes(step);
  const canContinue = detailsOk && (step !== "opciones" || sel.extras.length > 0) && (!touched || datosOk);
  const onContinue = () => {
    if (step === "datos" && !datosOk) {
      setTouched(true);
      return;
    }
    go();
  };
  const payLabel = meeting
    ? c.resumen.book
    : transferPay
      ? c.resumen.send
      : totals
        ? fill(c.resumen.pay, { amount: money(totals.deposit) })
        : "";
  const payBlocked = status.kind === "busy" || (transferPay && !receiptImg);

  async function pickReceipt(file: File | undefined) {
    if (!file) return;
    setReceiptState("reading");
    try {
      setReceiptImg(await shrinkReceipt(file));
      setReceiptState("idle");
      if (status.kind === "error") setStatus({ kind: "idle" });
    } catch {
      setReceiptState("error");
    }
  }

  const extrasList =
    step === "opciones"
      ? quote.master.options
      : path === "song"
        ? quote.song.extras
        : path === "jingle"
          ? quote.jingle.extras
          : path === "live"
            ? quote.live.extras
            : quote.session.extras;

  /* ───── Piezas ───── */

  const eyebrow = path && step !== "que" ? `${lang === "en" ? "Track" : "Pista"} ${two(index)}` : c.title;

  /** Resumen del pedido: panel sobrio, con el total en vivo mientras el cliente elige. */
  const receipt = (withPay: boolean) => (
    <div className="rounded-2xl border border-line-strong bg-surface p-7 shadow-2xl shadow-black/30">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-semibold tracking-[0.22em] text-muted uppercase">{c.receipt.title}</span>
        <span aria-hidden className="h-px flex-1 bg-line" />
        <CurrencyToggle />
      </div>
      {!path ? (
        <p className="py-6 text-[14px] text-muted">{c.receipt.empty}</p>
      ) : (
        <>
          <span className="mt-4 block font-display text-[22px] leading-tight font-bold tracking-[-0.01em]">
            {c.paths[path].title}
          </span>
          <ul className="mt-4 flex flex-col">
            {meeting ? (
              <li className="flex items-baseline justify-between gap-4 border-t border-line py-3 text-[14px]">
                <span className="text-soft">{c.receipt.meeting}</span>
                <span className="text-ink first-letter:uppercase">{c.free}</span>
              </li>
            ) : lines.length === 0 ? (
              <li className="border-t border-line py-3 text-[14px] text-muted">{c.receipt.empty}</li>
            ) : (
              lines.map((l) => (
                <li
                  key={l.label.es}
                  className="mg-track-in flex items-baseline justify-between gap-4 border-t border-line py-3 text-[14px]"
                >
                  <span className="text-soft">{l.label[lang]}</span>
                  <span className="text-ink tabular-nums">{money(l.amount)}</span>
                </li>
              ))
            )}
            {sel.date && steps.includes("dia") && index > steps.indexOf("dia") && (
              <li className="border-t border-line py-3 text-[13px] text-muted first-letter:uppercase">
                {dayLabel(sel.date, lang)}
                {sel.start !== undefined && index > steps.indexOf("hora") ? ` · ${clock(sel.start)}` : ""}
              </li>
            )}
          </ul>
          {!meeting && totals && (
            <div className="mt-2 flex flex-col gap-1.5 border-t border-line-strong pt-5">
              <span className="flex items-baseline justify-between text-[14px]">
                <span className="text-muted">{c.resumen.total}</span>
                <span className="font-semibold tabular-nums">{money(totals.total)}</span>
              </span>
              <span className="mt-4 text-[11px] font-semibold tracking-[0.22em] text-accent-ink uppercase">
                {c.resumen.today}
              </span>
              <span
                key={totals.deposit}
                className="mg-funnel-pop font-display text-[46px] leading-none font-semibold tracking-[-0.03em] tabular-nums"
              >
                {money(totals.deposit)}
              </span>
              <span className="text-[12px] text-muted">
                {totals.depositPercent >= 100 ? c.resumen.full : fill(c.resumen.deposit, { p: totals.depositPercent })}
              </span>
              {cur === "DOP" && (
                <span className="mt-2 text-[12px] leading-snug text-faint">
                  {fill(c.resumen.pesos, { rate: DOP_PER_USD, usd: usd(totals.deposit) })}
                </span>
              )}
            </div>
          )}
        </>
      )}
      {withPay && !done && step === "resumen" && path && (
        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={submit}
            disabled={payBlocked}
            className="inline-flex min-h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-5 font-display text-[15px] font-bold text-on-accent transition hover:bg-accent-soft disabled:opacity-70"
          >
            {status.kind === "busy" ? (
              <>
                <Loader2 size={17} className="animate-spin" aria-hidden />{" "}
                {meeting ? c.resumen.booking : transferPay ? c.resumen.sending : c.resumen.paying}
              </>
            ) : (
              <>
                {payLabel} <ArrowRight size={17} aria-hidden />
              </>
            )}
          </button>
          {status.kind === "error" && (
            <p role="alert" className="text-[13px] text-bad">
              {status.text}
            </p>
          )}
          {!meeting && (
            <span className="flex items-center justify-center gap-1.5 text-[12px] text-muted">
              <Lock size={12} aria-hidden /> {transferPay ? c.resumen.transferNote : c.resumen.secure}
            </span>
          )}
        </div>
      )}
    </div>
  );

  const bg = path && path !== "meeting" ? quote.images[path] : "/images/hero-loop.jpg";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={meeting ? c.meetingTitle : c.title}
      className="fixed inset-0 z-[120] flex flex-col overflow-clip bg-canvas text-ink"
    >
      {/* Fondo: la foto del servicio en blanco y negro, muy tenue, con un velo que deja leer. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={bg}
        src={bg}
        alt=""
        aria-hidden
        className="mg-funnel-bg pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.07] grayscale"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-linear-to-r from-canvas via-canvas/90 to-canvas/60"
      />

      {/* Barra de arriba: marca, pistas y cerrar */}
      <header className="relative z-10 border-b border-line">
        <div className="flex items-center gap-3 px-4 py-3 sm:px-8">
          {step !== "que" && !done ? (
            <button
              type="button"
              onClick={back}
              aria-label={c.back}
              className="flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-full border border-line-strong transition hover:border-ink"
            >
              <ArrowLeft size={17} aria-hidden />
            </button>
          ) : null}
          <Wordmark title="Mikeall García" className="h-8" />
          <span className="hidden text-[13px] text-muted sm:inline">· {meeting ? c.meetingTitle : c.title}</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={c.close}
            className="ml-auto flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-full border border-line-strong transition hover:border-ink"
          >
            <X size={17} aria-hidden />
          </button>
        </div>
        {path && !done && (
          <nav
            aria-label={lang === "en" ? "Steps" : "Pasos"}
            className="no-scrollbar overflow-x-auto px-4 pb-3 sm:px-8"
          >
            <ol className="flex min-w-max items-center gap-1">
              {steps.map((s, i) => {
                const state = i < index ? "done" : i === index ? "now" : "next";
                return (
                  <li key={s} className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={state === "next"}
                      onClick={() => (i === 0 ? reset() : goTo(i))}
                      aria-current={state === "now" ? "step" : undefined}
                      className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] transition ${
                        state === "now"
                          ? "bg-accent font-bold text-on-accent"
                          : state === "done"
                            ? "cursor-pointer text-soft hover:text-ink"
                            : "text-faint"
                      }`}
                    >
                      <span className="font-display font-bold tabular-nums">{two(i)}</span>
                      <span className={state === "now" ? "" : "hidden md:inline"}>{STEP_NAME[s][lang]}</span>
                    </button>
                    {i < steps.length - 1 && (
                      <span aria-hidden className={`h-px w-4 ${i < index ? "bg-accent" : "bg-line-strong"}`} />
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
      </header>

      <div className="relative z-10 grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_400px]">
        {/* Columna de la pregunta */}
        <div
          ref={scroller}
          className="min-h-0 overflow-y-auto overscroll-contain px-4 pt-8 pb-40 sm:px-8 lg:px-14 lg:pt-12 lg:pb-16"
        >
          <div
            key={`${path}-${step}-${done}`}
            className={`${dir === 1 ? "mg-track-in" : "mg-track-back"} mx-auto flex w-full max-w-3xl flex-col gap-8`}
          >
            {done ? (
              renderDone()
            ) : (
              <>
                {step === "que" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.que.q} hint={c.que.hint} />
                    <ol className="border-t border-line">
                      {PATHS.map((p, i) => (
                        <Row
                          key={p}
                          n={i + 1}
                          title={c.paths[p].title}
                          text={c.paths[p].text}
                          price={p === "meeting" ? c.free : fill(c.from, { price: money(fromPrice(p)) })}
                          onClick={() => start(p)}
                          onHover={() => setHover(p)}
                        />
                      ))}
                    </ol>
                  </>
                )}

                {step === "ocasion" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.ocasion.q} />
                    <Choices
                      lang={lang}
                      list={quote.song.occasions}
                      value={sel.occasion}
                      onPick={(k) => {
                        update({ occasion: k });
                        go();
                      }}
                      price={(x) => (x.price ? `+ ${money(x.price)}` : null)}
                    />
                  </>
                )}
                {step === "genero" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.genero.q} hint={c.genero.hint} />
                    <Choices
                      lang={lang}
                      list={quote.song.genres}
                      value={sel.genre}
                      onPick={(k) => {
                        update({ genre: k });
                        go();
                      }}
                    />
                  </>
                )}
                {step === "duracion" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.duracion.q} />
                    <Choices
                      lang={lang}
                      list={quote.jingle.durations}
                      value={sel.duration}
                      onPick={(k) => {
                        update({ duration: k });
                        go();
                      }}
                      price={(x) => money(x.price)}
                    />
                  </>
                )}
                {step === "licencia" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.licencia.q} hint={c.licencia.hint} />
                    <Choices
                      lang={lang}
                      list={quote.jingle.licenses}
                      value={sel.license}
                      onPick={(k) => {
                        update({ license: k });
                        go();
                      }}
                      price={(x) => `+ ${money(x.price)}`}
                    />
                  </>
                )}
                {step === "formato" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.formato.q} />
                    <Choices
                      lang={lang}
                      list={quote.live.formats}
                      value={sel.format}
                      onPick={(k) => {
                        update({ format: k });
                        go();
                      }}
                      price={(x) => `${money(x.price)} ${c.formato.per}`}
                    />
                  </>
                )}
                {step === "evento" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.evento.q} />
                    <Choices
                      lang={lang}
                      list={quote.live.eventTypes}
                      value={sel.eventType}
                      onPick={(k) => {
                        update({ eventType: k });
                        go();
                      }}
                    />
                  </>
                )}
                {step === "lugar" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.lugar.q} hint={c.lugar.hint} />
                    <Choices
                      lang={lang}
                      list={quote.live.zones}
                      value={sel.zone}
                      onPick={(k) => {
                        update({ zone: k });
                        go();
                      }}
                      price={(x) => {
                        const z = quote.live.zones.find((zone) => zone.key === x.key);
                        if (!z || z.price === 0) return c.lugar.free;
                        return z.perMusician ? `+ ${money(z.price)} ${c.lugar.perMusician}` : `+ ${money(z.price)}`;
                      }}
                    />
                  </>
                )}
                {step === "tema" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.tema.q} hint={c.tema.hint} />
                    <Choices
                      lang={lang}
                      list={quote.meeting.topics}
                      value={sel.topic}
                      onPick={(k) => {
                        update({ topic: k });
                        go();
                      }}
                    />
                  </>
                )}

                {multi && (
                  <>
                    <Question
                      eyebrow={eyebrow}
                      title={step === "opciones" ? c.opciones.q : c.extras.q}
                      hint={step === "opciones" ? c.opciones.hint : c.extras.hint}
                    />
                    <ol className="border-t border-line">
                      {extrasList.map((o, i) => {
                        const on = sel.extras.includes(o.key);
                        return (
                          <Row
                            key={o.key}
                            n={i + 1}
                            toggle
                            on={on}
                            title={o.label[lang]}
                            text={o.text?.[lang]}
                            price={step === "opciones" ? `${money(o.price)} ${c.opciones.per}` : `+ ${money(o.price)}`}
                            onClick={() =>
                              update({ extras: on ? sel.extras.filter((x) => x !== o.key) : [...sel.extras, o.key] })
                            }
                          />
                        );
                      })}
                    </ol>
                  </>
                )}

                {(step === "cantidad" || step === "horas") && (
                  <>
                    <Question
                      eyebrow={eyebrow}
                      title={step === "cantidad" ? c.cantidad.q : path === "live" ? c.horas.qLive : c.horas.qSession}
                      hint={step === "cantidad" ? c.cantidad.hint : undefined}
                    />
                    <Stepper
                      value={step === "cantidad" ? sel.songs : sel.hours}
                      min={1}
                      max={
                        step === "cantidad"
                          ? quote.master.maxSongs
                          : path === "live"
                            ? quote.live.maxHours
                            : schedule.maxHours
                      }
                      unit={step === "cantidad" ? undefined : sel.hours === 1 ? c.horas.hour : c.horas.hours}
                      onChange={(n) =>
                        step === "cantidad" ? update({ songs: n }) : update({ hours: n, start: undefined })
                      }
                    />
                  </>
                )}

                {step === "nombres" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.nombres.q} hint={c.nombres.hint} />
                    <ol className="border-t border-line">
                      {Array.from({ length: sel.songs }, (_, i) => (
                        <li
                          key={i}
                          style={{ animationDelay: `${i * 35}ms` }}
                          className="mg-track-in grid grid-cols-[2.25rem_1fr] items-center gap-3 border-b border-line focus-within:border-accent sm:grid-cols-[3rem_1fr]"
                        >
                          <span className="font-display text-[15px] font-bold text-accent-ink tabular-nums">
                            {two(i + 1)}
                          </span>
                          <input
                            value={sel.titles?.[i] ?? ""}
                            onChange={(e) =>
                              update({ titles: Object.assign([...(sel.titles ?? [])], { [i]: e.target.value }) })
                            }
                            maxLength={120}
                            autoFocus={i === 0}
                            aria-label={fill(c.nombres.ph, { n: i + 1 })}
                            placeholder={fill(c.nombres.ph, { n: i + 1 })}
                            className="min-h-16 w-full bg-transparent font-display text-[22px] font-extrabold outline-none placeholder:font-semibold placeholder:text-faint"
                          />
                        </li>
                      ))}
                    </ol>
                  </>
                )}

                {step === "dia" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.dia.q} />
                    <ol className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0">
                      {days.map((d, i) => {
                        const closed = !hoursOf(d) || (d === now.date && (hoursOf(d)?.close ?? 0) <= now.hour + 1);
                        const date = new Date(`${d}T12:00:00Z`);
                        const on = sel.date === d;
                        const tag =
                          i === 0
                            ? c.dia.today
                            : i === 1
                              ? c.dia.tomorrow
                              : new Intl.DateTimeFormat(L, { weekday: "short", timeZone: "UTC" }).format(date);
                        return (
                          <li key={d} className="snap-start" style={{ animationDelay: `${i * 20}ms` }}>
                            <button
                              type="button"
                              disabled={closed}
                              onClick={() => {
                                update({ date: d, start: undefined });
                                go();
                              }}
                              className={`mg-track-in flex h-24 w-20 cursor-pointer flex-col justify-between border-t-2 px-1 pt-2 pb-1 text-left transition disabled:cursor-not-allowed disabled:opacity-30 sm:w-full ${
                                on
                                  ? "border-accent text-ink"
                                  : "border-line-strong text-soft hover:border-ink hover:text-ink"
                              }`}
                            >
                              <span className="text-[11px] tracking-[0.1em] text-muted uppercase">
                                {closed ? c.dia.closed : tag}
                              </span>
                              <span className="font-display text-[38px] leading-none font-black [font-stretch:80%] tabular-nums">
                                {date.getUTCDate()}
                              </span>
                              <span className="text-[11px] text-muted uppercase">
                                {new Intl.DateTimeFormat(L, { month: "short", timeZone: "UTC" }).format(date)}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                    {path === "live" && (
                      <label className="flex flex-wrap items-center gap-3 text-[14px] text-soft">
                        {c.dia.other}
                        <input
                          type="date"
                          min={now.date}
                          max={addDays(now.date, quote.live.daysAhead)}
                          value={sel.date && !days.includes(sel.date) ? sel.date : ""}
                          onChange={(e) => {
                            if (!e.target.value) return;
                            update({ date: e.target.value, start: undefined });
                            go();
                          }}
                          className="min-h-11 border-b border-line-strong bg-transparent px-1 text-[15px] outline-none focus:border-accent"
                        />
                      </label>
                    )}
                  </>
                )}

                {step === "hora" && (
                  <>
                    <Question
                      eyebrow={eyebrow}
                      title={meeting ? c.hora.qMeeting : path === "live" ? c.hora.qLive : c.hora.qSession}
                      hint={sel.date ? dayLabel(sel.date, lang) : undefined}
                    />
                    {loadError ? (
                      <p className="border-l-2 border-bad pl-4 text-[14px] text-bad">{c.hora.error}</p>
                    ) : taken === null ? (
                      <p className="flex items-center gap-2 text-[14px] text-soft">
                        <Loader2 size={16} className="animate-spin" aria-hidden /> {c.hora.loading}
                      </p>
                    ) : starts.filter((t) => !isTaken(t)).length === 0 ? (
                      <p className="border-l-2 border-line-strong pl-4 text-[14px] text-soft">{c.hora.none}</p>
                    ) : (
                      (
                        [
                          [c.hora.morning, (t: number) => t < 12],
                          [c.hora.afternoon, (t: number) => t >= 12 && t < 18],
                          [c.hora.night, (t: number) => t >= 18],
                        ] as [string, (t: number) => boolean][]
                      ).map(([label, test]) => {
                        const list = starts.filter(test);
                        if (!list.length) return null;
                        return (
                          <div key={label} className="grid gap-3 sm:grid-cols-[7rem_1fr]">
                            <span className="pt-2 text-[12px] font-bold tracking-[0.14em] text-muted uppercase">
                              {label}
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {list.map((t) => {
                                const busy = isTaken(t);
                                return (
                                  <button
                                    key={t}
                                    type="button"
                                    disabled={busy}
                                    onClick={() => {
                                      update({ start: t });
                                      go();
                                    }}
                                    className={`min-h-11 min-w-20 cursor-pointer rounded-full border px-4 font-display text-[16px] font-bold tabular-nums transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-30 ${
                                      sel.start === t
                                        ? "border-accent bg-accent text-on-accent"
                                        : "border-line-strong hover:border-ink"
                                    }`}
                                  >
                                    {clock(t)}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </>
                )}

                {step === "detalles" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.detalles.q} />
                    <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                      {path === "song" && (
                        <>
                          <Field
                            label={c.detalles.for_whom}
                            value={sel.details.for_whom ?? ""}
                            onChange={(v) => details("for_whom", v)}
                            placeholder={c.detalles.for_whomPh}
                            autoFocus
                          />
                          <Field
                            label={c.detalles.deadline}
                            type="date"
                            value={sel.details.deadline ?? ""}
                            onChange={(v) => details("deadline", v)}
                            min={addDays(now.date, 7)}
                          />
                          <Field
                            label={c.detalles.story}
                            value={sel.details.story ?? ""}
                            onChange={(v) => details("story", v)}
                            placeholder={c.detalles.storyPh}
                            area
                          />
                        </>
                      )}
                      {path === "jingle" && (
                        <>
                          <Field
                            label={c.detalles.brand}
                            value={sel.details.brand ?? ""}
                            onChange={(v) => details("brand", v)}
                            autoFocus
                          />
                          <Field
                            label={c.detalles.brief}
                            value={sel.details.brief ?? ""}
                            onChange={(v) => details("brief", v)}
                            placeholder={c.detalles.briefPh}
                            area
                          />
                        </>
                      )}
                      {path === "live" && (
                        <>
                          {abroad && (
                            <Field
                              label={c.detalles.country}
                              value={sel.details.country ?? ""}
                              onChange={(v) => details("country", v)}
                              placeholder={c.detalles.countryPh}
                              autoFocus
                            />
                          )}
                          <Field
                            label={c.detalles.city}
                            value={sel.details.city ?? ""}
                            onChange={(v) => details("city", v)}
                            placeholder={abroad ? "San Juan" : sel.zone === "interior" ? "Santiago" : "Santo Domingo"}
                            autoFocus={!abroad}
                          />
                          <Field
                            label={c.detalles.venue}
                            value={sel.details.venue ?? ""}
                            onChange={(v) => details("venue", v)}
                          />
                        </>
                      )}
                      {path === "session" && (
                        <Field
                          label={c.detalles.what}
                          value={sel.details.what ?? ""}
                          onChange={(v) => details("what", v)}
                          placeholder={c.detalles.whatPh}
                          area
                          autoFocus
                        />
                      )}
                    </div>
                  </>
                )}

                {step === "datos" && (
                  <>
                    <Question eyebrow={eyebrow} title={c.datos.q} hint={meeting ? c.datos.hintMeeting : c.datos.hint} />
                    <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                      <Field
                        label={c.datos.name}
                        value={contact.name}
                        onChange={(v) => setContact((x) => ({ ...x, name: v }))}
                        autoComplete="name"
                        error={touched && !nameOk ? c.datos.errName : undefined}
                        autoFocus
                      />
                      <Field
                        label={c.datos.email}
                        type="email"
                        value={contact.email}
                        onChange={(v) => setContact((x) => ({ ...x, email: v }))}
                        autoComplete="email"
                        error={touched && !emailOk ? c.datos.errEmail : undefined}
                      />
                      <Field
                        label={c.datos.phone}
                        type="tel"
                        value={contact.phone}
                        onChange={(v) => setContact((x) => ({ ...x, phone: v }))}
                        autoComplete="tel"
                      />
                      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                        <input
                          tabIndex={-1}
                          autoComplete="off"
                          value={contact.website}
                          onChange={(e) => setContact((x) => ({ ...x, website: e.target.value }))}
                        />
                      </div>
                    </div>
                  </>
                )}

                {step === "resumen" && full && (
                  <>
                    <Question eyebrow={eyebrow} title={meeting ? c.resumen.qMeeting : c.resumen.q} />
                    {/* Los créditos del pedido, como la contraportada de un disco */}
                    <div className="flex flex-col gap-6">
                      <div className="flex flex-col gap-1">
                        <span className="font-display text-[clamp(1.6rem,4vw,2.6rem)] leading-none font-extrabold tracking-[-0.02em] first-letter:uppercase">
                          {quoteTitle(full, lang)}
                        </span>
                        <span className="text-[13px] tracking-[0.14em] text-muted uppercase">{c.resumen.by}</span>
                      </div>
                      <dl className="grid gap-x-10 gap-y-4 border-t border-line pt-5 sm:grid-cols-2">
                        {[
                          ...quoteSummary(full, lang),
                          [c.resumen.client, contact.name] as [string, string],
                          [c.datos.email, contact.email] as [string, string],
                        ].map(([k, v], i) => (
                          <div
                            key={k}
                            style={{ animationDelay: `${i * 45}ms` }}
                            className="mg-track-in flex flex-col gap-0.5"
                          >
                            <dt className="text-[11px] font-bold tracking-[0.16em] text-faint uppercase">{k}</dt>
                            <dd
                              className={`text-[16px] font-semibold break-words ${k === c.datos.email ? "" : "first-letter:uppercase"}`}
                            >
                              {v}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      {!meeting && (
                        <p className="text-[12.5px] text-muted">{fill(c.resumen.account, { email: contact.email })}</p>
                      )}
                      {!meeting && totals && renderMethod(totals.deposit)}
                    </div>
                  </>
                )}

                {/* Continuar, debajo de la pregunta (en el teléfono va en la barra de abajo) */}
                {needsContinue && (
                  <div className="hidden items-center gap-4 lg:flex">
                    <button
                      type="button"
                      disabled={!canContinue}
                      onClick={onContinue}
                      className="inline-flex min-h-13 cursor-pointer items-center gap-2 rounded-full bg-accent px-7 font-display text-[15px] font-bold text-on-accent transition hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {step === "extras" && sel.extras.length === 0 ? c.skip : c.next}{" "}
                      <ArrowRight size={17} aria-hidden />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Columna del recibo (escritorio). En el primer paso muestra la portada del servicio que se señala. */}
        <aside className="relative hidden min-h-0 overflow-y-auto border-l border-line bg-surface/40 p-8 lg:block">
          {step === "que" && !done ? (
            <figure className="sticky top-0 flex flex-col gap-4">
              <div className="relative aspect-square overflow-hidden rounded-sm bg-surface-2 shadow-2xl shadow-black/50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={hover}
                  src={quote.images[hover]}
                  alt=""
                  className="mg-funnel-pop h-full w-full object-cover"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent"
                />
                <span className="absolute right-5 bottom-5 left-5 font-display text-[30px] leading-[0.95] font-black text-white uppercase [font-stretch:75%]">
                  {c.paths[hover].title}
                </span>
                <span className="absolute top-4 left-5 font-display text-[12px] font-bold tracking-[0.18em] text-white/80 uppercase">
                  Mikeall García
                </span>
              </div>
              <figcaption className="text-[13px] text-muted">{c.paths[hover].text}</figcaption>
            </figure>
          ) : (
            <div className="sticky top-0">{receipt(true)}</div>
          )}
        </aside>
      </div>

      {/* Barra de abajo (teléfono y tablet): total en vivo, abrir el recibo y continuar o pagar */}
      {path && !done && step !== "que" && (
        <div className="absolute inset-x-0 bottom-0 z-20 border-t border-line bg-canvas/95 px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSheet(true)}
              className="flex min-w-0 cursor-pointer flex-col items-start text-left"
            >
              <span className="flex items-center gap-1 text-[11px] tracking-[0.12em] text-muted uppercase">
                {c.receipt.see} <ChevronUp size={13} aria-hidden />
              </span>
              <span
                key={totals?.total}
                className="mg-funnel-pop font-display text-[22px] leading-tight font-black tabular-nums"
              >
                {meeting ? c.free : money(totals?.total ?? 0)}
              </span>
            </button>
            {step === "resumen" ? (
              <button
                type="button"
                onClick={submit}
                disabled={payBlocked}
                className="ml-auto inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-accent px-5 font-display text-[15px] font-bold text-on-accent disabled:opacity-70"
              >
                {status.kind === "busy" ? <Loader2 size={17} className="animate-spin" aria-hidden /> : null}
                {payLabel}
              </button>
            ) : needsContinue ? (
              <button
                type="button"
                disabled={!canContinue}
                onClick={onContinue}
                className="ml-auto inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-accent px-5 font-display text-[15px] font-bold text-on-accent disabled:opacity-40"
              >
                {step === "extras" && sel.extras.length === 0 ? c.skip : c.next} <ArrowRight size={17} aria-hidden />
              </button>
            ) : null}
          </div>
          {step === "resumen" && status.kind === "error" && (
            <p role="alert" className="mt-2 text-[13px] text-bad">
              {status.text}
            </p>
          )}
        </div>
      )}

      {/* El recibo en el teléfono, como hoja que sube */}
      {sheet && (
        <div
          className="absolute inset-0 z-30 flex items-end bg-black/60 lg:hidden"
          onClick={(e) => e.target === e.currentTarget && setSheet(false)}
        >
          <div className="mg-sheet-up w-full p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => setSheet(false)}
              aria-label={c.close}
              className="mx-auto mb-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-surface text-ink"
            >
              <X size={16} aria-hidden />
            </button>
            {receipt(false)}
          </div>
        </div>
      )}
    </div>
  );

  function renderMethod(amount: number) {
    return (
      <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
        <legend className="mb-3 text-[11px] font-bold tracking-[0.16em] text-faint uppercase">
          {c.resumen.method}
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["card", CreditCard, c.resumen.card, c.resumen.cardHint],
              ["transfer", Landmark, c.resumen.transfer, c.resumen.transferHint],
            ] as const
          ).map(([value, Icon, label, hint]) => (
            <label
              key={value}
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                method === value ? "border-accent bg-accent-tint" : "border-line hover:border-line-strong"
              }`}
            >
              <input
                type="radio"
                name="mg-pay-method"
                value={value}
                checked={method === value}
                onChange={() => {
                  setMethod(value);
                  if (status.kind === "error") setStatus({ kind: "idle" });
                }}
                className="sr-only"
              />
              <span
                className={`flex h-10 w-10 flex-none items-center justify-center rounded-full ${
                  method === value ? "bg-accent text-on-accent" : "bg-surface-2 text-muted"
                }`}
              >
                <Icon size={18} aria-hidden />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="font-display text-[16px] font-bold">{label}</span>
                <span className="text-[13px] text-muted">{hint}</span>
              </span>
            </label>
          ))}
        </div>

        {method === "transfer" && (
          <div className="mg-track-in flex flex-col gap-4">
            <p className="text-[14px] text-soft">
              {fill(c.resumen.transferTo, { amount: usd(amount) })}{" "}
              <span className="text-muted">
                ({fill(c.resumen.orPesos, { pesos: `RD$${toPesos(amount).toLocaleString(L)}` })})
              </span>
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {bankAccounts.map((a) => (
                <div
                  key={a.number}
                  className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4 text-[13px]"
                >
                  <span className="text-[11px] font-bold tracking-[0.16em] text-accent-ink uppercase">
                    {a.currency === "USD" ? "US$" : "RD$"} · {a.type[lang]}
                  </span>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                    <dt className="text-muted">{c.resumen.bank}</dt>
                    <dd className="font-semibold">{a.bank}</dd>
                    <dt className="text-muted">{c.resumen.accountNumber}</dt>
                    <dd className="flex items-center gap-2 font-semibold tabular-nums">
                      {a.number}
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(a.number);
                          setCopied(a.number);
                          setTimeout(() => setCopied((v) => (v === a.number ? null : v)), 1600);
                        }}
                        aria-label={c.resumen.copy}
                        title={c.resumen.copy}
                        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2 text-[11px] font-semibold text-muted hover:bg-surface-2 hover:text-ink"
                      >
                        {copied === a.number ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
                        {copied === a.number ? c.resumen.copied : null}
                      </button>
                    </dd>
                    <dt className="text-muted">{c.resumen.holder}</dt>
                    <dd className="font-semibold">{a.holder}</dd>
                    <dt className="text-muted">{c.resumen.taxId}</dt>
                    <dd className="font-semibold tabular-nums">{a.taxId}</dd>
                  </dl>
                </div>
              ))}
            </div>

            <label
              className={`flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed p-4 transition ${
                receiptImg ? "border-good bg-good-bg" : "border-line-strong hover:border-ink"
              }`}
            >
              <input
                type="file"
                accept={receiptUpload.accept}
                className="sr-only"
                onChange={(e) => void pickReceipt(e.target.files?.[0])}
              />
              {receiptImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={receiptImg} alt="" className="h-16 w-16 flex-none rounded-xl object-cover" />
              ) : (
                <span className="flex h-16 w-16 flex-none items-center justify-center rounded-xl bg-surface-2 text-muted">
                  {receiptState === "reading" ? (
                    <Loader2 size={22} className="animate-spin" aria-hidden />
                  ) : (
                    <Upload size={22} aria-hidden />
                  )}
                </span>
              )}
              <span className="flex flex-col gap-0.5">
                <span className="font-display text-[15px] font-bold">
                  {receiptImg ? (
                    <span className="inline-flex items-center gap-1.5 text-good">
                      <Check size={15} aria-hidden /> {c.resumen.upload}
                    </span>
                  ) : receiptState === "reading" ? (
                    c.resumen.reading
                  ) : (
                    c.resumen.upload
                  )}
                </span>
                <span className={`text-[12.5px] ${receiptState === "error" ? "text-bad" : "text-muted"}`}>
                  {receiptState === "error"
                    ? c.resumen.uploadError
                    : receiptImg
                      ? c.resumen.change
                      : c.resumen.uploadHint}
                </span>
              </span>
            </label>
          </div>
        )}
      </fieldset>
    );
  }

  function renderDone() {
    if (status.kind !== "done" || !path) return null;
    return (
      <div className="flex flex-col items-start gap-7 py-4">
        <span className="mg-funnel-pop flex items-center gap-2 rounded-full bg-good-bg px-4 py-2 text-[13px] font-bold text-good">
          <Check size={16} aria-hidden /> {status.number ?? c.done.eyebrow}
        </span>
        <h2 className="font-display text-[clamp(2.6rem,7vw,4.8rem)] leading-[0.95] font-bold tracking-[-0.04em]">
          {fill(c.done.title, { name: contact.name.split(" ")[0] })}
        </h2>
        <div className="flex max-w-xl flex-col gap-2 border-l-2 border-accent pl-5 text-[16px] text-soft">
          {meeting ? (
            <p>
              {fill(c.done.meeting, { date: dayLabel(sel.date!, lang), time: clock(sel.start!), email: contact.email })}
            </p>
          ) : (
            <>
              <p>
                {fill(status.transfer ? c.done.transfer : c.done.paid, {
                  amount: usd(status.paid),
                  number: status.number ?? "",
                })}
              </p>
              <p>{fill(c.done.account, { email: contact.email })}</p>
              {path === "master" && <p className="font-semibold text-ink">{c.done.upload}</p>}
            </>
          )}
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <a
            href={appHref(lang, "/cuenta")}
            className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-accent px-7 font-display text-[16px] font-bold text-on-accent transition hover:bg-accent-soft"
          >
            {c.done.goAccount} <ArrowRight size={18} aria-hidden />
          </a>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              reset();
            }}
            className="inline-flex min-h-13 cursor-pointer items-center justify-center rounded-full border border-line-strong px-7 font-display text-[15px] font-semibold transition hover:border-ink"
          >
            {c.done.stay}
          </button>
        </div>
      </div>
    );
  }
}

/** Contador grande, como el número de pista en la pantalla de un equipo. */
function Stepper({
  value,
  min,
  max,
  onChange,
  unit,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  unit?: string;
}) {
  return (
    <div className="flex items-center gap-6 border-y border-line py-6">
      <button
        type="button"
        aria-label="−1"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="flex h-14 w-14 flex-none cursor-pointer items-center justify-center rounded-full border border-line-strong transition hover:border-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-25"
      >
        <Minus size={22} aria-hidden />
      </button>
      <span className="flex flex-1 items-baseline justify-center gap-3">
        <span
          key={value}
          className="mg-funnel-pop font-display text-[clamp(5rem,14vw,8.5rem)] leading-none font-black [font-stretch:72%] tabular-nums"
        >
          {String(value).padStart(2, "0")}
        </span>
        {unit && <span className="text-[14px] tracking-[0.14em] text-muted uppercase">{unit}</span>}
      </span>
      <button
        type="button"
        aria-label="+1"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="flex h-14 w-14 flex-none cursor-pointer items-center justify-center rounded-full border border-line-strong transition hover:border-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-25"
      >
        <Plus size={22} aria-hidden />
      </button>
    </div>
  );
}

/** Campo de texto con solo la línea de abajo, como una ficha técnica. */
function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  area,
  autoFocus,
  autoComplete,
  error,
  min,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  area?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
  error?: string;
  min?: string;
}) {
  const cls =
    "w-full border-b-2 border-line-strong bg-transparent px-0 text-[18px] font-semibold outline-none placeholder:font-normal placeholder:text-faint focus:border-accent aria-[invalid=true]:border-bad";
  return (
    <label
      className={`flex flex-col gap-1 text-[11px] font-bold tracking-[0.16em] text-muted uppercase ${area ? "sm:col-span-2" : ""}`}
    >
      {label}
      {area ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          placeholder={placeholder}
          autoFocus={autoFocus}
          maxLength={2000}
          className={`${cls} resize-none py-2 tracking-normal normal-case`}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          min={min}
          maxLength={200}
          className={`${cls} min-h-12 tracking-normal normal-case`}
        />
      )}
      {error && <span className="text-[12px] font-normal tracking-normal text-bad normal-case">{error}</span>}
    </label>
  );
}

/** Una opción como fila del listado de canciones de un disco: número, nombre y precio a la derecha. */
function Row({
  n,
  title,
  text,
  price,
  on,
  onClick,
  toggle,
  disabled,
  onHover,
}: {
  n: number;
  title: string;
  text?: string;
  price?: string | null;
  on?: boolean;
  onClick: () => void;
  toggle?: boolean;
  disabled?: boolean;
  onHover?: () => void;
}) {
  return (
    <li style={{ animationDelay: `${n * 35}ms` }} className="mg-track-in">
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={onHover}
        onFocus={onHover}
        disabled={disabled}
        aria-pressed={toggle ? on : undefined}
        className={`group grid w-full cursor-pointer grid-cols-[2.25rem_1fr_auto] items-center gap-3 border-b border-line py-4 text-left transition disabled:cursor-not-allowed disabled:opacity-35 sm:grid-cols-[3rem_1fr_auto_2rem] sm:py-5 ${
          on ? "text-ink" : "text-soft hover:text-ink"
        }`}
      >
        <span
          className={`font-display text-[15px] font-bold tabular-nums transition ${on ? "text-accent-ink" : "text-faint group-hover:text-accent-ink"}`}
        >
          {two(n)}
        </span>
        <span className="flex min-w-0 flex-col">
          <span
            className={`font-display text-[clamp(1.35rem,3.2vw,2rem)] leading-[1.05] font-extrabold tracking-[-0.02em] [font-stretch:85%] transition group-hover:translate-x-1 ${
              on ? "text-ink" : ""
            }`}
          >
            {title}
          </span>
          {text && <span className="mt-0.5 text-[13px] text-muted">{text}</span>}
        </span>
        <span className={`text-right text-[14px] tabular-nums ${on ? "font-bold text-ink" : "text-muted"}`}>
          {price}
        </span>
        <span className="hidden justify-end sm:flex">
          {toggle ? (
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                on ? "border-accent bg-accent text-on-accent" : "border-line-strong group-hover:border-ink"
              }`}
            >
              {on ? <Check size={14} aria-hidden /> : <Plus size={14} aria-hidden />}
            </span>
          ) : (
            <ArrowRight
              size={18}
              aria-hidden
              className={`transition ${on ? "text-accent-ink" : "text-faint opacity-0 group-hover:translate-x-1 group-hover:opacity-100"}`}
            />
          )}
        </span>
      </button>
    </li>
  );
}

function Choices({
  lang,
  list,
  value,
  onPick,
  price,
}: {
  lang: "es" | "en";
  list: readonly Choice[];
  value?: string;
  onPick: (k: string) => void;
  price?: (x: Choice) => string | null;
}) {
  return (
    <ol className="border-t border-line">
      {list.map((x, i) => (
        <Row
          key={x.key}
          n={i + 1}
          title={x.label[lang]}
          text={x.text?.[lang]}
          price={price?.(x)}
          on={value === x.key}
          onClick={() => onPick(x.key)}
        />
      ))}
    </ol>
  );
}

function Question({ eyebrow, title, hint }: { eyebrow: string; title: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="font-display text-[13px] font-bold tracking-[0.16em] text-accent-ink uppercase tabular-nums">
        {eyebrow}
      </span>
      <h2 className="font-display text-[clamp(2.1rem,5vw,3.6rem)] leading-[1] font-bold tracking-[-0.035em] text-balance">
        {title}
      </h2>
      {hint && <p className="max-w-lg text-[15px] text-muted first-letter:uppercase">{hint}</p>}
    </div>
  );
}
