import { QuestionText } from "@/components/question-text";

type Sample = {
  id: number;
  subject: string;
  question: string;
  code: string | null;
  choices: string[];
  answer: number;
  explanation: string;
};

const NUM = ["①", "②", "③", "④", "⑤"];

/** 자격증 상세 페이지의 공개 예제 문항 (정답·해설은 펼쳐서 확인, JS 없이 동작) */
export function SampleQuestions({ items }: { items: Sample[] }) {
  return (
    <ol className="space-y-4">
      {items.map((q, i) => (
        <li key={q.id} className="card p-5">
          <p className="text-xs font-semibold text-primary">
            예제 {i + 1} · {q.subject}
          </p>
          <QuestionText text={q.question} className="mt-2 font-semibold" />
          {q.code && (
            <pre className="mt-3 overflow-x-auto rounded-xl bg-background p-3 font-mono text-sm">{q.code}</pre>
          )}
          <ol className="mt-3 space-y-1 text-sm">
            {q.choices.map((c, j) => (
              <li key={j} className="flex gap-2">
                <span className="shrink-0">{NUM[j] ?? `${j + 1}.`}</span>
                <span>{c}</span>
              </li>
            ))}
          </ol>
          <details className="mt-4 rounded-xl border border-border bg-background px-4 py-3 text-sm">
            <summary className="cursor-pointer font-semibold text-primary">정답과 해설 보기</summary>
            <p className="mt-2 font-semibold">
              정답: {NUM[q.answer] ?? q.answer + 1} {q.choices[q.answer]}
            </p>
            {q.explanation && <p className="mt-1 whitespace-pre-wrap leading-relaxed text-muted">{q.explanation}</p>}
          </details>
        </li>
      ))}
    </ol>
  );
}
