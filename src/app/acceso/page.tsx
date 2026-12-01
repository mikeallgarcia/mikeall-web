import Image from "next/image";
import { Lock } from "lucide-react";
import { getDict } from "@/lib/i18n";
import { safeNext } from "@/lib/demo-gate";

const input =
  "min-h-12 w-full rounded-xl border border-line-strong bg-surface-2 px-4 text-[15px] text-ink outline-none placeholder:text-faint focus:border-accent";

/** Pantalla de acceso del demo privado. Mismo patrón que la vista previa de dB Studios BCN. */
export default async function AccessPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const t = getDict("es");
  return (
    <div className="flex min-h-dvh flex-wrap bg-canvas">
      <aside className="relative hidden min-h-dvh flex-[1_1_520px] overflow-hidden lg:block">
        <Image
          src="/images/mikeall-hero.jpg"
          alt="Mikeall García"
          fill
          priority
          sizes="50vw"
          className="object-cover object-[68%_25%]"
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute right-0 bottom-0 left-0 flex flex-col gap-3 p-12 text-white">
          <span className="text-[12px] tracking-[0.18em] uppercase opacity-80">República Dominicana</span>
          <p className="font-display text-[clamp(2rem,3.1vw,3rem)] leading-[0.95] font-black whitespace-nowrap uppercase [font-stretch:75%]">
            Música hecha para ti.
          </p>
        </div>
      </aside>

      <main className="flex min-h-dvh flex-[1_1_420px] flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto flex w-full max-w-sm flex-col gap-8">
          <span className="font-display text-[26px] leading-none font-black tracking-[-0.02em] uppercase [font-stretch:75%]">
            Mikeall<span className="text-accent-ink">.</span>García
          </span>
          <div className="flex flex-col gap-2">
            <span className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.16em] text-accent-ink uppercase">
              <Lock size={13} aria-hidden />
              {t.access.eyebrow}
            </span>
            <h1 className="font-display text-[34px] leading-none font-extrabold">{t.welcome.eyebrow}</h1>
            <p className="text-[14px] leading-relaxed text-muted">{t.access.subtitle}</p>
          </div>

          <form action="/acceso/entrar" method="post" className="flex flex-col gap-4">
            <input type="hidden" name="next" value={safeNext(next)} />
            <label className="flex flex-col gap-1.5 text-[13px] font-medium text-soft">
              {t.access.user}
              <input
                name="user"
                required
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                className={input}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] font-medium text-soft">
              {t.access.password}
              <input name="password" type="password" required autoComplete="current-password" className={input} />
            </label>
            {error && (
              <p role="alert" className="rounded-xl bg-bad-bg px-4 py-3 text-[14px] text-bad">
                {t.access.error}
              </p>
            )}
            <button
              type="submit"
              className="min-h-12 cursor-pointer rounded-full bg-accent text-[15px] font-semibold text-on-accent transition hover:brightness-110"
            >
              {t.access.submit}
            </button>
          </form>
          <p className="text-[12px] text-faint">{t.access.footer}</p>
        </div>
      </main>
    </div>
  );
}
