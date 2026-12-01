import { NextResponse, type NextRequest } from "next/server";
import { allowed, bad, forbidden } from "@/lib/demo-api";
import { save, store } from "@/lib/demo-store";
import { workInput, toWork } from "@/lib/work-input";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  if (!(await allowed(request))) return forbidden();
  const { slug } = await params;
  const s = store();
  const i = s.works.findIndex((w) => w.slug === slug);
  if (i < 0) return bad("not_found", 404);
  const parsed = workInput.partial().safeParse(await request.json().catch(() => null));
  if (!parsed.success) return bad("invalid");
  s.works[i] = toWork({ ...fromWork(s.works[i]), ...parsed.data }, s.works, s.works[i]);
  save();
  return NextResponse.json({ ok: true, work: s.works[i] });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  if (!(await allowed(request))) return forbidden();
  const { slug } = await params;
  const s = store();
  s.works = s.works.filter((w) => w.slug !== slug);
  save();
  return NextResponse.json({ ok: true });
}

function fromWork(w: ReturnType<typeof store>["works"][number]) {
  return {
    title: w.title,
    category: w.category,
    year: w.year,
    role: w.role.es,
    description: w.description.es,
    clientName: w.clientName ?? "",
    soundcloudUrl: w.embed.provider === "soundcloud" ? w.embed.url : "",
    cover: w.cover,
    featured: w.featured,
    published: w.published !== false,
  };
}
