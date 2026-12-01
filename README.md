# Mikeall García · Web (Fase 0, demo)

Sitio público de Mikeall García: `mikeallgarcia.com`, puerto 8000.
El área de clientes y el panel viven en otro proyecto (`C:\Users\HenryMillstone\app.mikeallgarcia.com`, puerto 8001), igual que dB Studios BCN.

Demo navegable para la propuesta de Mikeall García, construido sobre Millstone Core.
Todo usa datos de ejemplo: nada se guarda ni se cobra. Los cuatro trabajos en vivo del portafolio son los públicos de su SoundCloud.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript estricto · Tailwind CSS v4 · zod · pnpm 10.

## Arrancar en local

```powershell
pnpm install
copy .env.example .env.local   # pon DEMO_USER y DEMO_PASSWORD
pnpm dev                       # http://localhost:8000
```

Para ver el área del cliente y el panel, levanta también el app (`pnpm dev` en `app.mikeallgarcia.com`, puerto 8001).

```powershell
# versión compilada de la web
pnpm build
pnpm start                     # http://localhost:8000
```

## Cómo se presenta

1. Entras en `/acceso` con el usuario y la clave del demo (`DEMO_USER` / `DEMO_PASSWORD`).
2. Al entrar aparece el modal con el video, el resumen de precios y el botón para descargar la propuesta en PDF.
3. La barra amarilla de arriba salta entre **Sitio** (8000), **Área del cliente** y **Panel de Mikeall** (8001), y vuelve a abrir la **Propuesta**. La clave sirve para los dos: en local la cookie vale para todos los puertos y en producción se usa `DEMO_COOKIE_DOMAIN=.mikeallgarcia.com`.

Si las dos variables no existen, el demo queda abierto sin pantalla de acceso.

## Dónde se cambia cada cosa

| Qué                                                                  | Archivo                                     |
| -------------------------------------------------------------------- | ------------------------------------------- |
| Precios de la propuesta, video del modal y PDF                       | `src/config/proposal.ts`                    |
| Servicios, precios de ejemplo, depósitos y campos de cada formulario | `src/config/services.ts`                    |
| Horario de sesiones, retención y política de cancelación             | `src/config/schedule.ts`                    |
| Contacto, redes, moneda y política de archivos                       | `src/config/site.ts`                        |
| Textos en español e inglés                                           | `src/lib/i18n/es.ts` y `src/lib/i18n/en.ts` |
| Datos de ejemplo (clientes, pedidos, sesiones, pagos)                | `src/lib/demo/seed.ts`                      |
| Colores (tokens)                                                     | `src/app/globals.css`                       |

El video del modal acepta un `.mp4` en `public/` o un enlace de YouTube, Vimeo o Loom. Cuando grabes el video de la propuesta, guárdalo como `public/video/propuesta.mp4` y cambia `videoUrl` a `"/video/propuesta.mp4"`.

## Estructura

- `src/app/[lang]/(sitio)`: sitio público. Español en `/`, inglés en `/en` (ver `src/proxy.ts`).
- `src/app/acceso`: pantalla de clave del demo (mismo patrón que dB Studios BCN).
- `src/lib/<área>/data.ts`: una capa de datos por área. Hoy devuelven ejemplos; en Fase 1 leen Supabase sin tocar las pantallas.
- `src/lib/payments/provider.ts`: interfaz de pagos con implementación simulada.

## Comprobaciones

```powershell
pnpm format:check
pnpm lint
pnpm build
```

## Vercel

Variables de entorno: `DEMO_USER`, `DEMO_PASSWORD`, `NEXT_PUBLIC_WEB_URL`, `NEXT_PUBLIC_APP_URL` y `DEMO_COOKIE_DOMAIN`. El sitio manda `X-Robots-Tag: noindex` y `robots.txt` bloquea todo.
