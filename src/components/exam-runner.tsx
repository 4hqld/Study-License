"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { startExam, submitExam, type ExamQuestion } from "@/app/actions/exam";

type Props = {
  slug: string;
  subjects: { subject: string; count: number }[];
  total: number;
  wrongIds: number[];
  initialMode: "random" | "wrong";
};

const COUNTS = [5, 10, 20, 40];

function fmtTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ExamRunner({ slug, subjects, total, wrongIds, initialMode }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // 설정
  const [mode, setMode] = useState<"random" | "wrong">(initialMode);
  const [count, setCount] = useState(Math.min(10, total));
  const [subject, setSubject] = useState<string>("");
  const [timed, setTimed] = useState(true);

  // 진행
  const [questions, setQuestions] = useState<ExamQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [idx, setIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [limit, setLimit] = useState(0);
  const startedAt = useRef(0);
  const submitted = useRef(false);

  const available = subject ? subjects.find((s) => s.subject === subject)?.count ?? 0 : total;

  useEffect(() => {
    if (!questions) return;
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt.current) / 1000)), 1000);
    return () => clearInterval(t);
  }, [questions]);

  // 시험 중 페이지 이탈 경고
  useEffect(() => {
    if (!questions) return;
    const h = (e: BeforeUnloadEvent) => {
      if (!submitted.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [questions]);

  function begin() {
    setError(null);
    startTransition(async () => {
      const res = await startExam(
        mode === "wrong"
          ? { slug, count: wrongIds.length, questionIds: wrongIds }
          : { slug, count, subject: subject || null },
      );
      if ("error" in res) {
        setError(res.error);
        return;
      }
      setQuestions(res.questions);
      setAnswers({});
      setIdx(0);
      setElapsed(0);
      // 문항당 1분 30초
      setLimit(timed ? res.questions.length * 90 : 0);
      startedAt.current = Date.now();
      submitted.current = false;
    });
  }

  function submit(force = false) {
    if (!questions || submitted.current) return;
    const unanswered = questions.length - Object.keys(answers).length;
    if (!force && unanswered > 0 && !confirm(`아직 풀지 않은 문제가 ${unanswered}개 있습니다. 제출할까요?`)) return;
    submitted.current = true;
    startTransition(async () => {
      const res = await submitExam({
        slug,
        durationSec: Math.floor((Date.now() - startedAt.current) / 1000),
        answers: questions.map((q) => ({ questionId: q.id, selected: answers[q.id] ?? null })),
      });
      if ("error" in res) {
        submitted.current = false;
        setError(res.error);
        return;
      }
      router.push(`/history/${res.attemptId}`);
    });
  }

  // 제한 시간 종료 시 자동 제출
  const remaining = limit ? limit - elapsed : null;
  useEffect(() => {
    if (remaining !== null && remaining <= 0 && questions && !submitted.current) submit(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  // 키보드: 1~5 선택, ←/→ 이동
  useEffect(() => {
    if (!questions) return;
    const h = (e: KeyboardEvent) => {
      const q = questions[idx];
      if (/^[1-5]$/.test(e.key)) {
        const n = Number(e.key) - 1;
        if (n < q.choices.length) setAnswers((a) => ({ ...a, [q.id]: n }));
      } else if (e.key === "ArrowRight") setIdx((i) => Math.min(questions.length - 1, i + 1));
      else if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [questions, idx]);

  if (!questions) {
    return (
      <div className="card space-y-6 p-6">
        {wrongIds.length > 0 && (
          <div className="flex rounded-xl border border-border p-1 text-sm">
            {(["random", "wrong"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 rounded-lg px-3 py-2 font-medium ${mode === m ? "bg-primary-soft text-primary" : "text-muted"}`}
              >
                {m === "random" ? "랜덤 모의고사" : `오답 다시 풀기 (${wrongIds.length})`}
              </button>
            ))}
          </div>
        )}

        {mode === "random" ? (
          <>
            <div>
              <p className="label">과목</p>
              <div className="flex flex-wrap gap-2">
                <Chip active={!subject} onClick={() => setSubject("")}>
                  전체 ({total})
                </Chip>
                {subjects.map((s) => (
                  <Chip key={s.subject} active={subject === s.subject} onClick={() => setSubject(s.subject)}>
                    {s.subject} ({s.count})
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <p className="label">문항 수</p>
              <div className="flex flex-wrap gap-2">
                {COUNTS.filter((c) => c < available).map((c) => (
                  <Chip key={c} active={count === c} onClick={() => setCount(c)}>
                    {c}문항
                  </Chip>
                ))}
                <Chip active={count >= available} onClick={() => setCount(available)}>
                  전체 {available}문항
                </Chip>
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-muted">최근에 틀린 문제 {wrongIds.length}개를 다시 풉니다. 맞히면 오답노트에서 사라집니다.</p>
        )}

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
          제한 시간 사용 (문항당 1분 30초, 시간 종료 시 자동 제출)
        </label>

        {error && <p className="text-sm text-rose-500">{error}</p>}
        <button onClick={begin} disabled={pending} className="btn-primary w-full py-3">
          {pending ? "문제 불러오는 중…" : "시험 시작"}
        </button>
      </div>
    );
  }

  const q = questions[idx];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-4">
      <div className="card sticky top-[61px] z-10 flex items-center gap-4 p-3 text-sm">
        <span className="font-semibold">
          {idx + 1} / {questions.length}
        </span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-primary-soft">
          <div className="h-full bg-primary transition-all" style={{ width: `${(answeredCount / questions.length) * 100}%` }} />
        </div>
        <span
          className={`font-mono tabular-nums ${remaining !== null && remaining <= 60 ? "font-bold text-rose-500" : "text-muted"}`}
        >
          {remaining !== null ? `남은 시간 ${fmtTime(Math.max(0, remaining))}` : fmtTime(elapsed)}
        </span>
      </div>

      <div className="card p-6">
        <p className="text-xs font-semibold text-primary">{q.subject}</p>
        <h2 className="mt-2 text-lg font-semibold leading-relaxed">
          {idx + 1}. {q.question}
        </h2>
        <ol className="mt-5 space-y-2">
          {q.choices.map((c, i) => {
            const selected = answers[q.id] === i;
            return (
              <li key={i}>
                <button
                  onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                  className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                    selected ? "border-primary bg-primary-soft font-semibold" : "border-border hover:border-primary"
                  }`}
                >
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs ${
                      selected ? "border-primary bg-primary text-white dark:text-zinc-950" : "border-border"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{c}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0} className="btn-ghost">
          ← 이전
        </button>
        {idx < questions.length - 1 ? (
          <button onClick={() => setIdx((i) => i + 1)} className="btn-primary">
            다음 →
          </button>
        ) : (
          <button onClick={() => submit()} disabled={pending} className="btn-primary">
            {pending ? "채점 중…" : "제출하고 채점하기"}
          </button>
        )}
      </div>

      <div className="card p-4">
        <p className="label">문항 이동 (키보드 1~5 선택, ←/→ 이동)</p>
        <div className="flex flex-wrap gap-1.5">
          {questions.map((qq, i) => (
            <button
              key={qq.id}
              onClick={() => setIdx(i)}
              className={`h-9 w-9 rounded-lg border text-xs font-semibold ${
                i === idx
                  ? "border-primary text-primary"
                  : answers[qq.id] !== undefined
                    ? "border-transparent bg-primary text-white dark:text-zinc-950"
                    : "border-border text-muted"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <button onClick={() => submit()} disabled={pending} className="btn-ghost mt-4 w-full">
          {pending ? "채점 중…" : `제출하기 (${answeredCount}/${questions.length} 답변)`}
        </button>
        {error && <p className="mt-2 text-sm text-rose-500">{error}</p>}
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-sm transition ${
        active ? "border-primary bg-primary-soft font-semibold text-primary" : "border-border text-muted hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
