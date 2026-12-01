import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { demoCredentials, demoToken } from "@/lib/demo-gate";

/** Las rutas que cambian datos piden la llave del demo (el app la manda en x-demo-key) o la cookie de la clave. */
export async function allowed(request: NextRequest) {
  const creds = demoCredentials();
  if (!creds) return true;
  const token = await demoToken(creds.user, creds.pass);
  return request.headers.get("x-demo-key") === token || request.cookies.get("mg_demo")?.value === token;
}

export const forbidden = () => NextResponse.json({ error: "forbidden" }, { status: 403 });
export const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
