import type { Metadata } from "next";
import Link from "next/link";
import { listCerts } from "@/lib/queries";
import { FieldBadge, PageTitle } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "모의고사" };

export default async function ExamsPage() {
  const certs = (await listCerts()).filter((c) => c.questionCount > 0);
  return (
    <>
      <PageTitle
        title="모의고사"
        desc="자격증을 선택하고 문항 수와 과목을 정해 랜덤 모의고사를 풀어보세요. 채점 후 해설과 오답노트를 제공합니다."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {certs.map((c) => (
          <Link key={c.id} href={`/exams/${c.slug}`} className="card group flex items-center gap-4 p-5 hover:border-primary">
            <div className="min-w-0 flex-1">
              <FieldBadge field={c.field} />
              <h3 className="mt-2 truncate font-bold group-hover:text-primary">{c.name}</h3>
              <p className="text-xs text-muted">{c.subjects.length}과목 · {c.questionCount}문항</p>
            </div>
            <span className="text-2xl text-muted group-hover:text-primary">→</span>
          </Link>
        ))}
      </div>
    </>
  );
}
