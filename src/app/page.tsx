import Link from "next/link";
import { listCerts, listSchedulesWithCert } from "@/lib/queries";
import { dday, fmtRange, nextMilestone, scheduleAction, scheduleStatus, todayKST, diffDays } from "@/lib/dates";
import { CertCard, StatusBadge } from "@/components/ui";
import { cookies } from "next/headers";
import { listGuides } from "@/lib/guides";
import { activeNotice, NOTICE_COOKIE } from "@/lib/notice";
import { SiteNoticeBanner } from "@/components/site-notice";

export const dynamic = "force-dynamic";

export default async function Home(props: PageProps<"/">) {
  const { withdrawn } = await props.searchParams;
  const [certs, rows, cookieStore] = await Promise.all([listCerts(), listSchedulesWithCert(), cookies()]);
  const today = todayKST();
  const notice = activeNotice(today, cookieStore.get(NOTICE_COOKIE)?.value);

  const upcoming = rows
    .map((r) => {
      const action = scheduleAction(r.schedule, today);
      // 발표 후 합격자 조회 기간에는 지난 일정이어도 ‘발표 D+n’으로 계속 보여 준다
      const ms =
        action === "합격자 조회" ? { label: "발표", date: r.schedule.resultDate! } : nextMilestone(r.schedule, today);
      return { ...r, ms, action };
    })
    .filter((r) => r.ms && diffDays(r.ms.date, today) <= 90)
    .sort((a, b) => a.ms!.date.localeCompare(b.ms!.date))
    .slice(0, 6);

  const openNow = rows.filter((r) => scheduleStatus(r.schedule, today) === "접수중");
  const guides = listGuides().slice(0, 4);

  return (
    <div className="space-y-12">
      {withdrawn === "1" && (
        <p role="status" className="card p-4 text-sm">
          회원 탈퇴가 완료되었습니다. 회원정보와 응시 기록은 모두 삭제되었습니다.
        </p>
      )}
      <div className="space-y-4">
        {notice && <SiteNoticeBanner notice={notice} />}
        <section className="card relative overflow-hidden p-8 sm:p-10">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary-soft" aria-hidden />
          <div className="relative max-w-2xl">
            <p className="text-sm font-semibold text-primary">IT 자격증 준비의 시작</p>
            <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">
              일정 확인부터 모의고사까지,
              <br />한 곳에서 준비하세요
            </h1>
            <p className="mt-3 text-muted">
              정보처리기사, SQLD, ADsP, 리눅스마스터 등 주요 IT 자격증의 시험 정보와 접수 일정을 확인하고, 모의고사와
              오답노트로 실력을 점검할 수 있습니다.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/exams" className="btn-primary">
                모의고사 풀기
              </Link>
              <Link href="/schedule" className="btn-ghost">
                시험 일정 보기
              </Link>
            </div>
          </div>
        </section>
      </div>

      {openNow.length > 0 && (
        <section className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/40">
          <h2 className="font-bold text-emerald-800 dark:text-emerald-300">지금 원서접수 중</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {openNow.map(({ schedule: s, cert }) => (
              <li key={s.id}>
                <Link href={`/certs/${cert.slug}`} className="font-semibold hover:underline">
                  {cert.name} {s.round} {s.stage !== "단일" && s.stage}
                </Link>{" "}
                <span className="text-muted">
                  · 마감 {fmtRange(s.regEnd, null)} ({dday(s.regEnd ?? s.regStart!, today)})
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-xl font-bold">다가오는 일정</h2>
          <Link href="/schedule" className="text-sm text-primary hover:underline">
            전체 일정 →
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="card p-6 text-center text-sm text-muted">90일 이내 예정된 일정이 없습니다.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map(({ schedule: s, cert, ms, action }) => (
              <div
                key={s.id}
                className="card relative flex items-center gap-4 p-4 transition hover:border-primary"
              >
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-primary-soft text-center">
                  <span className="text-lg font-bold text-primary">{dday(ms!.date, today)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge schedule={s} />
                  </div>
                  <p className="mt-1 truncate font-semibold">
                    {/* 카드 전체를 덮는 링크 (아래 공식 사이트 버튼은 z-10 으로 그 위에 올림) */}
                    <Link href={`/certs/${cert.slug}`} className="after:absolute after:inset-0 after:rounded-2xl">
                      {cert.shortName ?? cert.name} {s.round} {s.stage !== "단일" && s.stage}
                    </Link>
                  </p>
                  <p className="text-xs text-muted">
                    {ms!.label} · {fmtRange(ms!.date, null)}
                  </p>
                </div>
                {action && cert.officialUrl && (
                  <a
                    href={cert.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${cert.shortName ?? cert.name} ${action} (공식 사이트, 새 창)`}
                    className="btn-primary relative z-10 shrink-0 whitespace-nowrap px-3 py-1.5 text-xs"
                  >
                    {action} ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-xl font-bold">자격증 둘러보기</h2>
          <Link href="/certs" className="text-sm text-primary hover:underline">
            전체 보기 →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {certs.slice(0, 6).map((c) => (
            <CertCard key={c.id} cert={c} />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-xl font-bold">학습 가이드</h2>
          <Link href="/guides" className="text-sm text-primary hover:underline">
            전체 보기 →
          </Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {guides.map((g) => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}`} className="card block h-full p-4 transition hover:border-primary">
                <span className="text-xs font-semibold text-primary">{g.category}</span>
                <span className="mt-1 block font-semibold">{g.title}</span>
                <span className="mt-1 line-clamp-2 block text-sm text-muted">{g.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="card grid gap-6 p-6 sm:grid-cols-3 sm:p-8">
        <div className="sm:col-span-3">
          <h2 className="text-xl font-bold">Study License는 이렇게 공부를 돕습니다</h2>
          <p className="mt-1 text-sm text-muted">
            흩어진 자격증 정보를 한 형식으로 모으고, 푼 문제를 기록해 약한 과목을 찾아 줍니다.{" "}
            <Link href="/about" className="text-primary hover:underline">
              사이트 소개 →
            </Link>
          </p>
        </div>
        {[
          ["한눈에 비교하는 일정", "시행기관마다 다른 공고를 같은 형식으로 정리해, 접수 상태와 D-day를 함께 보여 줍니다."],
          ["과목별로 기록되는 모의고사", "필기는 과목별 정답률과 40% 미만 과목을, 실기는 모범답안과의 비교 결과를 남깁니다."],
          ["틀린 문제만 다시", "오답은 자동으로 모이고, 다시 풀어 맞히면 오답노트에서 빠집니다."],
        ].map(([t, d]) => (
          <div key={t}>
            <h3 className="font-semibold">{t}</h3>
            <p className="mt-1 text-sm text-muted">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
