import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { DEMO_COOKIE, WELCOME_COOKIE, demoCookieDomain, demoCredentials, demoToken, safeNext } from "@/lib/demo-gate";

const schema = z.object({
  user: z.string().trim().min(1).max(100),
  password: z.string().min(1).max(200),
  next: z.string().max(500).optional(),
});

// Intentos fallidos por IP, en memoria (suficiente para un demo; en producción va en la base o en el borde).
const attempts = new Map<string, { count: number; until: number }>();

function constantTimeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const parsed = schema.safeParse({
    user: form.get("user"),
    password: form.get("password"),
    next: form.get("next") ?? undefined,
  });
  const creds = demoCredentials();
  const next = safeNext(parsed.success ? parsed.data.next : null);
  const back = (error: boolean) => {
    const url = new URL("/acceso", request.url);
    if (error) url.searchParams.set("error", "1");
    if (next !== "/") url.searchParams.set("next", next);
    return NextResponse.redirect(url, 303);
  };

  if (!creds) return NextResponse.redirect(new URL(next, request.url), 303);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const record = attempts.get(ip);
  if (record && record.until > Date.now() && record.count >= 8) return back(true);

  const ok =
    parsed.success &&
    constantTimeEqual(parsed.data.user.toLowerCase(), creds.user.toLowerCase()) &&
    constantTimeEqual(parsed.data.password, creds.pass);

  if (!ok) {
    const count = record && record.until > Date.now() ? record.count + 1 : 1;
    attempts.set(ip, { count, until: Date.now() + 15 * 60 * 1000 });
    return back(true);
  }

  attempts.delete(ip);
  const res = NextResponse.redirect(new URL(next, request.url), 303);
  const secure = request.nextUrl.protocol === "https:";
  const domain = demoCookieDomain();
  res.cookies.set(DEMO_COOKIE, await demoToken(creds.user, creds.pass), {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    ...(domain ? { domain } : {}),
  });
  res.cookies.set(WELCOME_COOKIE, "1", {
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 10,
    ...(domain ? { domain } : {}),
  });
  return res;
}
