import type { Question } from "@/db/schema";

export function QuestionReview({
  no,
  q,
  selected,
  correct,
  extra,
}: {
  no: number;
  q: Question;
  selected: number | null;
  correct: boolean;
  extra?: React.ReactNode;
}) {
  return (
    <details className="card group p-5" open={!correct}>
      <summary className="flex cursor-pointer list-none items-start gap-3">
        <span
          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white ${
            correct ? "bg-emerald-500" : "bg-rose-500"
          }`}
          aria-label={correct ? "정답" : "오답"}
        >
          {correct ? "O" : "X"}
        </span>
        <div className="flex-1">
          <p className="text-xs text-muted">
            {q.subject}
            {extra}
          </p>
          <p className="font-semibold leading-relaxed">
            {no}. {q.question}
          </p>
        </div>
        <span className="text-muted transition group-open:rotate-180">⌄</span>
      </summary>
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
      {selected === null && <p className="mt-2 text-xs text-rose-500">답을 선택하지 않았습니다.</p>}
      {q.explanation && (
        <div className="mt-4 rounded-lg bg-primary-soft p-3 text-sm">
          <span className="font-semibold text-primary">해설 </span>
          {q.explanation}
        </div>
      )}
    </details>
  );
}
