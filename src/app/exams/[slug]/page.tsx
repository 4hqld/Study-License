import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCertBySlug, getQuestionSubjects, getWrongNotes } from "@/lib/queries";
import { getClientId } from "@/lib/session";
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
  const cert = await getCertBySlug(slug);
  if (!cert) notFound();

  const subjects = await getQuestionSubjects(cert.id);
  const total = subjects.reduce((a, s) => a + s.count, 0);

  let wrongIds: number[] = [];
  const clientId = await getClientId();
  if (clientId) {
    const notes = await getWrongNotes(clientId);
    wrongIds = notes.filter((n) => n.certId === cert.id).map((n) => n.id);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link href={`/certs/${cert.slug}`} className="text-sm text-muted hover:text-foreground">
        ← {cert.name} 정보
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold">{cert.name} 모의고사</h1>
      {total === 0 ? (
        <p className="card p-6 text-center text-muted">아직 등록된 문제가 없습니다.</p>
      ) : (
        <ExamRunner
          slug={cert.slug}
          subjects={subjects}
          total={total}
          wrongIds={wrongIds}
          initialMode={sp.mode === "wrong" && wrongIds.length ? "wrong" : "random"}
        />
      )}
    </div>
  );
}
