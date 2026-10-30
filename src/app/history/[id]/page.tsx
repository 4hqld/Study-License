import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EXAM_TYPE_LABEL } from "@/db/schema";
import { getAttempt, getQuestionsByIds } from "@/lib/queries";
import { requireUser } from "@/lib/auth";
import { writtenPassJudgement } from "@/lib/grading";
import { QuestionReview } from "@/components/question-review";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "채점 결과" };

export default async function AttemptPage(props: PageProps<"/history/[id]">) {
  const { id } = await props.params;
  const user = await requireUser(`/history/${id}`);
  const attemptId = Number(id);
  if (!Number.isInteger(attemptId)) notFound();
  const row = await getAttempt(attemptId, user.id);
  if (!row) notFound();
  const { attempt, cert } = row;
  const isWritten = attempt.type === "written";

  const qs = await getQuestionsByIds(attempt.answers.map((a) => a.questionId));
  const qMap = new Map(qs.map((q) => [q.id, q]));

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
  const judgement = isWritten
    ? writtenPassJudgement([...bySubject.values()], attempt.score)
    : { pass: attempt.score >= 60, failedSubjects: 0 };

  // 실제 합격 기준은 자격증마다 다르므로 '합격' 대신 참고 기준 충족 여부만 표시
  let verdict: string;
  if (judgement.pass) verdict = isWritten ? "60점 이상 · 40% 미만 과목 없음" : "60점 이상";
  else if (judgement.failedSubjects > 0) verdict = `정답률 40% 미만 과목 ${judgement.failedSubjects}개`;
  else verdict = "60점 미만";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/history" className="text-sm text-muted hover:text-foreground">
        ← 대시보드
      </Link>

      <section className="card p-6 text-center">
        <p className="text-sm text-muted">
          {cert.name} · {EXAM_TYPE_LABEL[attempt.type]} 모의고사
        </p>
        <p className={`mt-2 text-5xl font-bold ${judgement.pass ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>{attempt.score}점</p>
        <p className="mt-2 text-sm text-muted">
          {attempt.total}문항 중 {attempt.correct}문항 정답 · {verdict}
        </p>
        <p className="mt-1 text-xs text-muted">
          {isWritten ? "참고 기준: 과목별 40% 이상, 전체 60점 이상" : "참고 기준: 60점 이상 · 서술형 답안은 아래에서 직접 채점할 수 있습니다"}
        </p>
        <p className="mt-1 text-xs text-muted">
          연습 문항 기준의 참고 결과이며 실제 시험 합격 여부와 관계없습니다.
          {cert.passCriteria && ` 이 자격증의 실제 합격 기준: ${cert.passCriteria}`}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href={`/exams/${cert.slug}?type=${attempt.type}`} className="btn-primary">
            다시 풀기
          </Link>
          {attempt.correct < attempt.total && (
            <Link href={`/exams/${cert.slug}?type=${attempt.type}&mode=wrong`} className="btn-ghost">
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
                    {s.correct}/{s.total} ({pct}%){isWritten && pct < 40 && <span className="ml-1 font-semibold text-rose-700 dark:text-rose-400">40% 미만</span>}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-primary-soft">
                  <div
                    className={`h-full ${pct >= 60 ? "bg-emerald-500" : pct >= 40 ? "bg-amber-500" : "bg-rose-500"}`}
                    style={{ width: `${pct}%` }}
                  />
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
          return (
            <QuestionReview
              key={a.questionId}
              no={i + 1}
              q={q}
              selected={a.selected}
              text={a.text}
              correct={a.correct}
              selfMarked={a.selfMarked}
              markable={isWritten ? undefined : { attemptId: attempt.id }}
            />
          );
        })}
      </section>
    </div>
  );
}
