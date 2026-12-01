import type { Metadata } from "next";
import Link from "next/link";
import { listFields, listSchedulesWithCert } from "@/lib/queries";
import { scheduleEvents, scheduleStatus, todayKST, type CalendarEvent } from "@/lib/dates";
import { FilterChips, PageTitle, ScheduleTable } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "시험일정" };

const KIND_STYLE: Record<CalendarEvent["kind"], string> = {
  접수: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  시험: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  발표: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
};

function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

export default async function SchedulePage(props: PageProps<"/schedule">) {
  const sp = await props.searchParams;
  const field = typeof sp.field === "string" ? sp.field : undefined;
  const view = sp.view === "calendar" ? "calendar" : "list";
  const showPast = sp.past === "1";
  const today = todayKST();
  const month = typeof sp.month === "string" && /^\d{4}-\d{2}$/.test(sp.month) ? sp.month : today.slice(0, 7);

  const [rows, fields] = await Promise.all([listSchedulesWithCert(field), listFields()]);

  const tabHref = (v: string) => {
    const p = new URLSearchParams();
    if (field) p.set("field", field);
    if (v === "calendar") p.set("view", "calendar");
    const q = p.toString();
    return q ? `/schedule?${q}` : "/schedule";
  };

  return (
    <>
      <PageTitle title="시험 일정" desc="원서접수·시험·합격발표 일정을 한눈에 확인하세요. (한국 시간 기준)">
        <div className="flex rounded-xl border border-border bg-card p-1 text-sm">
          {(["list", "calendar"] as const).map((v) => (
            <Link
              key={v}
              href={tabHref(v)}
              className={`rounded-lg px-3 py-1.5 font-medium ${view === v ? "bg-primary-soft text-primary" : "text-muted"}`}
            >
              {v === "list" ? "목록" : "달력"}
            </Link>
          ))}
        </div>
      </PageTitle>
      <FilterChips
        base="/schedule"
        current={field}
        options={fields}
        extra={{ view: view === "calendar" ? "calendar" : undefined, month: view === "calendar" ? month : undefined }}
      />

      {view === "list" ? (
        <ListView rows={rows} showPast={showPast} field={field} today={today} />
      ) : (
        <CalendarView rows={rows} month={month} field={field} today={today} />
      )}
    </>
  );
}

type Rows = Awaited<ReturnType<typeof listSchedulesWithCert>>;

function ListView({ rows, showPast, field, today }: { rows: Rows; showPast: boolean; field?: string; today: string }) {
  const active = rows.filter((r) => scheduleStatus(r.schedule, today) !== "종료");
  const past = rows.filter((r) => scheduleStatus(r.schedule, today) === "종료");
  const togglePast = new URLSearchParams();
  if (field) togglePast.set("field", field);
  if (!showPast) togglePast.set("past", "1");
  return (
    <div className="space-y-6">
      <ScheduleTable rows={active} showCert />
      <div>
        <Link href={`/schedule?${togglePast.toString()}`} className="text-sm text-primary hover:underline">
          {showPast ? "지난 일정 숨기기" : `지난 일정 보기 (${past.length})`}
        </Link>
        {showPast && (
          <div className="mt-3">
            <ScheduleTable rows={past} showCert />
          </div>
        )}
      </div>
    </div>
  );
}

function CalendarView({ rows, month, field, today }: { rows: Rows; month: string; field?: string; today: string }) {
  const events = rows.flatMap((r) => scheduleEvents(r.schedule, r.cert));
  const byDate = new Map<string, CalendarEvent[]>();
  for (const e of events) {
    if (!e.date.startsWith(month)) continue;
    byDate.set(e.date, [...(byDate.get(e.date) ?? []), e]);
  }

  const [y, m] = month.split("-").map(Number);
  const firstWeekday = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`),
  ];
  while (cells.length % 7) cells.push(null);

  const nav = (ym: string) => {
    const p = new URLSearchParams({ view: "calendar", month: ym });
    if (field) p.set("field", field);
    return `/schedule?${p.toString()}`;
  };

  return (
    <div className="card p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <Link href={nav(shiftMonth(month, -1))} className="btn-ghost px-3 py-1.5" aria-label="이전 달">
          ←
        </Link>
        <div className="text-center">
          <h2 className="text-lg font-bold">
            {y}년 {m}월
          </h2>
          {month !== today.slice(0, 7) && (
            <Link href={nav(today.slice(0, 7))} className="text-xs text-primary hover:underline">
              오늘로
            </Link>
          )}
        </div>
        <Link href={nav(shiftMonth(month, 1))} className="btn-ghost px-3 py-1.5" aria-label="다음 달">
          →
        </Link>
      </div>
      <div className="mb-3 flex gap-3 text-xs">
        {(Object.keys(KIND_STYLE) as CalendarEvent["kind"][]).map((k) => (
          <span key={k} className={`rounded px-2 py-0.5 font-semibold ${KIND_STYLE[k]}`}>
            {k}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-border bg-border text-xs">
        {["일", "월", "화", "수", "목", "금", "토"].map((d, i) => (
          <div
            key={d}
            className={`bg-card py-2 text-center font-semibold ${i === 0 ? "text-rose-700 dark:text-rose-400" : i === 6 ? "text-sky-700 dark:text-sky-400" : "text-muted"}`}
          >
            {d}
          </div>
        ))}
        {cells.map((date, i) => {
          const evs = date ? byDate.get(date) ?? [] : [];
          const isToday = date === today;
          return (
            <div key={i} className={`min-h-24 bg-card p-1.5 ${date ? "" : "opacity-40"}`}>
              {date && (
                <>
                  <span
                    className={`inline-grid h-6 w-6 place-items-center rounded-full text-xs ${
                      isToday ? "bg-primary font-bold text-white dark:text-zinc-950" : ""
                    }`}
                  >
                    {Number(date.slice(8))}
                  </span>
                  <ul className="mt-1 space-y-1">
                    {evs.slice(0, 4).map((e, j) => (
                      <li key={j}>
                        <Link
                          href={`/certs/${e.certSlug}`}
                          title={`${e.title} ${e.kind}`}
                          className={`block truncate rounded px-1 py-0.5 text-[0.6875rem] font-medium ${KIND_STYLE[e.kind]}`}
                        >
                          {e.kind} {e.title}
                        </Link>
                      </li>
                    ))}
                    {evs.length > 4 && <li className="text-[0.6875rem] text-muted">+{evs.length - 4}건</li>}
                  </ul>
                </>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted">시험 기간이 10일을 넘는 경우 시작일과 종료일만 표시됩니다.</p>
    </div>
  );
}
