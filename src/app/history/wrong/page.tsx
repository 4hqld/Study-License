import type { Metadata } from "next";
import Link from "next/link";
import { getWrongNotes } from "@/lib/queries";
import { getClientId } from "@/lib/session";
import { PageTitle } from "@/components/ui";
import { QuestionReview } from "@/components/question-review";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "오답노트" };

export default async function WrongNotesPage() {
  const clientId = await getClientId();
  const notes = clientId ? await getWrongNotes(clientId) : [];

  const groups = new Map<string, { cert: (typeof notes)[number]["cert"]; items: typeof notes }>();
  for (const n of notes) {
    const g = groups.get(n.cert.slug) ?? { cert: n.cert, items: [] };
    g.items.push(n);
    groups.set(n.cert.slug, g);
  }

  return (
    <>
      <Link href="/history" className="text-sm text-muted hover:text-foreground">
        ← 내 기록
      </Link>
      <div className="mt-2">
        <PageTitle title="오답노트" desc="가장 최근에 틀린 문제들입니다. 다시 풀어서 맞히면 목록에서 사라집니다." />
      </div>

      {notes.length === 0 ? (
        <p className="card p-10 text-center text-muted">오답이 없습니다. 👏</p>
      ) : (
        <div className="space-y-10">
          {[...groups.values()].map(({ cert, items }) => (
            <section key={cert.slug} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">
                  {cert.name} <span className="text-sm font-normal text-muted">{items.length}문항</span>
                </h2>
                <Link href={`/exams/${cert.slug}?mode=wrong`} className="btn-primary">
                  오답 다시 풀기
                </Link>
              </div>
              {items.map((n, i) => (
                <QuestionReview
                  key={n.id}
                  no={i + 1}
                  q={n}
                  selected={n.selected}
                  correct={false}
                  extra={n.wrongCount > 1 ? <span className="ml-2 font-semibold text-rose-500">{n.wrongCount}회 오답</span> : null}
                />
              ))}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
