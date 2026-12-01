import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { allowed, bad, forbidden } from "@/lib/demo-api";
import { overlaps, save, store } from "@/lib/demo-store";

const patch = z.object({
  startsAt: z.iso.datetime().optional(),
  minutes: z
    .number()
    .int()
    .min(15)
    .max(12 * 60)
    .optional(),
  status: z.enum(["held", "confirmed", "completed", "canceled"]).optional(),
});

/** Mover una cita de la agenda (arrastrar en el panel) o cambiar su estado. */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await allowed(request))) return forbidden();
  const { id } = await params;
  const parsed = patch.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return bad("invalid");
  const b = store().bookings.find((x) => x.id === id);
  if (!b) return bad("not_found", 404);
  const startsAt = parsed.data.startsAt ?? b.startsAt;
  const minutes = parsed.data.minutes ?? b.minutes;
  if ((parsed.data.startsAt || parsed.data.minutes) && overlaps(startsAt, minutes, b.id)) return bad("taken", 409);
  const before = { startsAt: b.startsAt, minutes: b.minutes };
  Object.assign(b, { startsAt, minutes }, parsed.data.status ? { status: parsed.data.status } : {});
  save();
  return NextResponse.json({ ok: true, booking: b, before });
}
