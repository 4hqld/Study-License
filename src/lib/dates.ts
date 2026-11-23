import type { Schedule } from "@/db/schema";

/** 한국 시간 기준 오늘 날짜 (YYYY-MM-DD) */
export function todayKST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function toUTC(d: string): number {
  const [y, m, day] = d.split("-").map(Number);
  return Date.UTC(y, m - 1, day);
}

/** a - b (일) */
export function diffDays(a: string, b: string): number {
  return Math.round((toUTC(a) - toUTC(b)) / 86_400_000);
}

export function dday(target: string, today = todayKST()): string {
  const n = diffDays(target, today);
  if (n === 0) return "D-DAY";
  return n > 0 ? `D-${n}` : `D+${-n}`;
}

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

export function fmtDate(d: string | null | undefined, withWeekday = true): string {
  if (!d) return "-";
  const [, m, day] = d.split("-").map(Number);
  const wd = new Date(toUTC(d)).getUTCDay();
  return withWeekday ? `${m}.${day}(${WEEK[wd]})` : `${m}.${day}`;
}

export function fmtRange(start: string | null, end: string | null): string {
  if (!start && !end) return "미정";
  if (!end || start === end) return fmtDate(start ?? end);
  if (!start) return `~ ${fmtDate(end)}`;
  return `${fmtDate(start)} ~ ${fmtDate(end)}`;
}

export type ScheduleStatus = "접수예정" | "접수중" | "시험예정" | "시험기간" | "발표대기" | "종료" | "미정";

export function scheduleStatus(s: Schedule, today = todayKST()): ScheduleStatus {
  const regEnd = s.regEnd ?? s.regStart;
  const examEnd = s.examEnd ?? s.examStart;
  if (s.regStart && today < s.regStart) return "접수예정";
  if (s.regStart && regEnd && today <= regEnd) return "접수중";
  if (s.examStart && today < s.examStart) return "시험예정";
  if (s.examStart && examEnd && today <= examEnd) return "시험기간";
  if (s.resultDate && today < s.resultDate) return "발표대기";
  if (!s.regStart && !s.examStart && !s.resultDate) return "미정";
  return "종료";
}

export const statusStyle: Record<ScheduleStatus, string> = {
  접수예정: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
  접수중: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  시험예정: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  시험기간: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  발표대기: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  종료: "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
  미정: "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
};

/** 다가오는 가장 가까운 주요 일정 (D-day 표시용) */
export function nextMilestone(
  s: Schedule,
  today = todayKST(),
): { label: string; date: string } | null {
  const points: { label: string; date: string | null }[] = [
    { label: "접수 시작", date: s.regStart },
    { label: "접수 마감", date: s.regEnd },
    { label: "시험", date: s.examStart },
    { label: "발표", date: s.resultDate },
  ];
  for (const p of points) {
    if (p.date && p.date >= today) return { label: p.label, date: p.date };
  }
  return null;
}

/** 합격자 조회 버튼을 보여 주는 기간 (발표 첫날 포함 일수) */
export const RESULT_ACTION_DAYS = 7;

/**
 * 일정 카드에 띄울 공식 사이트 바로가기 버튼
 * - 접수: 원서접수 기간 중 (마감일 당일 포함)
 * - 합격자 조회: 발표 첫날부터 RESULT_ACTION_DAYS 일 동안
 */
export function scheduleAction(s: Schedule, today = todayKST()): "접수" | "합격자 조회" | null {
  if (scheduleStatus(s, today) === "접수중") return "접수";
  if (s.resultDate) {
    const sinceResult = diffDays(today, s.resultDate);
    if (sinceResult >= 0 && sinceResult < RESULT_ACTION_DAYS) return "합격자 조회";
  }
  return null;
}

export type CalendarEvent = {
  date: string;
  kind: "접수" | "시험" | "발표";
  scheduleId: number;
  certSlug: string;
  title: string;
};

function eachDay(start: string, end: string): string[] {
  const out: string[] = [];
  const s = toUTC(start);
  const e = toUTC(end);
  // 너무 긴 기간(시험 기간이 수 주인 경우)은 시작·종료일만 표시
  if ((e - s) / 86_400_000 > 10) {
    return [start, end];
  }
  for (let t = s; t <= e; t += 86_400_000) {
    out.push(new Date(t).toISOString().slice(0, 10));
  }
  return out;
}

export function scheduleEvents(
  s: Schedule,
  cert: { slug: string; shortName: string | null; name: string },
): CalendarEvent[] {
  const name = cert.shortName ?? cert.name;
  const title = `${name} ${s.round} ${s.stage === "단일" ? "" : s.stage}`.trim();
  const base = { scheduleId: s.id, certSlug: cert.slug, title };
  const ev: CalendarEvent[] = [];
  if (s.regStart) {
    for (const d of eachDay(s.regStart, s.regEnd ?? s.regStart)) ev.push({ ...base, date: d, kind: "접수" });
  }
  if (s.examStart) {
    for (const d of eachDay(s.examStart, s.examEnd ?? s.examStart)) ev.push({ ...base, date: d, kind: "시험" });
  }
  if (s.resultDate) ev.push({ ...base, date: s.resultDate, kind: "발표" });
  return ev;
}
