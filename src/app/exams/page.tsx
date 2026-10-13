import type { Metadata } from "next";
import Link from "next/link";
import { listCerts } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";
import { FieldBadge, PageTitle } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "모의고사" };

export default async function ExamsPage() {
  const [all, user] = await Promise.all([listCerts(), getCurrentUser()]);
  const certs = all.filter((c) => c.questionCount > 0);
  return (
    <>
      <PageTitle
        title="모의고사"
        desc="필기는 4지선다 객관식 자동 채점, 실기는 주관식 답안을 직접 입력하고 모범답안과 비교합니다."
      />
      {!user && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary-soft p-4 text-sm">
          <span>모의고사 응시 기록과 오답노트는 계정별로 저장됩니다. 로그인 후 응시하세요.</span>
          <Link href="/login?next=/exams" className="btn-primary px-3 py-1.5">
            로그인 / 회원가입
          </Link>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {certs.map((c) => (
          <div key={c.id} className="card flex flex-col gap-4 p-5">
            <div>
              <FieldBadge field={c.field} />
              <h3 className="mt-2 font-bold">{c.name}</h3>
              <p className="text-xs text-muted">{c.subjects.length}과목</p>
            </div>
            <div className="mt-auto grid grid-cols-2 gap-2">
              <TypeButton href={`/exams/${c.slug}?type=written`} label="필기" sub="객관식" count={c.writtenCount} />
              <TypeButton href={`/exams/${c.slug}?type=practical`} label="실기" sub="주관식" count={c.practicalCount} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function TypeButton({ href, label, sub, count }: { href: string; label: string; sub: string; count: number }) {
  if (!count) {
    return (
      <span className="rounded-xl border border-dashed border-border px-3 py-2.5 text-center text-xs text-muted">
        {label} 준비 중
      </span>
    );
  }
  return (
    <Link href={href} className="rounded-xl border border-border px-3 py-2.5 text-center transition hover:border-primary hover:bg-primary-soft">
      <span className="block text-sm font-bold">{label}</span>
      <span className="block text-[11px] text-muted">
        {sub} · {count}문항
      </span>
    </Link>
  );
}
