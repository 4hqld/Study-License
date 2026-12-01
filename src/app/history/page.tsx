import type { Metadata } from "next";
import Link from "next/link";
import { EXAM_TYPE_LABEL, type ExamType } from "@/db/schema";
import { getProgressByCert, getScoreTrend, getStats, getWrongNotes, listAttempts } from "@/lib/queries";
import { requireUser } from "@/lib/auth";
import { PageTitle } from "@/components/ui";
import { ScoreTrend } from "@/components/score-trend";
import { DeleteAccount } from "./delete-account";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "대시보드" };

function fmtDuration(sec: number) {
  const m = Math.floor(sec / 60);
  return m ? `${m}분 ${sec % 60}초` : `${sec}초`;
}

export default async function DashboardPage(props: PageProps<"/history">) {
  const user = await requireUser("/history");
  const sp = await props.searchParams;
  const filter: ExamType | undefined = sp.type === "written" || sp.type === "practical" ? sp.type : undefined;
  const showAll = sp.certs === "all";

  const [attempts, stats, wrong, progress, trend] = await Promise.all([
    listAttempts(user.id, filter),
    getStats(user.id),
    getWrongNotes(user.id),
    getProgressByCert(user.id),
    getScoreTrend(user.id),
  ]);

  const totalCount = stats.reduce((a, s) => a + s.count, 0);
  const totalSolved = stats.reduce((a, s) => a + s.solved, 0);
  const avg = totalCount ? Math.round(stats.reduce((a, s) => a + s.avg * s.count, 0) / totalCount) : 0;
  const wrongByType = (t: ExamType) => wrong.filter((w) => w.type === t).length;

  const started = progress.filter((p) => (p.written?.solved ?? 0) + (p.practical?.solved ?? 0) > 0);
  const visible = showAll || started.length === 0 ? progress : started;

  return (
    <>
      <PageTitle title={`${user.name} 님의 대시보드`} desc="자격증별 필기·실기 진도율, 점수 추이, 응시 기록을 확인하세요.">
        <Link href="/exams" className="btn-primary">
          모의고사 풀기
        </Link>
      </PageTitle>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-sm font-semibold">응시 횟수</p>
          <p className="mt-1 text-2xl font-bold">{totalCount}회</p>
          <p className="text-xs text-muted">
            {stats.map((s) => `${EXAM_TYPE_LABEL[s.type]} ${s.count}회`).join(" · ") || "기록 없음"}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm font-semibold">푼 문항 (누적)</p>
          <p className="mt-1 text-2xl font-bold">{totalSolved}문항</p>
          <p className="text-xs text-muted">재응시 포함</p>
        </div>
        <div className="card p-4">
          <p className="text-sm font-semibold">평균 점수</p>
          <p className="mt-1 text-2xl font-bold">{avg}점</p>
          <p className="text-xs text-muted">
            {stats.map((s) => `${EXAM_TYPE_LABEL[s.type]} 최고 ${s.best}점`).join(" · ") || "-"}
          </p>
        </div>
        <Link href="/history/wrong" className="card p-4 transition hover:border-primary">
          <p className="text-sm font-semibold">오답노트</p>
          <p className="mt-1 text-2xl font-bold text-rose-700 dark:text-rose-400">{wrong.length}문항</p>
          <p className="text-xs text-muted">
            필기 {wrongByType("written")} · 실기 {wrongByType("practical")} · 복습하기 →
          </p>
        </Link>
      </div>

      <section className="card mb-6 p-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-bold">자격증별 진도율</h2>
          {started.length > 0 && started.length < progress.length && (
            <Link href={showAll ? "/history" : "/history?certs=all"} className="text-xs text-primary hover:underline">
              {showAll ? "푼 자격증만 보기" : `전체 자격증 보기 (${progress.length})`}
            </Link>
          )}
        </div>
        {started.length === 0 && <p className="mb-4 text-sm text-muted">아직 푼 문항이 없습니다. 자격증을 골라 시작해 보세요.</p>}
        <ul className="divide-y divide-border">
          {visible.map((p) => (
            <li key={p.slug} className="grid gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[200px_1fr_1fr] sm:items-center">
              <Link href={`/certs/${p.slug}`} className="font-semibold hover:text-primary">
                {p.name}
              </Link>
              {(["written", "practical"] as const).map((t) => {
                const tp = p[t];
                if (!tp) return <span key={t} className="hidden text-xs text-muted sm:block">{EXAM_TYPE_LABEL[t]} 문항 없음</span>;
                const pct = Math.round((tp.solved / tp.total) * 100);
                const acc = tp.solved ? Math.round((tp.correct / tp.solved) * 100) : 0;
                return (
                  <Link key={t} href={`/exams/${p.slug}?type=${t}`} className="group block">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-medium group-hover:text-primary">{EXAM_TYPE_LABEL[t]}</span>
                      <span className="text-muted">
                        {tp.solved}/{tp.total}문항 · <span className="font-semibold text-foreground">{pct}%</span>
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-primary-soft">
                      <div
                        className={`h-full rounded-full ${t === "written" ? "bg-series-written" : "bg-series-practical"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {tp.solved > 0 && <p className="mt-1 text-[0.6875rem] text-muted">최근 응답 기준 정답률 {acc}%</p>}
                  </Link>
                );
              })}
            </li>
          ))}
        </ul>
      </section>

      <section className="card mb-6 p-5">
        <h2 className="mb-4 font-bold">회차별 득점 추이</h2>
        <ScoreTrend points={trend} />
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">응시 기록</h2>
          <div className="flex rounded-xl border border-border bg-card p-1 text-sm">
            {([undefined, "written", "practical"] as const).map((t) => (
              <Link
                key={t ?? "all"}
                href={t ? `/history?type=${t}` : "/history"}
                className={`rounded-lg px-3 py-1 ${filter === t ? "bg-primary-soft font-semibold text-primary" : "text-muted"}`}
              >
                {t ? EXAM_TYPE_LABEL[t] : "전체"}
              </Link>
            ))}
          </div>
        </div>
        {attempts.length === 0 ? (
          <p className="card p-6 text-center text-sm text-muted">응시 기록이 없습니다.</p>
        ) : (
          <ul className="card divide-y divide-border">
            {attempts.map(({ attempt: a, cert }) => (
              <li key={a.id}>
                <Link href={`/history/${a.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-primary-soft/50">
                  <div
                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-lg font-bold ${
                      a.score >= 60
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                    }`}
                  >
                    {a.score}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate font-semibold">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[0.6875rem] font-semibold text-zinc-950 ${
                          a.type === "written" ? "bg-series-written" : "bg-series-practical"
                        }`}
                      >
                        {EXAM_TYPE_LABEL[a.type]}
                      </span>
                      {cert.name}
                    </p>
                    <p className="text-xs text-muted">
                      {a.correct}/{a.total} 정답 · {fmtDuration(a.durationSec)} ·{" "}
                      {new Date(a.createdAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  <span className="text-muted">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <DeleteAccount username={user.username} />
    </>
  );
}
