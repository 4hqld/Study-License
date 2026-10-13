import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCertBySlug, getQuestionSubjects, getSchedulesForCert } from "@/lib/queries";
import { Difficulty, FieldBadge, ScheduleTable } from "@/components/ui";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/certs/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const cert = await getCertBySlug(slug);
  return { title: cert?.name ?? "자격증" };
}

export default async function CertDetailPage(props: PageProps<"/certs/[slug]">) {
  const { slug } = await props.params;
  const cert = await getCertBySlug(slug);
  if (!cert) notFound();
  const [schedules, subjects] = await Promise.all([getSchedulesForCert(cert.id), getQuestionSubjects(cert.id)]);
  const writtenTotal = subjects.filter((s) => s.type === "written").reduce((a, s) => a + s.count, 0);
  const practicalTotal = subjects.filter((s) => s.type === "practical").reduce((a, s) => a + s.count, 0);

  const info: [string, string | null][] = [
    ["시행기관", cert.issuer],
    ["구분", cert.category],
    ["응시자격", cert.eligibility],
    ["합격기준", cert.passCriteria],
    ["응시료", cert.fee],
  ];

  return (
    <div className="space-y-8">
      <div>
        <Link href="/certs" className="text-sm text-muted hover:text-foreground">
          ← 자격증 목록
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <FieldBadge field={cert.field} />
          <Difficulty level={cert.difficulty} />
        </div>
        <h1 className="mt-2 text-3xl font-bold">{cert.name}</h1>
        <p className="mt-2 max-w-3xl text-muted">{cert.description}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {writtenTotal > 0 && (
            <Link href={`/exams/${cert.slug}?type=written`} className="btn-primary">
              필기 모의고사 ({writtenTotal}문항)
            </Link>
          )}
          {practicalTotal > 0 && (
            <Link href={`/exams/${cert.slug}?type=practical`} className="btn-primary">
              실기 연습 ({practicalTotal}문항)
            </Link>
          )}
          {cert.officialUrl && (
            <a href={cert.officialUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              공식 사이트 ↗
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-6 lg:col-span-2">
          <h2 className="mb-4 font-bold">시험 정보</h2>
          <dl className="divide-y divide-border text-sm">
            {info.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[88px_1fr] gap-3 py-3">
                <dt className="text-muted">{k}</dt>
                <dd>{v ?? <span className="text-muted">공식 사이트 참고</span>}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="card p-6">
          <h2 className="mb-4 font-bold">시험 과목</h2>
          <ol className="space-y-2 text-sm">
            {cert.subjects.map((s, i) => {
              const c = subjects.filter((x) => x.subject === s && x.type === "written").reduce((a, x) => a + x.count, 0);
              return (
                <li key={s} className="flex items-center gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <span className="flex-1">{s}</span>
                  {c > 0 && <span className="text-xs text-muted">{c}문항</span>}
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      <section>
        <h2 className="mb-3 text-xl font-bold">시험 일정</h2>
        <ScheduleTable rows={schedules.map((s) => ({ schedule: s }))} />
        {schedules.length === 0 && cert.officialUrl && (
          <p className="mt-2 text-sm text-muted">
            일정은{" "}
            <a href={cert.officialUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              공식 사이트
            </a>
            에서 확인하세요.
          </p>
        )}
      </section>
    </div>
  );
}
