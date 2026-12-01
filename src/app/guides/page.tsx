import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { fmtGuideDate, listGuides } from "@/lib/guides";
import { gowunBatang } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "학습 가이드",
  description: "IT 자격증 선택 방법, 과목별 공부 전략, 접수 체크리스트, 오답 복습법 등 운영자가 직접 정리한 학습 가이드",
};

export default function GuidesPage() {
  const guides = listGuides();
  return (
    <>
      <PageTitle
        title="학습 가이드"
        desc="자격증 선택부터 공부 전략, 시험 당일 준비까지 직접 정리한 글입니다."
      />
      <ul className="grid gap-4 sm:grid-cols-2">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link href={`/guides/${g.slug}`} className="card group flex h-full flex-col gap-2 p-5 transition hover:border-primary">
              <span className="text-xs font-semibold text-primary">{g.category}</span>
              <h2 className={`${gowunBatang.className} text-lg font-bold leading-snug group-hover:text-primary`}>{g.title}</h2>
              <p className="text-sm text-muted">{g.description}</p>
              <time dateTime={g.updated} className="mt-auto pt-2 text-xs text-muted">
                {fmtGuideDate(g.updated)}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
