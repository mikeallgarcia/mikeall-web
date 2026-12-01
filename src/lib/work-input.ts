import { z } from "zod";
import type { Work, WorkCategory } from "@/lib/types";

/** Lo que se puede cambiar de un trabajo desde el panel. */
export const workInput = z.object({
  title: z.string().trim().min(2).max(140),
  category: z.enum(["custom_song", "jingle", "live", "production", "mix_master"]),
  year: z.coerce.number().int().min(1990).max(2100),
  role: z.string().trim().max(120).default(""),
  description: z.string().trim().max(600).default(""),
  clientName: z.string().trim().max(120).default(""),
  soundcloudUrl: z
    .string()
    .trim()
    .max(400)
    .refine((v) => v === "" || /^https:\/\/(on\.)?soundcloud\.com\//.test(v), "soundcloud")
    .default(""),
  cover: z
    .string()
    .trim()
    .max(400)
    .refine((v) => v === "" || v.startsWith("/images/") || v.startsWith("https://"), "cover")
    .default(""),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});
export type WorkInput = z.infer<typeof workInput>;

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "trabajo";

/** Crea o actualiza un trabajo con los datos del formulario. */
export function toWork(input: WorkInput, all: Work[], prev?: Work): Work {
  let slug = prev?.slug ?? slugify(input.title);
  if (!prev) {
    let n = 2;
    const base = slug;
    while (all.some((w) => w.slug === slug)) slug = `${base}-${n++}`;
  }
  return {
    slug,
    title: input.title,
    category: input.category as WorkCategory,
    clientName: input.clientName || null,
    year: input.year,
    role: { es: input.role, en: input.role },
    description: { es: input.description, en: input.description },
    cover: input.cover || prev?.cover || "/images/evento-2782.jpg",
    embed: input.soundcloudUrl
      ? { provider: "soundcloud", url: input.soundcloudUrl }
      : prev && prev.embed.provider === "self_hosted_video"
        ? prev.embed
        : { provider: "none" },
    credits: prev?.credits ?? [{ name: "Mikeall García", role: input.role || "Música" }],
    featured: input.featured,
    real: prev?.real ?? true,
    published: input.published,
  };
}
