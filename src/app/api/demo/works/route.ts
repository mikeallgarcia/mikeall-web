import { NextResponse, type NextRequest } from "next/server";
import { allowed, bad, forbidden } from "@/lib/demo-api";
import { save, store } from "@/lib/demo-store";
import { workInput, toWork } from "@/lib/work-input";

/** Trabajos del portafolio que se ven en la web. Los edita Mikeall desde el panel. */
export async function GET() {
  return NextResponse.json({ works: store().works });
}

export async function POST(request: NextRequest) {
  if (!(await allowed(request))) return forbidden();
  const parsed = workInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return bad("invalid");
  const s = store();
  const work = toWork(parsed.data, s.works);
  s.works.unshift(work);
  save();
  return NextResponse.json({ ok: true, work });
}

/** Nuevo orden: lista de slugs. */
export async function PUT(request: NextRequest) {
  if (!(await allowed(request))) return forbidden();
  const order = (await request.json().catch(() => null)) as { order?: unknown } | null;
  if (!order || !Array.isArray(order.order)) return bad("invalid");
  const s = store();
  const rank = new Map((order.order as string[]).map((slug, i) => [slug, i]));
  s.works.sort((a, b) => (rank.get(a.slug) ?? 999) - (rank.get(b.slug) ?? 999));
  save();
  return NextResponse.json({ ok: true });
}
