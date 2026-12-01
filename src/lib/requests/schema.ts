import { z } from "zod";
import type { ServiceFormField } from "@/lib/types";

/**
 * Esquema zod construido a partir de los campos configurados del servicio.
 * El mismo esquema valida en el navegador (demo) y en el servidor (Fase 1).
 */
export function answersSchema(fields: ServiceFormField[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const f of fields) {
    let s: z.ZodType;
    if (f.type === "number") {
      const min = f.min ?? 0;
      const max = f.max ?? 1_000_000;
      const num = z.coerce.number().int().min(min).max(max);
      s = f.required ? num : z.union([z.literal(""), num]).optional();
    } else if (f.type === "select" && f.options?.length) {
      const values = f.options.map((o) => o.value) as [string, ...string[]];
      s = f.required ? z.enum(values) : z.union([z.literal(""), z.enum(values)]).optional();
    } else if (f.type === "date") {
      const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
      s = f.required ? date : z.union([z.literal(""), date]).optional();
    } else if (f.type === "email") {
      s = f.required ? z.email() : z.union([z.literal(""), z.email()]).optional();
    } else {
      const text = z
        .string()
        .trim()
        .max(f.type === "textarea" ? 4000 : 300);
      s = f.required ? text.min(1) : text.optional();
    }
    shape[f.key] = s;
  }
  return z.object(shape);
}

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email(),
  phone: z.string().trim().max(40).optional(),
});

/** Protección de formularios públicos: honeypot y tiempo mínimo de llenado. */
export const MIN_FILL_MS = 3000;
