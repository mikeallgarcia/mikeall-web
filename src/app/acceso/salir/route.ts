import { NextResponse, type NextRequest } from "next/server";
import { DEMO_COOKIE, WELCOME_COOKIE, demoCookieDomain } from "@/lib/demo-gate";

export async function GET(request: NextRequest) {
  const res = NextResponse.redirect(new URL("/acceso", request.url), 303);
  const domain = demoCookieDomain();
  res.cookies.set(DEMO_COOKIE, "", { path: "/", maxAge: 0, ...(domain ? { domain } : {}) });
  res.cookies.set(WELCOME_COOKIE, "", { path: "/", maxAge: 0, ...(domain ? { domain } : {}) });
  return res;
}
