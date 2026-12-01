import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { allowed, bad, forbidden } from "@/lib/demo-api";
import { newId, overlaps, save, store } from "@/lib/demo-store";

const body = z.object({
  startsAt: z.iso.datetime(),
  minutes: z
    .number()
    .int()
    .min(15)
    .max(12 * 60),
  notes: z.string().trim().max(200).default(""),
});

/** Bloquear horas en la agenda desde el panel. */
export async function POST(request: NextRequest) {
  if (!(await allowed(request))) return forbidden();
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return bad("invalid");
  if (overlaps(parsed.data.startsAt, parsed.data.minutes)) return bad("taken", 409);
  const b = {
    id: newId("bk"),
    kind: "block" as const,
    clientId: null,
    clientName: "Bloqueado",
    startsAt: parsed.data.startsAt,
    minutes: parsed.data.minutes,
    status: "confirmed" as const,
    notes: parsed.data.notes,
    orderId: null,
    createdAt: new Date().toISOString(),
  };
  store().bookings.push(b);
  save();
  return NextResponse.json({ ok: true, booking: b });
}
