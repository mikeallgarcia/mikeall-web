import { Ban } from "lucide-react";
import { schedule } from "@/config/schedule";
import { listSessions } from "@/lib/sessions/data";
import { pageI18n } from "@/lib/i18n/server";
import { intlLocale } from "@/lib/i18n/config";
import { time, nowMs } from "@/lib/format";
import { Button, ExampleTag, Panel, ScreenHeader, cx } from "@/components/ui";
import { SessionBadge } from "@/components/status";

export default async function AgendaPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const sessions = await listSessions();
  const localKey = (iso: string) => new Date(Date.parse(iso) - 4 * 3600_000).toISOString().slice(0, 10);
  const base = new Date(nowMs() - 4 * 3600_000);
  const start = Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate());
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start + i * 86400_000);
    return { key: d.toISOString().slice(0, 10), date: d, weekday: d.getUTCDay() };
  });
  const fmtDay = (d: Date, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(intlLocale(lang), { ...o, timeZone: "UTC" }).format(d);
  const fmtHour = (h: number) =>
    new Intl.DateTimeFormat(intlLocale(lang), { hour: "numeric", timeZone: "UTC" }).format(
      new Date(Date.UTC(2026, 0, 1, h)),
    );
  const end = (iso: string, h: number) => new Date(Date.parse(iso) + h * 3600_000).toISOString();

  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader title={t.panel.nav.agenda} lead={t.panel.agendaLead}>
        <ExampleTag>{t.common.exampleData}</ExampleTag>
        <Button variant="secondary" className="min-h-10">
          <Ban size={16} aria-hidden />
          {t.panel.block}
        </Button>
      </ScreenHeader>

      <Panel title={t.panel.week}>
        <ol className="grid gap-3 md:grid-cols-7">
          {days.map((d, i) => {
            const hours = schedule.days[d.weekday];
            const list = sessions.filter((s) => localKey(s.startsAt) === d.key && s.status !== "canceled");
            return (
              <li
                key={d.key}
                className={cx(
                  "flex min-h-40 flex-col gap-2 rounded-xl border p-3",
                  i === 0 ? "border-accent" : "border-line",
                )}
              >
                <div className="flex items-baseline justify-between gap-2 md:flex-col md:items-start md:gap-0">
                  <span className="text-[12px] text-muted uppercase">{fmtDay(d.date, { weekday: "short" })}</span>
                  <span className="font-display text-[24px] leading-none font-extrabold tabular-nums">
                    {d.date.getUTCDate()}
                  </span>
                  <span className="text-[11px] text-faint">
                    {hours ? `${fmtHour(hours.open)} – ${fmtHour(hours.close)}` : t.booking.closed}
                  </span>
                </div>
                {list.map((s) => (
                  <div
                    key={s.id}
                    className={cx(
                      "flex flex-col gap-1 rounded-lg px-2.5 py-2 text-[12px]",
                      s.status === "held" ? "border border-dashed border-warn/60 bg-warn-bg" : "bg-accent-tint",
                    )}
                  >
                    <span className="font-semibold tabular-nums">
                      {time(s.startsAt, lang)} – {time(end(s.startsAt, s.hours), lang)}
                    </span>
                    <span className="truncate">{s.clientName}</span>
                    <SessionBadge status={s.status} t={t} />
                  </div>
                ))}
              </li>
            );
          })}
        </ol>
      </Panel>

      <Panel title={t.panel.workingHours}>
        <ul className="grid gap-2 text-[14px] sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 0].map((wd) => {
            const h = schedule.days[wd];
            return (
              <li key={wd} className="flex justify-between rounded-lg bg-surface-2 px-3 py-2">
                <span className="capitalize">{fmtDay(new Date(Date.UTC(2026, 1, 1 + wd)), { weekday: "long" })}</span>
                <span className="text-muted tabular-nums">
                  {h ? `${fmtHour(h.open)} – ${fmtHour(h.close)}` : t.booking.closed}
                </span>
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}
