import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EXAM_TYPE_LABEL, type ExamType } from "@/db/schema";
import { getCertBySlug, getQuestionSources, getQuestionSubjects, getWrongNotes } from "@/lib/queries";
import { requireUser } from "@/lib/auth";
import { ExamRunner } from "@/components/exam-runner";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/exams/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const cert = await getCertBySlug(slug);
  return { title: cert ? `${cert.name} 모의고사` : "모의고사" };
}

export default async function ExamPage(props: PageProps<"/exams/[slug]">) {
  const { slug } = await props.params;
  const sp = await props.searchParams;
  const type: ExamType = sp.type === "practical" ? "practical" : "written";
  const user = await requireUser(`/exams/${slug}?type=${type}`);

  const cert = await getCertBySlug(slug);
  if (!cert) notFound();

  const allSubjects = await getQuestionSubjects(cert.id);
  const counts = {
    written: allSubjects.filter((s) => s.type === "written").reduce((a, s) => a + s.count, 0),
    practical: allSubjects.filter((s) => s.type === "practical").reduce((a, s) => a + s.count, 0),
  };
  const subjects = allSubjects.filter((s) => s.type === type).map(({ subject, count }) => ({ subject, count }));

  const sources = await getQuestionSources(cert.id, type);
  const wrongIds = (await getWrongNotes(user.id)).filter((n) => n.certId === cert.id && n.type === type).map((n) => n.id);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href={`/certs/${cert.slug}`} className="text-sm text-muted hover:text-foreground">
        ← {cert.name} 정보
      </Link>
      <h1 className="mb-4 mt-2 text-2xl font-bold">{cert.name} 모의고사</h1>

      <div className="mb-6 grid grid-cols-2 gap-2">
        {(["written", "practical"] as const).map((t) => (
          <Link
            key={t}
            href={`/exams/${cert.slug}?type=${t}`}
            className={`rounded-xl border px-4 py-3 transition ${
              type === t ? "border-primary bg-primary-soft" : "border-border bg-card hover:border-primary"
            }`}
          >
            <span className={`block font-bold ${type === t ? "text-primary" : ""}`}>
              {EXAM_TYPE_LABEL[t]} {t === "written" ? "객관식 모의고사" : "주관식 연습"}
            </span>
            <span className="text-xs text-muted">
              {t === "written" ? "4지선다 · 자동 채점" : "단답·서술·코드 결과 · 직접 입력"} · {counts[t]}문항
            </span>
          </Link>
        ))}
      </div>

      {counts[type] === 0 ? (
        <p className="card p-6 text-center text-muted">아직 등록된 {EXAM_TYPE_LABEL[type]} 문제가 없습니다.</p>
      ) : (
        <ExamRunner
          key={type}
          slug={cert.slug}
          type={type}
          subjects={subjects}
          sources={sources}
          total={counts[type]}
          wrongIds={wrongIds}
          initialMode={sp.mode === "wrong" && wrongIds.length ? "wrong" : "random"}
        />
      )}
    </div>
  );
}
