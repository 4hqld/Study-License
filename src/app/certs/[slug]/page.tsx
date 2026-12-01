import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCertBySlug, getQuestionSubjects, getSampleQuestions, getSchedulesForCert } from "@/lib/queries";
import { guidesForCert } from "@/lib/guides";
import { ALWAYS_OPEN_CERTS } from "@/lib/site";
import { Difficulty, FieldBadge, ScheduleTable } from "@/components/ui";
import { SampleQuestions } from "@/components/sample-questions";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/certs/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const cert = await getCertBySlug(slug);
  if (!cert) return { title: "자격증" };
  return {
    title: `${cert.name} 시험 정보·일정·예제 문제`,
    description: `${cert.name}: ${cert.description}`.slice(0, 160),
  };
}

export default async function CertDetailPage(props: PageProps<"/certs/[slug]">) {
  const { slug } = await props.params;
  const cert = await getCertBySlug(slug);
  if (!cert) notFound();
  const [schedules, subjects, samples] = await Promise.all([
    getSchedulesForCert(cert.id),
    getQuestionSubjects(cert.id),
    getSampleQuestions(cert.id, 5),
  ]);
  const guides = guidesForCert(cert.slug);
  const alwaysOpen = ALWAYS_OPEN_CERTS[cert.slug];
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
            {cert.subjects.map((s, i) => (
              <li key={s} className="flex items-center gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <span className="flex-1">{s}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section>
        <h2 className="mb-3 text-xl font-bold">시험 일정</h2>
        {schedules.length === 0 && alwaysOpen ? (
          <div className="card p-6">
            <p className="font-semibold">상시 응시(CBT) · 원하는 날짜에 예약</p>
            <p className="mt-1 text-sm text-muted">{alwaysOpen}</p>
            {cert.officialUrl && (
              <a
                href={cert.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm text-primary hover:underline"
              >
                공식 사이트에서 시험 예약하기 ↗
              </a>
            )}
          </div>
        ) : (
          <ScheduleTable rows={schedules.map((s) => ({ schedule: s }))} />
        )}
        {schedules.length === 0 && !alwaysOpen && cert.officialUrl && (
          <p className="mt-2 text-sm text-muted">
            일정은{" "}
            <a href={cert.officialUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              공식 사이트
            </a>
            에서 확인하세요.
          </p>
        )}
        {cert.issuer.includes("한국산업인력공단") && (
          <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm dark:bg-amber-950/40">
            <strong className="font-semibold">2026. 11. 21.부터 부정행위 예방 조치 강화</strong>
            <span className="text-muted">
              {" "}
              · 가리개 착용, 금속탐지기 점검, 시험 중 휴대전화가 울리면 시험 무효 처리.{" "}
            </span>
            <Link href="/guides/exam-cheating-prevention-2026" className="whitespace-nowrap font-semibold text-primary hover:underline">
              자세히 보기 →
            </Link>
          </p>
        )}
      </section>

      {samples.length > 0 && (
        <section>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold">예제 문항</h2>
              <p className="mt-1 text-sm text-muted">
                로그인 없이 풀어 볼 수 있는 필기 예제입니다. 출제 기준을 바탕으로 새로 만든 ‘AI 작성 문제’로, 실제 기출문제가
                아닙니다.
              </p>
            </div>
            {writtenTotal > 0 && (
              <Link href={`/exams/${cert.slug}?type=written`} className="text-sm text-primary hover:underline">
                전체 {writtenTotal}문항 모의고사 →
              </Link>
            )}
          </div>
          <SampleQuestions items={samples} />
        </section>
      )}

      {guides.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">관련 학습 가이드</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {guides.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="card block h-full p-4 transition hover:border-primary">
                  <span className="text-xs font-semibold text-primary">{g.category}</span>
                  <span className="mt-1 block font-semibold">{g.title}</span>
                  <span className="mt-1 block text-sm text-muted">{g.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
