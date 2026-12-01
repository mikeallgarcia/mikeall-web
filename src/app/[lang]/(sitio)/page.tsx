import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  CalendarClock,
  Calculator,
  CreditCard,
  Disc3,
  Megaphone,
  Mic2,
  PhoneCall,
  Sparkles,
} from "lucide-react";
import { fromPrice, quote, type QuotePath } from "@/config/quote";
import { site } from "@/config/site";
import { appHref } from "@/config/urls";
import { store } from "@/lib/demo-store";
import { pageI18n } from "@/lib/i18n/server";
import { money } from "@/lib/format";
import { HeroVideo, RotatingWord } from "@/components/hero-video";
import { WorkRow } from "@/components/work-row";
import { ExampleTag } from "@/components/ui";

// Los trabajos los edita Mikeall en su panel: se leen en cada visita.
export const dynamic = "force-dynamic";

/**
 * Una sola página pensada para convertir: todo lleva al cotizador (#cotizar) o a agendar una llamada (#agendar).
 * Precios y opciones salen de src/config/quote.ts; los trabajos, del portafolio que maneja Mikeall.
 */
const COPY = {
  es: {
    eyebrow: "República Dominicana",
    titleA: "Música para",
    words: ["tu boda", "tu marca", "tu evento", "tu historia", "tu disco"],
    lead: "Canciones a la medida, jingles, shows en vivo, mezcla, máster y sesiones de grabación. Eliges, ves el precio y pagas en minutos.",
    quote: "Cotizar ahora",
    call: "Agendar una llamada",
    pause: "Pausar el video",
    play: "Reproducir el video",
    strip: [
      "Precio claro antes de pagar",
      "Pago en línea con depósito",
      "Tu cuenta para seguir el pedido",
      "Español e inglés",
    ],
    musicEyebrow: "Escucha primero",
    musicTitle: "El audio habla más rápido.",
    musicLead: "Trabajos recientes. Dale play y sigue navegando: la música no se corta.",
    servicesEyebrow: "Servicios",
    servicesTitle: "¿Qué necesitas?",
    servicesLead: "Toca un servicio y arma tu precio paso a paso.",
    from: "Desde",
    per: { song: "", jingle: "", live: "por hora", master: "por canción", session: "por hora" } as Record<
      string,
      string
    >,
    services: {
      song: ["Canción a la medida", "Tu historia convertida en canción para una boda, un aniversario o un artista."],
      jingle: ["Jingle para tu marca", "Que tu negocio se quede sonando en redes, radio y tienda."],
      live: ["Show en vivo", "Solo, dúo o banda para bodas, hoteles y eventos."],
      master: ["Mezcla y máster", "Sube tu canción y recíbela lista para plataformas."],
      session: ["Sesión de grabación", "Horas para grabar con Mikeall. Él dirige y opera cada sesión."],
    } as Record<string, [string, string]>,
    cta: "Cotizar",
    liveEyebrow: "En vivo",
    liveTitle: "Que tu evento suene en serio.",
    liveLead:
      "Bodas, hoteles, eventos corporativos y conciertos. Eliges el formato, la fecha y las horas, y apartas la fecha con el depósito.",
    liveCta: "Apartar fecha",
    perHour: "por hora",
    howEyebrow: "Cómo funciona",
    howTitle: "De la idea al pago en cinco minutos.",
    how: [
      ["Eliges", "Qué necesitas y cómo lo quieres, con opciones claras."],
      ["Ves el precio", "El total se arma mientras eliges. Sin esperar cotización."],
      ["Pagas el depósito", "En línea y seguro. Se crea tu cuenta con tu correo."],
      ["Mikeall arranca", "Sigues el pedido, subes archivos y recibes tu música en tu cuenta."],
    ],
    unsureTitle: "¿No estás seguro de qué necesitas?",
    unsureLead: "Agenda una llamada de 30 minutos con Mikeall. Es gratis y eliges la hora en su calendario.",
    unsureCta: "Elegir hora",
    faqEyebrow: "Preguntas",
    faqTitle: "Lo que más nos preguntan",
    aboutEyebrow: "Sobre Mikeall",
    aboutTitle: "Un negocio de música, no solo un artista.",
    aboutBody:
      "Mikeall García canta, compone, produce y dirige cada sesión desde Punta Cana. Trabaja con personas, marcas y artistas de toda República Dominicana y de afuera. Texto de ejemplo: lo cambiamos por su biografía real.",
    contactTitle: "Hablemos",
    whatsapp: "Escribir por WhatsApp",
    account: "Entrar a mi cuenta",
    example: "Ejemplo",
  },
  en: {
    eyebrow: "Dominican Republic",
    titleA: "Music for",
    words: ["your wedding", "your brand", "your event", "your story", "your record"],
    lead: "Custom songs, jingles, live shows, mixing, mastering and recording sessions. Pick, see the price and pay in minutes.",
    quote: "Get a quote",
    call: "Book a call",
    pause: "Pause video",
    play: "Play video",
    strip: [
      "Clear price before paying",
      "Online payment with deposit",
      "Your account to track the order",
      "Spanish and English",
    ],
    musicEyebrow: "Listen first",
    musicTitle: "Audio speaks faster.",
    musicLead: "Recent work. Hit play and keep browsing: the music keeps going.",
    servicesEyebrow: "Services",
    servicesTitle: "What do you need?",
    servicesLead: "Tap a service and build your price step by step.",
    from: "From",
    per: { song: "", jingle: "", live: "per hour", master: "per song", session: "per hour" } as Record<string, string>,
    services: {
      song: ["Custom song", "Your story turned into a song for a wedding, an anniversary or an artist."],
      jingle: ["Jingle for your brand", "Make your business stick on social, radio and in store."],
      live: ["Live show", "Solo, duo or band for weddings, hotels and events."],
      master: ["Mixing and mastering", "Upload your song and get it ready for streaming."],
      session: ["Recording session", "Hours to record with Mikeall. He runs every session."],
    } as Record<string, [string, string]>,
    cta: "Quote",
    liveEyebrow: "Live",
    liveTitle: "Make your event sound serious.",
    liveLead:
      "Weddings, hotels, corporate events and concerts. Pick the format, date and hours, and hold the date with a deposit.",
    liveCta: "Hold a date",
    perHour: "per hour",
    howEyebrow: "How it works",
    howTitle: "From idea to payment in five minutes.",
    how: [
      ["Pick", "What you need and how you want it, with clear options."],
      ["See the price", "The total builds as you choose. No waiting for a quote."],
      ["Pay the deposit", "Online and secure. Your account is created with your email."],
      ["Mikeall starts", "Track the order, upload files and get your music in your account."],
    ],
    unsureTitle: "Not sure what you need?",
    unsureLead: "Book a 30-minute call with Mikeall. It's free and you pick the time on his calendar.",
    unsureCta: "Pick a time",
    faqEyebrow: "Questions",
    faqTitle: "What people ask most",
    aboutEyebrow: "About Mikeall",
    aboutTitle: "A music business, not just an artist.",
    aboutBody:
      "Mikeall García sings, writes, produces and runs every session from Punta Cana. He works with people, brands and artists across the Dominican Republic and abroad. Sample text: we'll replace it with his real bio.",
    contactTitle: "Let's talk",
    whatsapp: "Message on WhatsApp",
    account: "Go to my account",
    example: "Sample",
  },
};

