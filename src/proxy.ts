import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_PATH, demoGate } from "@/lib/demo-gate";

/**
 * 1. Clave del demo (si DEMO_USER y DEMO_PASSWORD existen).
 * 2. Idiomas: español en la raíz (/servicios) e inglés con prefijo (/en/servicios).
 *    Las rutas en español se reescriben por dentro a /es/... para que todo viva bajo src/app/[lang].
 */
export async function proxy(request: NextRequest) {
  const locked = await demoGate(request);
  if (locked) return locked;

  const { pathname, search } = request.nextUrl;
  if (pathname === ACCESS_PATH || pathname.startsWith(`${ACCESS_PATH}/`)) return NextResponse.next();

  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();

  // /es/... no es una URL pública: se redirige a la versión sin prefijo.
  if (pathname === "/es" || pathname.startsWith("/es/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    url.search = search;
    return NextResponse.redirect(url, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/es${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/((?!_next/|api/|images/|video/|audio/|favicon.ico|icon.svg|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|mp4|mp3|pdf|woff2)$).*)",
  ],
};
