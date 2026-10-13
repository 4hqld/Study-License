import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAttempt, getQuestionsByIds } from "@/lib/queries";
import { getClientId } from "@/lib/session";
import { QuestionReview } from "@/components/question-review";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "채점 결과" };

export default async function AttemptPage(props: PageProps<"/history/[id]">) {
  const { id } = await props.params;
  const clientId = await getClientId();
  const attemptId = Number(id);
  if (!clientId || !Number.isInteger(attemptId)) notFound();
  const row = await getAttempt(attemptId, clientId);
  if (!row) notFound();
  const { attempt, cert } = row;

  const qs = await getQuestionsByIds(attempt.answers.map((a) => a.questionId));
  const qMap = new Map(qs.map((q) => [q.id, q]));
  const pass = attempt.score >= 60;

  // 과목별 정답률
  const bySubject = new Map<string, { total: number; correct: number }>();
  for (const a of attempt.answers) {
    const q = qMap.get(a.questionId);
    if (!q) continue;
    const s = bySubject.get(q.subject) ?? { total: 0, correct: 0 };
    s.total++;
    if (a.correct) s.correct++;
    bySubject.set(q.subject, s);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/history" className="text-sm text-muted hover:text-foreground">
        ← 내 기록
      </Link>

      <section className="card p-6 text-center">
        <p className="text-sm text-muted">{cert.name} 모의고사</p>
        <p className={`mt-2 text-5xl font-bold ${pass ? "text-emerald-500" : "text-rose-500"}`}>{attempt.score}점</p>
        <p className="mt-2 text-sm text-muted">
          {attempt.total}문항 중 {attempt.correct}문항 정답 · {pass ? "합격권 (60점 이상)" : "조금 더 힘내세요! (60점 미만)"}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href={`/exams/${cert.slug}`} className="btn-primary">
            다시 풀기
          </Link>
          {attempt.correct < attempt.total && (
            <Link href={`/exams/${cert.slug}?mode=wrong`} className="btn-ghost">
              오답만 다시 풀기
            </Link>
          )}
        </div>
      </section>

      <section className="card p-6">
        <h2 className="mb-4 font-bold">과목별 정답률</h2>
        <ul className="space-y-3 text-sm">
          {[...bySubject.entries()].map(([subject, s]) => {
            const pct = Math.round((s.correct / s.total) * 100);
            return (
              <li key={subject}>
                <div className="mb-1 flex justify-between">
                  <span>{subject}</span>
                  <span className="text-muted">
                    {s.correct}/{s.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-primary-soft">
                  <div className={`h-full ${pct >= 60 ? "bg-emerald-500" : pct >= 40 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-bold">문항별 해설</h2>
        {attempt.answers.map((a, i) => {
          const q = qMap.get(a.questionId);
          if (!q) return null;
          return <QuestionReview key={a.questionId} no={i + 1} q={q} selected={a.selected} correct={a.correct} />;
        })}
      </section>
    </div>
  );
}
