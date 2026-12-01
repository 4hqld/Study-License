import Link from "next/link";
import type { Certification, Schedule } from "@/db/schema";
import {
  dday,
  fmtDate,
  fmtRange,
  nextMilestone,
  scheduleStatus,
  statusStyle,
  todayKST,
} from "@/lib/dates";

export function Badge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${className}`}>
      {children}
    </span>
  );
}

const FIELD_STYLE: Record<string, string> = {
  개발: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
  데이터: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  보안: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  네트워크: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
  시스템: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
  클라우드: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  사무: "bg-lime-100 text-lime-800 dark:bg-lime-950 dark:text-lime-300",
};

export function FieldBadge({ field }: { field: string }) {
  return (
    <Badge className={FIELD_STYLE[field] ?? "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"}>
      {field}
    </Badge>
  );
}

export function Difficulty({ level }: { level: number }) {
  return (
    <span className="text-xs text-muted" aria-label={`난이도 ${level}/5`}>
      난이도{" "}
      {/* 색이 아닌 모양(●/○)으로 구분해 대비가 낮은 화면에서도 읽히도록 */}
      <span className="tracking-tight text-amber-700 dark:text-amber-400" aria-hidden>
        {"●".repeat(level)}
        {"○".repeat(5 - level)}
      </span>
    </span>
  );
}

export function CertCard({ cert }: { cert: Certification & { questionCount?: number } }) {
  return (
    <Link href={`/certs/${cert.slug}`} className="card group flex flex-col gap-3 p-5 transition hover:border-primary">
      <div className="flex items-center gap-2">
        <FieldBadge field={cert.field} />
        <span className="text-xs text-muted">{cert.category}</span>
      </div>
      <div>
        <h3 className="text-lg font-bold group-hover:text-primary">{cert.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{cert.description}</p>
      </div>
      <div className="mt-auto flex items-center justify-between text-xs text-muted">
        <Difficulty level={cert.difficulty} />
        {cert.questionCount !== undefined && <span>모의고사 {cert.questionCount}문항</span>}
      </div>
    </Link>
  );
}

export function StatusBadge({ schedule }: { schedule: Schedule }) {
  const st = scheduleStatus(schedule);
  return <Badge className={statusStyle[st]}>{st}</Badge>;
}

export function ScheduleTable({
  rows,
  showCert = false,
}: {
  rows: { schedule: Schedule; cert?: { slug: string; name: string; shortName: string | null } }[];
  showCert?: boolean;
}) {
  const today = todayKST();
  if (!rows.length) {
    return <p className="card p-6 text-center text-sm text-muted">등록된 일정이 없습니다.</p>;
  }
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="border-b border-border text-left text-xs text-muted">
          <tr>
            {showCert && <th className="px-4 py-3 font-medium">자격증</th>}
            <th className="px-4 py-3 font-medium">회차</th>
            <th className="px-4 py-3 font-medium">상태</th>
            <th className="px-4 py-3 font-medium">원서접수</th>
            <th className="px-4 py-3 font-medium">시험일</th>
            <th className="px-4 py-3 font-medium">발표</th>
            <th className="px-4 py-3 font-medium">D-day</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ schedule: s, cert }) => {
            const ms = nextMilestone(s, today);
            return (
              <tr key={s.id} className="border-b border-border last:border-0">
                {showCert && cert && (
                  <td className="px-4 py-3 font-semibold">
                    <Link href={`/certs/${cert.slug}`} className="hover:text-primary">
                      {cert.shortName ?? cert.name}
                    </Link>
                  </td>
                )}
                <td className="whitespace-nowrap px-4 py-3">
                  {s.year} {s.round} {s.stage !== "단일" && <span className="text-muted">{s.stage}</span>}
                  {s.note && <p className="mt-0.5 text-[0.6875rem] text-muted">{s.note}</p>}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge schedule={s} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">{fmtRange(s.regStart, s.regEnd)}</td>
                <td className="whitespace-nowrap px-4 py-3">{fmtRange(s.examStart, s.examEnd)}</td>
                <td className="whitespace-nowrap px-4 py-3">{fmtDate(s.resultDate)}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  {ms ? (
                    <span>
                      <span className="font-bold text-primary">{dday(ms.date, today)}</span>{" "}
                      <span className="text-xs text-muted">{ms.label}</span>
                    </span>
                  ) : (
                    <span className="text-muted">-</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function PageTitle({ title, desc, children }: { title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {desc && <p className="mt-1 text-sm text-muted">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

export function FilterChips({
  base,
  current,
  options,
  param = "field",
  extra = {},
}: {
  base: string;
  current?: string;
  options: string[];
  param?: string;
  extra?: Record<string, string | undefined>;
}) {
  const href = (v?: string) => {
    const sp = new URLSearchParams();
    for (const [k, val] of Object.entries(extra)) if (val) sp.set(k, val);
    if (v) sp.set(param, v);
    const q = sp.toString();
    return q ? `${base}?${q}` : base;
  };
  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm transition ${
      active ? "border-primary bg-primary-soft font-semibold text-primary" : "border-border bg-card text-muted hover:text-foreground"
    }`;
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      <Link href={href()} className={chip(!current)}>
        전체
      </Link>
      {options.map((o) => (
        <Link key={o} href={href(o)} className={chip(current === o)}>
          {o}
        </Link>
      ))}
    </div>
  );
}
