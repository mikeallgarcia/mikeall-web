# Mikeall García · reglas del proyecto

- Cliente externo de Millstone sobre Millstone Core. Prompt completo del proyecto en el Project "MikeAll Garcia".
- Este repo es la web pública (mikeallgarcia.com, puerto 8000). El área del cliente y el panel son el repo app.mikeallgarcia.com (puerto 8001).
- Fase actual: demo (Fase 0). Datos de ejemplo en `src/lib/demo/seed.ts`, siempre marcados como ejemplo en pantalla.
- Textos en español dominicano con tuteo (nunca voseo). Nunca doble guion como puntuación.
- Precios, depósitos, horarios y textos viven en `src/config` o en los diccionarios, nunca escritos a mano en la UI.
- Los módulos genéricos (Requests & Quotes, Client Files, Portfolio) no mencionan música en su lógica.
- Entregar archivos completos. Correr `pnpm format:check`, `pnpm lint` y `pnpm build` antes de dar algo por terminado.
- No hacer commits ni push sin que el usuario lo pida.
