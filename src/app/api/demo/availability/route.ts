import { NextResponse, type NextRequest } from "next/server";
import { store } from "@/lib/demo-store";

export const dynamic = "force-dynamic";

/**
 * Horas ocupadas de un día en la agenda de Mikeall (sesiones, reuniones, shows y bloqueos), en horas locales
 * de República Dominicana (UTC-4). Solo dice qué está ocupado: nunca de quién es.
 */
export async function GET(request: NextRequest) {
  const day = request.nextUrl.searchParams.get("dia") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return NextResponse.json({ taken: [] });
  const taken = store()
    .bookings.filter((b) => b.status !== "canceled")
    .map((b) => {
      const local = new Date(Date.parse(b.startsAt) - 4 * 3600_000);
      return {
        date: local.toISOString().slice(0, 10),
        from: local.getUTCHours() + local.getUTCMinutes() / 60,
        minutes: b.minutes,
      };
    })
    .filter((x) => x.date === day)
    .map((x) => [x.from, x.from + x.minutes / 60] as [number, number]);
  return NextResponse.json({ taken });
}
