import type { Question } from "@/db/schema";
import { markPracticalAnswer } from "@/app/actions/exam";
import { QuestionText } from "@/components/question-text";

export function QuestionReview({
  no,
  q,
  selected,
  text,
  correct,
  selfMarked,
  extra,
  markable,
}: {
  no: number;
  q: Question;
  selected?: number | null;
  text?: string | null;
  correct: boolean;
  selfMarked?: boolean;
  extra?: React.ReactNode;
  /** 실기 자기 채점 버튼 표시 (응시 결과 화면에서만) */
  markable?: { attemptId: number };
}) {
  return (
    <details className="card group p-5" open={!correct}>
      <summary className="flex cursor-pointer list-none items-start gap-3">
        <span
          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white ${
            correct ? "bg-emerald-700" : "bg-rose-700"
          }`}
          aria-label={correct ? "정답" : "오답"}
        >
          {correct ? "O" : "X"}
        </span>
        <div className="flex-1">
          <p className="text-xs text-muted">
            {q.subject}
            {q.source && <span className="ml-2">· {q.source}</span>}
            {selfMarked && <span className="ml-2 text-primary">직접 채점</span>}
            {extra}
          </p>
          <QuestionText text={`${no}. ${q.question}`} className="font-semibold leading-relaxed" />
        </div>
        <span className="text-muted transition group-open:rotate-180">⌄</span>
      </summary>

      {q.code && (
        <pre className="mt-4 overflow-x-auto rounded-xl bg-zinc-900 p-4 text-[0.8125rem] leading-relaxed text-zinc-100">
          <code>{q.code}</code>
        </pre>
      )}

      {q.type === "written" ? (
        <>
          <ol className="mt-4 space-y-1.5 text-sm">
            {q.choices.map((c, i) => {
              const isAnswer = i === q.answer;
              const isMine = i === selected;
              return (
                <li
                  key={i}
                  className={`flex gap-2 rounded-lg px-3 py-2 ${
                    isAnswer
                      ? "bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : isMine
                        ? "bg-rose-50 text-rose-700 line-through dark:bg-rose-950/50 dark:text-rose-300"
                        : ""
                  }`}
                >
                  <span>{i + 1}.</span>
                  <span className="flex-1">{c}</span>
                  {isAnswer && <span className="text-xs">정답</span>}
                  {isMine && !isAnswer && <span className="text-xs no-underline">내 답</span>}
                </li>
              );
            })}
          </ol>
          {selected == null && <p className="mt-2 text-xs text-rose-700 dark:text-rose-400">답을 선택하지 않았습니다.</p>}
        </>
      ) : (
        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div
            className={`rounded-lg border p-3 ${
              correct ? "border-emerald-300 dark:border-emerald-900" : "border-rose-300 dark:border-rose-900"
            }`}
          >
            <p className="label">내 답안</p>
            <p className="whitespace-pre-wrap font-mono">{text || <span className="text-rose-700 dark:text-rose-400">(미작성)</span>}</p>
          </div>
          <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 dark:border-emerald-900 dark:bg-emerald-950/40">
            <p className="label">모범답안</p>
            <p className="whitespace-pre-wrap font-mono font-semibold text-emerald-800 dark:text-emerald-300">{q.answerText}</p>
          </div>
        </div>
      )}

      {q.explanation && (
        <div className="mt-4 rounded-lg bg-primary-soft p-3 text-sm">
          <span className="font-semibold text-primary">해설 </span>
          <span className="whitespace-pre-wrap">{q.explanation}</span>
        </div>
      )}

      {markable && q.type === "practical" && (
        <form action={markPracticalAnswer} className="mt-3 flex items-center justify-end gap-2 text-xs">
          <input type="hidden" name="attemptId" value={markable.attemptId} />
          <input type="hidden" name="questionId" value={q.id} />
          <input type="hidden" name="correct" value={correct ? "0" : "1"} />
          <span className="text-muted">채점 결과가 다른가요?</span>
          <button className="btn-ghost px-3 py-1.5 text-xs">{correct ? "오답으로 변경" : "정답으로 인정"}</button>
        </form>
      )}
    </details>
  );
}
