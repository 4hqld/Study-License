import type { Metadata } from "next";
import Link from "next/link";
import { getStats, getWrongNotes, listAttempts } from "@/lib/queries";
import { getClientId } from "@/lib/session";
import { PageTitle } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "내 기록" };

function fmtDuration(sec: number) {
  const m = Math.floor(sec / 60);
  return m ? `${m}분 ${sec % 60}초` : `${sec}초`;
}

export default async function HistoryPage() {
  const clientId = await getClientId();
  if (!clientId) {
    return (
      <>
        <PageTitle title="내 기록" />
        <div className="card p-10 text-center">
          <p className="text-muted">아직 응시한 모의고사가 없습니다.</p>
          <Link href="/exams" className="btn-primary mt-4">
            모의고사 풀러 가기
          </Link>
        </div>
      </>
    );
  }
  const [attempts, stats, wrong] = await Promise.all([listAttempts(clientId), getStats(clientId), getWrongNotes(clientId)]);

  const statItems = [
    { label: "응시 횟수", value: `${stats.count}회` },
    { label: "푼 문제", value: `${stats.solved}문항` },
    { label: "평균 점수", value: `${stats.avg}점` },
    { label: "최고 점수", value: `${stats.best}점` },
  ];

  return (
    <>
      <PageTitle title="내 기록" desc="이 브라우저에서 응시한 모의고사 기록입니다. (로그인 없이 브라우저 쿠키로 구분)">
        <Link href="/history/wrong" className="btn-primary">
          오답노트 ({wrong.length})
        </Link>
      </PageTitle>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statItems.map((s) => (
          <div key={s.label} className="card p-4">
            <p className="text-xs text-muted">{s.label}</p>
            <p className="mt-1 text-2xl font-bold">{s.value}</p>
          </div>
        ))}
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
                  <p className="truncate font-semibold">{cert.name}</p>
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
    </>
  );
}
