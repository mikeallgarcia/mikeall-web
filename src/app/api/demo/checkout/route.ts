import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { quote, quoteTotal, PATH_SERVICE, type QuoteSelection } from "@/config/quote";
import { quoteSummary, quoteTitle } from "@/lib/quote-summary";
import { mockPaymentProvider } from "@/lib/payments/provider";
import { bad } from "@/lib/demo-api";
import { demoCookieDomain } from "@/lib/demo-gate";
import { newId, nextNumber, overlaps, save, store, upsertClient, type StoreBooking } from "@/lib/demo-store";

/**
 * Cierre del cotizador de la web: recalcula el total con los precios del catálogo (nunca confía en lo que manda
 * el navegador), cobra (simulado), crea la cuenta del cliente, el pedido, el pago y, si aplica, la cita en la agenda.
 * Fase 1: Stripe Checkout + webhook idempotente, Supabase Auth para la cuenta y las tablas orders/bookings.
 */

const keys = (list: readonly { key: string }[]) => list.map((c) => c.key) as [string, ...string[]];
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const selection = z.discriminatedUnion("path", [
  z.object({
    path: z.literal("song"),
    occasion: z.enum(keys(quote.song.occasions)),
    genre: z.enum(keys(quote.song.genres)),
    extras: z.array(z.enum(keys(quote.song.extras))).max(10),
    details: z.object({
      for_whom: z.string().trim().min(1).max(120),
      story: z.string().trim().max(2000).optional(),
      deadline: date.optional().or(z.literal("")),
    }),
  }),
  z.object({
    path: z.literal("jingle"),
    duration: z.enum(keys(quote.jingle.durations)),
    license: z.enum(keys(quote.jingle.licenses)),
    extras: z.array(z.enum(keys(quote.jingle.extras))).max(10),
    details: z.object({ brand: z.string().trim().min(1).max(120), brief: z.string().trim().max(2000).optional() }),
  }),
  z.object({
    path: z.literal("live"),
    format: z.enum(keys(quote.live.formats)),
    eventType: z.enum(keys(quote.live.eventTypes)),
    zone: z.enum(keys(quote.live.zones)),
    date,
    start: z.number().min(8).max(23),
    hours: z.number().int().min(1).max(quote.live.maxHours),
    extras: z.array(z.enum(keys(quote.live.extras))).max(10),
    details: z.object({
      city: z.string().trim().min(1).max(120),
      country: z.string().trim().max(120).optional(),
      venue: z.string().trim().max(160).optional(),
    }),
  }),
  z.object({
    path: z.literal("master"),
    extras: z
      .array(z.enum(keys(quote.master.options)))
      .min(1)
      .max(10),
    songs: z.number().int().min(1).max(quote.master.maxSongs),
    titles: z.array(z.string().max(120)).max(quote.master.maxSongs).optional(),
    details: z.object({}).passthrough(),
  }),
  z.object({
    path: z.literal("session"),
    date,
    start: z.number().min(0).max(23.5),
    hours: z.number().int().min(1).max(6),
    extras: z.array(z.enum(keys(quote.session.extras))).max(10),
    details: z.object({ what: z.string().trim().max(500).optional() }),
  }),
  z.object({
    path: z.literal("meeting"),
    topic: z.enum(keys(quote.meeting.topics)),
    date,
    start: z.number().min(0).max(23.5),
    extras: z.array(z.string()).max(0),
    details: z.object({ note: z.string().trim().max(500).optional() }),
  }),
]);

const body = z.object({
  selection,
  contact: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.email(),
    phone: z.string().trim().max(40).optional(),
  }),
  lang: z.enum(["es", "en"]).default("es"),
  method: z.enum(["card", "transfer"]).default("card"),
  /** Foto del comprobante, ya reducida en el navegador. */
  receipt: z
    .string()
    .regex(/^data:image\/(jpeg|png|webp);base64,/)
    .max(1_500_000)
    .optional(),
  website: z.string().max(0).optional(), // honeypot
});

/** Hora local de República Dominicana (UTC-4) a ISO. */
const toIso = (d: string, hour: number) => {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day, Math.floor(hour) + 4, (hour % 1) * 60)).toISOString();
};

const TURNAROUND: Record<string, number> = { song: 21, jingle: 10, master: 5 };

