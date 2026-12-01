import { NextResponse, type NextRequest } from "next/server";
import { allowed, forbidden } from "@/lib/demo-api";
import { resetStore } from "@/lib/demo-store";

/** Vuelve a dejar el demo como al principio (útil antes de presentarlo). */
export async function POST(request: NextRequest) {
  if (!(await allowed(request))) return forbidden();
  resetStore();
  return NextResponse.json({ ok: true });
}
