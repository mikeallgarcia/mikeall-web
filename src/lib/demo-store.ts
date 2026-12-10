import "server-only";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { demoDate } from "@/lib/format";
import { works as seedWorks } from "@/lib/demo/seed";
import type { Work } from "@/lib/types";

/**
 * "Backend" del demo (Fase 0). Hace de base de datos para que todo se conecte de verdad en la presentación:
 * lo que se paga en el cotizador de la web aparece en el panel, la reunión agendada sale en la agenda y se
 * puede mover, y los trabajos que Mikeall edita en el panel salen en la web.
 * Vive en memoria y en un archivo temporal (sobrevive a recargas en local). La web lo expone en /api/demo/*
 * y el app (puerto 8001) lo lee y lo cambia por esas rutas.
 * En Fase 1 todo esto son tablas de Supabase con RLS y este archivo se borra.
 */

export type StoreClient = { id: string; name: string; email: string; phone: string; city: string; createdAt: string };

export type StoreOrder = {
  id: string;
  number: string;
  requestId: null;
  serviceSlug: string;
  clientId: string;
  title: string;
  total: number;
  depositPaid: number;
  paid: number;
  status: "awaiting_deposit" | "in_progress" | "in_review" | "delivered" | "completed" | "canceled";
  dueAt: string | null;
  createdAt: string;
  summary: [string, string][];
  source: "web";
};

export type BookingKind = "session" | "meeting" | "live" | "block";

export type StoreBooking = {
  id: string;
  kind: BookingKind;
  clientId: string | null;
  clientName: string;
  startsAt: string;
  minutes: number;
  status: "held" | "confirmed" | "completed" | "canceled";
  notes: string;
  orderId: string | null;
  createdAt: string;
};

export type StorePayment = {
  id: string;
  orderId: string;
  clientName: string;
  kind: "deposit" | "balance" | "full";
  amount: number;
  provider: "mock" | "transfer";
  status: "succeeded" | "pending" | "rejected";
  method: "card" | "transfer";
  receipt?: string;
  createdAt: string;
};

type Store = {
  version: 2;
  createdAt: string;
  clients: StoreClient[];
  orders: StoreOrder[];
  bookings: StoreBooking[];
  payments: StorePayment[];
  works: Work[];
  seq: number;
};

const FILE = join(tmpdir(), "mikeallgarcia-demo-store.json");
/** Pasadas estas horas se vuelve a sembrar, para que las fechas de ejemplo sigan siendo "esta semana". */
const MAX_AGE_HOURS = 20;

function seed(): Store {
  const b = (
    id: string,
    kind: BookingKind,
    clientName: string,
    day: number,
    hour: number,
    minutes: number,
    notes: string,
    clientId: string | null = null,
    status: StoreBooking["status"] = "confirmed",
  ): StoreBooking => ({
    id,
    kind,
    clientId,
    clientName,
    startsAt: demoDate(day, Math.floor(hour), (hour % 1) * 60),
    minutes,
    status,
    notes,
    orderId: null,
    createdAt: demoDate(-3, 9),
  });
  return {
    version: 2,
    createdAt: new Date().toISOString(),
    clients: [],
    orders: [],
    payments: [],
    works: structuredClone(seedWorks),
    seq: 70,
    bookings: [
      b("bk1", "session", "Andrés Polanco", 0, 11, 120, "Voces para maqueta", "c3"),
      b("bk2", "meeting", "Paola Castillo", 0, 14.5, 30, "Canción para los 15 de Camila"),
      b("bk3", "session", "Kelvin Ureña", 0, 16, 180, "Guitarras y coros", "c6"),
      b("bk4", "meeting", "Hotel Playa Coral", 1, 10, 30, "Jingle para la temporada alta", "c2"),
      b("bk5", "session", "Enmanuel Méndez", 2, 15, 120, "Voces, tema propio", "c1"),
      b("bk6", "live", "Rosa y Daniel", 4, 19, 180, "Boda en Casa de Campo", "c5"),
      b("bk7", "block", "Bloqueado", 3, 12, 120, "Ensayo con la banda"),
      b("bk8", "session", "Andrés Polanco", 5, 13, 240, "Podcast, 2 episodios", "c3"),
      b("bk9", "meeting", "Café Ámbar", 3, 16, 30, "Revisión de la maqueta", "c4"),
    ],
  };
}

function load(): Store {
  try {
    if (existsSync(FILE)) {
      const data = JSON.parse(readFileSync(FILE, "utf8")) as Store;
      const age = (Date.now() - Date.parse(data.createdAt)) / 3600_000;
      if (data.version === 2 && age < MAX_AGE_HOURS) return data;
    }
  } catch {
    /* archivo dañado: se siembra de nuevo */
  }
  return seed();
}

const g = globalThis as unknown as { __mgStore?: Store };

export function store(): Store {
  if (!g.__mgStore) g.__mgStore = load();
  return g.__mgStore;
}

export function save() {
  try {
    writeFileSync(FILE, JSON.stringify(store()));
  } catch {
    /* sin disco (por ejemplo en Vercel): queda solo en memoria */
  }
}

export function nextNumber(prefix: string) {
  const s = store();
  s.seq += 1;
  return `${prefix}-${String(s.seq).padStart(4, "0")}`;
}

export const newId = (p: string) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Busca el cliente por correo o lo crea (en Fase 1: Supabase Auth crea la cuenta y manda el enlace de acceso). */
export function upsertClient(input: { name: string; email: string; phone?: string; city?: string }) {
  const s = store();
  const email = input.email.trim().toLowerCase();
  let c = s.clients.find((x) => x.email === email);
  if (!c) {
    c = {
      id: newId("cl"),
      name: input.name.trim(),
      email,
      phone: input.phone?.trim() ?? "",
      city: input.city?.trim() ?? "",
      createdAt: new Date().toISOString(),
    };
    s.clients.push(c);
  }
  return c;
}

/** ¿Se cruza con otra cita (que no esté cancelada)? */
export function overlaps(startsAt: string, minutes: number, ignoreId?: string) {
  const a = Date.parse(startsAt);
  const b = a + minutes * 60_000;
  return store().bookings.some((x) => {
    if (x.id === ignoreId || x.status === "canceled") return false;
    const xa = Date.parse(x.startsAt);
    return a < xa + x.minutes * 60_000 && xa < b;
  });
}

/** Deja el demo como recién sembrado. */
export function resetStore() {
  g.__mgStore = seed();
  save();
}