export async function POST(request: NextRequest) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return bad("invalid");
  const { contact, lang, method, receipt } = parsed.data;
  const transfer = method === "transfer" && parsed.data.selection.path !== "meeting";
  if (transfer && !receipt) return bad("receipt");
  const sel = { hours: 1, songs: 1, ...parsed.data.selection } as QuoteSelection;
  // Fuera del país: el país es obligatorio para cotizar viaje y estadía.
  if (
    sel.path === "live" &&
    quote.live.zones.find((z) => z.key === sel.zone)?.askCountry &&
    !sel.details.country?.trim()
  )
    return bad("country");
  const place = [sel.details.city, sel.details.country].filter((x) => x?.trim()).join(", ");
  const s = store();
  const now = new Date().toISOString();

  // Citas: la hora tiene que estar libre y en el futuro.
  let booking: StoreBooking | null = null;
  if (sel.path === "meeting" || sel.path === "session" || sel.path === "live") {
    const startsAt = toIso(sel.date!, sel.start!);
    const minutes = sel.path === "meeting" ? quote.meeting.minutes : sel.hours * 60;
    if (Date.parse(startsAt) < Date.now()) return bad("past");
    if (overlaps(startsAt, minutes)) return bad("taken", 409);
    booking = {
      id: newId("bk"),
      kind: sel.path === "meeting" ? "meeting" : sel.path === "live" ? "live" : "session",
      clientId: null,
      clientName: contact.name,
      startsAt,
      minutes,
      // Con transferencia la hora queda apartada hasta que Mikeall confirma el pago.
      status: transfer ? "held" : "confirmed",
      notes:
        sel.path === "meeting" ? quoteSummary(sel, lang)[0][1] : sel.path === "live" ? place : (sel.details.what ?? ""),
      orderId: null,
      createdAt: now,
    };
  }

  const client = upsertClient({
    name: contact.name,
    email: contact.email,
    phone: contact.phone,
    city: place || undefined,
  });
  const totals = quoteTotal(sel);
  let orderNumber: string | null = null;

  if (sel.path !== "meeting") {
    const pay = transfer
      ? { ok: true as const }
      : await mockPaymentProvider.createCheckout({
          orderId: "nuevo",
          kind: totals.depositPercent >= 100 ? "full" : "deposit",
          amount: totals.deposit,
          currency: "USD",
          description: quoteTitle(sel, lang),
        });
    if (!pay.ok) return bad("payment", 402);

    const id = newId("or");
    orderNumber = nextNumber("P");
    const days = TURNAROUND[sel.path];
    s.orders.unshift({
      id,
      number: orderNumber,
      requestId: null,
      serviceSlug: PATH_SERVICE[sel.path],
      clientId: client.id,
      title: quoteTitle(sel, lang),
      total: totals.total,
      depositPaid: transfer ? 0 : totals.deposit,
      paid: transfer ? 0 : totals.deposit,
      status: transfer ? "awaiting_deposit" : "in_progress",
      dueAt: booking ? booking.startsAt : days ? new Date(Date.now() + days * 86400_000).toISOString() : null,
      createdAt: now,
      summary: [
        ...quoteSummary(sel, lang),
        ...Object.entries(sel.details)
          .filter(([, v]) => typeof v === "string" && v.trim())
          .map(([k, v]) => [k, String(v)] as [string, string]),
      ],
      source: "web",
    });
    s.payments.unshift({
      id: newId("pay"),
      orderId: id,
      clientName: client.name,
      kind: totals.depositPercent >= 100 ? "full" : "deposit",
      amount: totals.deposit,
      provider: transfer ? "transfer" : "mock",
      status: transfer ? "pending" : "succeeded",
      method: transfer ? "transfer" : "card",
      ...(transfer ? { receipt } : {}),
      createdAt: now,
    });
    if (booking) booking.orderId = id;
  }
  if (booking) {
    booking.clientId = client.id;
    s.bookings.push(booking);
  }
  save();

  // En el demo, la cookie hace de "sesión iniciada": el app abre la cuenta de este cliente.
  const res = NextResponse.json({
    ok: true,
    orderNumber,
    clientId: client.id,
    method: transfer ? "transfer" : "card",
    paid: totals.deposit,
    total: totals.total,
  });
  const domain = demoCookieDomain();
  res.cookies.set("mg_client", client.id, {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    ...(domain ? { domain } : {}),
  });
  return res;
}
