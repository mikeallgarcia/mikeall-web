import "server-only";
import { works } from "@/lib/demo/seed";
import type { WorkCategory } from "@/lib/types";

/** Capa de datos del portafolio. Demo: datos de ejemplo. Fase 1: tabla works en Supabase. */
export async function listWorks(category?: WorkCategory) {
  return category ? works.filter((w) => w.category === category) : works;
}

export async function featuredWorks() {
  return works.filter((w) => w.featured);
}

export async function getWork(slug: string) {
  return works.find((w) => w.slug === slug) ?? null;
}
