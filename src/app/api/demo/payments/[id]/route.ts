import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { allowed, bad, forbidden } from "@/lib/demo-api";
import { save, store } from "@/lib/demo-store";

const body = z.object({ action: z.enum(["confirm", "reject"]) });

/**
 * Mikeall revisa el comprobante de una transferencia desde su panel.
 * Confirmar: el pago queda cobrado, se suma al pedido, el pedido arranca y la hora apartada queda confirmada.
 * Rechazar: el pago queda rechazado y el pedido sigue esperando el depósito.
 * Fase 1: la misma acción sobre las tablas payments y orders, con registro en el audit log.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await allowed(request))) return forbidden();
  const { id } = await params;
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return bad("invalid");
  const s = store();
  const p = s.payments.find((x) => x.id === id);
  if (!p) return bad("not_found", 404);
  if (p.status !== "pending") return bad("already", 409);

  if (parsed.data.action === "reject") {
    p.status = "rejected";
  } else {
    p.status = "succeeded";
    const order = s.orders.find((o) => o.id === p.orderId);
    if (order) {
      order.paid += p.amount;
      if (p.kind !== "balance") order.depositPaid += p.amount;
      if (order.status === "awaiting_deposit") order.status = "in_progress";
      for (const b of s.bookings) if (b.orderId === order.id && b.status === "held") b.status = "confirmed";
    }
  }
  save();
  return NextResponse.json({ ok: true, payment: { ...p, receipt: undefined } });
}