const PATHS: { path: QuotePath; hash: string; Icon: typeof Mic2 }[] = [
  { path: "song", hash: "cancion", Icon: Sparkles },
  { path: "jingle", hash: "jingle", Icon: Megaphone },
  { path: "live", hash: "en-vivo", Icon: Mic2 },
  { path: "master", hash: "master", Icon: AudioLines },
  { path: "session", hash: "sesion", Icon: Disc3 },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="text-[12px] font-bold tracking-[0.18em] text-accent-ink uppercase">{children}</span>;
}

function Title({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h2
      className={`font-display text-[clamp(2.4rem,6vw,4.75rem)] leading-[0.92] font-black tracking-[-0.03em] text-balance [font-stretch:78%] ${className}`}
    >
      {children}
    </h2>
  );
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const c = COPY[lang];
  const works = store()
    .works.filter((w) => w.published !== false)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 6);

  return (
    <>
      {/* Hero con video de fondo */}
      <section
        id="inicio"
        className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-black pb-[calc(4.5rem+env(safe-area-inset-bottom))] text-white lg:justify-center lg:pb-0"
      >
        <HeroVideo src="/video/hero-loop.mp4" poster="/images/hero-loop.jpg" pauseLabel={c.pause} playLabel={c.play} />
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black via-black/55 to-black/30" />
        <div aria-hidden className="absolute inset-0 bg-linear-to-r from-black/70 via-black/20 to-transparent" />
        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pt-32 pb-16 sm:px-6 sm:pb-20 lg:pt-24 lg:pb-28">
          <span className="text-[12px] font-bold tracking-[0.2em] text-white/75 uppercase">{c.eyebrow}</span>
          <h1 className="font-display text-[clamp(3.5rem,14vw,8.5rem)] leading-[0.84] font-black tracking-[-0.045em] uppercase [font-stretch:72%]">
            {c.titleA}
            <br />
            <RotatingWord words={c.words} className="text-accent-bright" />
          </h1>
          <p className="max-w-xl text-[17px] leading-relaxed text-white/80 sm:text-[19px]">{c.lead}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href="#cotizar"
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-accent px-7 font-display text-[16px] font-bold text-on-accent transition hover:bg-accent-soft"
            >
              {c.quote} <ArrowRight size={18} aria-hidden />
            </a>
            <a
              href="#agendar"
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-white/35 bg-white/5 px-7 font-display text-[16px] font-semibold text-white backdrop-blur transition hover:border-white hover:bg-white/10"
            >
              <PhoneCall size={17} aria-hidden /> {c.call}
            </a>
          </div>
        </div>
        <div className="relative border-t border-white/15 bg-black/35 backdrop-blur-md lg:absolute lg:inset-x-0 lg:bottom-0">
          <ul className="no-scrollbar mx-auto flex max-w-7xl gap-8 overflow-x-auto px-4 py-4 pr-16 text-[13px] whitespace-nowrap text-white/80 sm:px-6 lg:justify-center">
            {c.strip.map((s) => (
              <li key={s} className="flex items-center gap-2">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent-bright" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Servicios: cada tarjeta abre el cotizador en ese servicio */}
      <section id="servicios" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:py-32">
        <div className="flex flex-col gap-3">
          <Eyebrow>{c.servicesEyebrow}</Eyebrow>
          <Title>{c.servicesTitle}</Title>
          <p className="text-[16px] text-muted">{c.servicesLead}</p>
        </div>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {PATHS.map(({ path, hash, Icon }, i) => {
            const [title, text] = c.services[path];
            return (
              <li key={path} className={i < 2 ? "lg:col-span-3" : "lg:col-span-2"}>
                <a
                  href={`#cotizar/${hash}`}
                  className="group relative flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-3xl border border-line bg-surface p-6 transition hover:-translate-y-1 hover:border-accent sm:min-h-80"
                >
                  <Image
                    src={quote.images[path]}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover opacity-60 transition duration-700 group-hover:scale-105 group-hover:opacity-75"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-linear-to-t from-black via-black/60 to-transparent"
                  />
                  <span className="relative flex items-center justify-between text-white">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 backdrop-blur">
                      <Icon size={20} aria-hidden />
                    </span>
                    <ArrowUpRight
                      size={22}
                      aria-hidden
                      className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-bright"
                    />
                  </span>
                  <span className="relative mt-auto pt-16 font-display text-[clamp(1.7rem,3vw,2.4rem)] leading-none font-extrabold text-white [font-stretch:85%]">
                    {title}
                  </span>
                  <span className="relative mt-2 max-w-sm text-[14px] text-white/75">{text}</span>
                  <span className="relative mt-4 flex items-center justify-between gap-3 border-t border-white/15 pt-4 text-white">
                    <span className="text-[13px] text-white/70">
                      {c.from} <b className="text-[16px] text-white">{money(fromPrice(path), lang)}</b> {c.per[path]}
                    </span>
                    <span className="rounded-full bg-accent px-4 py-2 text-[13px] font-bold text-on-accent">
                      {c.cta}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
          <li className="sm:col-span-2 lg:col-span-6">
            <a
              href="#agendar"
              className="group flex flex-col gap-4 rounded-3xl border border-dashed border-line-strong p-6 transition hover:border-accent sm:flex-row sm:items-center sm:justify-between sm:p-8"
            >
              <span className="flex items-center gap-4">
                <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-accent-tint text-accent-ink">
                  <CalendarClock size={22} aria-hidden />
                </span>
                <span className="flex flex-col">
                  <span className="font-display text-[22px] font-extrabold">{c.unsureTitle}</span>
                  <span className="text-[14px] text-muted">{c.unsureLead}</span>
                </span>
              </span>
              <span className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line-strong px-6 text-[14px] font-bold transition group-hover:border-accent group-hover:text-accent-ink">
                {c.unsureCta} <ArrowRight size={16} aria-hidden />
              </span>
            </a>
          </li>
        </ul>
        <p className="mt-4 text-[12px] text-faint">{t.common.priceExample}</p>
      </section>

      {/* Música */}
      <section id="musica" className="border-y border-line bg-surface/40">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-24 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:py-32">
          <div className="flex flex-col gap-3 lg:sticky lg:top-28 lg:self-start">
            <Eyebrow>{c.musicEyebrow}</Eyebrow>
            <Title>{c.musicTitle}</Title>
            <p className="max-w-sm text-[16px] text-muted">{c.musicLead}</p>
            <a
              href={site.social.soundcloud}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 self-start text-[14px] font-semibold text-accent-ink hover:underline"
            >
              SoundCloud <ArrowUpRight size={15} aria-hidden />
            </a>
          </div>
          <ol className="border-t border-line">
            {works.map((w, i) => (
              <WorkRow key={w.slug} work={w} index={i} lang={lang} t={t} />
            ))}
          </ol>
        </div>
      </section>

      {/* En vivo */}
      <section id="en-vivo" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:py-32">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <video
            src="/video/en-vivo.mp4"
            poster="/images/en-vivo-poster.jpg"
            controls
            playsInline
            preload="none"
            className="aspect-video w-full rounded-3xl bg-black object-cover"
            aria-label={c.liveTitle}
          />
          <div className="flex flex-col gap-4">
            <Eyebrow>{c.liveEyebrow}</Eyebrow>
            <Title>{c.liveTitle}</Title>
            <p className="text-[16px] text-muted">{c.liveLead}</p>
            <ul className="mt-2 flex flex-col border-t border-line">
              {quote.live.formats.map((f) => (
                <li key={f.key} className="flex items-baseline justify-between gap-4 border-b border-line py-3.5">
                  <span className="flex flex-col">
                    <span className="font-display text-[19px] font-bold">{f.label[lang]}</span>
                    {f.text && <span className="text-[13px] text-muted">{f.text[lang]}</span>}
                  </span>
                  <span className="text-[14px] whitespace-nowrap text-soft">
                    <b className="text-ink">{money(f.price, lang)}</b> {c.perHour}
                  </span>
                </li>
              ))}
            </ul>
            <a
              href="#cotizar/en-vivo"
              className="mt-2 inline-flex min-h-13 items-center justify-center gap-2 self-start rounded-full bg-accent px-6 font-display text-[15px] font-bold text-on-accent transition hover:bg-accent-soft"
            >
              {c.liveCta} <ArrowRight size={17} aria-hidden />
            </a>
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section id="como-funciona" className="border-y border-line bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:py-32">
          <div className="flex flex-col gap-3">
            <Eyebrow>{c.howEyebrow}</Eyebrow>
            <Title>{c.howTitle}</Title>
          </div>
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {c.how.map(([title, body], i) => {
              const Icon = [Sparkles, Calculator, CreditCard, AudioLines][i];
              return (
                <li key={title} className="relative flex flex-col gap-3 rounded-3xl border border-line bg-canvas p-6">
                  <span className="font-display text-[56px] leading-none font-black text-accent-ink/90 [font-stretch:75%] tabular-nums">
                    0{i + 1}
                  </span>
                  <span className="font-display text-[22px] font-extrabold">{title}</span>
                  <span className="text-[14px] leading-relaxed text-muted">{body}</span>
                  <Icon size={18} aria-hidden className="absolute top-6 right-6 text-faint" />
                </li>
              );
            })}
          </ol>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <a
              href="#cotizar"
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-accent px-7 font-display text-[16px] font-bold text-on-accent transition hover:bg-accent-soft"
            >
              {c.quote} <ArrowRight size={18} aria-hidden />
            </a>
            <a
              href="#agendar"
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-line-strong px-7 font-display text-[16px] font-semibold transition hover:border-ink"
            >
              <PhoneCall size={17} aria-hidden /> {c.call}
            </a>
          </div>
        </div>
      </section>

      {/* Preguntas */}
      <section
        id="preguntas"
        className="mx-auto grid max-w-7xl gap-10 px-4 py-24 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:py-32"
      >
        <div className="flex flex-col gap-3">
          <Eyebrow>{c.faqEyebrow}</Eyebrow>
          <Title>{c.faqTitle}</Title>
        </div>
        <div className="border-t border-line">
          {t.faq.items.map((f) => (
            <details key={f.q} className="group border-b border-line">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden
                  className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-line-strong text-[18px] transition group-open:rotate-45 group-open:border-accent group-open:text-accent-ink"
                >
                  +
                </span>
              </summary>
              <p className="pb-5 text-[15px] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Sobre Mikeall y contacto */}
      <section id="contacto" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:pb-32">
        <div className="grid overflow-hidden rounded-[2rem] border border-line bg-surface lg:grid-cols-[0.9fr_1.1fr]">
          <figure className="relative min-h-[420px]">
            <Image
              src="/images/mikeall-hero.jpg"
              alt="Mikeall García"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover object-[60%_25%]"
            />
          </figure>
          <div className="flex flex-col gap-5 p-6 sm:p-10 lg:p-14">
            <Eyebrow>{c.aboutEyebrow}</Eyebrow>
            <Title className="text-[clamp(2rem,4.5vw,3.5rem)]">{c.aboutTitle}</Title>
            <p className="text-[16px] leading-relaxed text-muted">
              {c.aboutBody} <ExampleTag>{c.example}</ExampleTag>
            </p>
            <div className="mt-2 border-t border-line pt-6">
              <span className="font-display text-[28px] font-extrabold">{c.contactTitle}</span>
              <dl className="mt-4 grid gap-4 text-[15px] sm:grid-cols-2">
                <div>
                  <dt className="text-[12px] tracking-[0.12em] text-faint uppercase">Booking</dt>
                  <dd>
                    <a
                      href={`tel:${site.bookingPhone.replace(/\s/g, "")}`}
                      className="font-semibold hover:text-accent-ink"
                    >
                      {site.bookingPhone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] tracking-[0.12em] text-faint uppercase">Email</dt>
                  <dd>
                    <a href={`mailto:${site.email}`} className="font-semibold hover:text-accent-ink">
                      {site.email}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <a
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-accent px-6 text-[15px] font-bold text-on-accent transition hover:bg-accent-soft"
              >
                {c.whatsapp}
              </a>
              <a
                href={appHref(lang, "/cuenta")}
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-line-strong px-6 text-[15px] font-semibold transition hover:border-ink"
              >
                {c.account}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
