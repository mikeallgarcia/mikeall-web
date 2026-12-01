import { NextResponse } from "next/server";
import { store } from "@/lib/demo-store";

export const dynamic = "force-dynamic";

/** Todo el estado del demo en una llamada (lo lee el app para el panel y el área del cliente). */
export async function GET() {
  const s = store();
  return NextResponse.json({
    clients: s.clients,
    orders: s.orders,
    bookings: s.bookings,
    payments: s.payments,
    works: s.works,
  });
}
