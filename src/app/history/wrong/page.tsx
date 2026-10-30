import type { Metadata } from "next";
import Link from "next/link";
import { EXAM_TYPE_LABEL, type ExamType } from "@/db/schema";
import { getWrongNotes } from "@/lib/queries";
import { requireUser } from "@/lib/auth";
import { PageTitle } from "@/components/ui";
import { QuestionReview } from "@/components/question-review";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "오답노트" };

export default async function WrongNotesPage(props: PageProps<"/history/wrong">) {
  const user = await requireUser("/history/wrong");
  const sp = await props.searchParams;
  const filter: ExamType | undefined = sp.type === "written" || sp.type === "practical" ? sp.type : undefined;
  const all = await getWrongNotes(user.id);
  const notes = filter ? all.filter((n) => n.type === filter) : all;

  // 자격증 + 시험 구분별 그룹
  const groups = new Map<string, { cert: (typeof notes)[number]["cert"]; type: ExamType; items: typeof notes }>();
  for (const n of notes) {
    const key = `${n.cert.slug}:${n.type}`;
    const g = groups.get(key) ?? { cert: n.cert, type: n.type, items: [] };
    g.items.push(n);
    groups.set(key, g);
  }

  return (
    <>
      <Link href="/history" className="text-sm text-muted hover:text-foreground">
        ← 대시보드
      </Link>
      <div className="mt-2">
        <PageTitle title="오답노트" desc="가장 최근에 틀린 문제들입니다. 다시 풀어서 맞히면 목록에서 사라집니다.">
          <div className="flex rounded-xl border border-border bg-card p-1 text-sm">
            {([undefined, "written", "practical"] as const).map((t) => (
              <Link
                key={t ?? "all"}
                href={t ? `/history/wrong?type=${t}` : "/history/wrong"}
                className={`rounded-lg px-3 py-1 ${filter === t ? "bg-primary-soft font-semibold text-primary" : "text-muted"}`}
              >
                {t ? `${EXAM_TYPE_LABEL[t]} (${all.filter((n) => n.type === t).length})` : `전체 (${all.length})`}
              </Link>
            ))}
          </div>
        </PageTitle>
      </div>

      {notes.length === 0 ? (
        <p className="card p-10 text-center text-muted">오답이 없습니다. 👏</p>
      ) : (
        <div className="space-y-10">
          {[...groups.values()].map(({ cert, type, items }) => (
            <section key={`${cert.slug}:${type}`} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">
                  {cert.name} {EXAM_TYPE_LABEL[type]} <span className="text-sm font-normal text-muted">{items.length}문항</span>
                </h2>
                <Link href={`/exams/${cert.slug}?type=${type}&mode=wrong`} className="btn-primary">
                  오답 다시 풀기
                </Link>
              </div>
              {items.map((n, i) => (
                <QuestionReview
                  key={n.id}
                  no={i + 1}
                  q={n}
                  selected={n.selected}
                  text={n.text}
                  correct={false}
                  extra={n.wrongCount > 1 ? <span className="ml-2 font-semibold text-rose-700 dark:text-rose-400">{n.wrongCount}회 오답</span> : null}
                />
              ))}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
