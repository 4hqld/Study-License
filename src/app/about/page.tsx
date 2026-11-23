import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "사이트 소개",
  description: `${SITE_NAME}를 만든 이유, 제공하는 기능, 콘텐츠를 만들고 관리하는 원칙을 소개합니다.`,
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold sm:text-3xl">{SITE_NAME} 소개</h1>
      <p className="mt-2 text-muted">IT 자격증 정보 · 시험 일정 · 모의고사를 한 곳에서</p>

      <div className="card mt-6 space-y-10 p-6 leading-relaxed sm:p-8">
        <section>
          <h2 className="mb-3 text-lg font-bold">만든 이유</h2>
          <div className="space-y-3">
            <p>
              IT 자격증을 준비하다 보면 일정은 시행기관 사이트에서, 합격 기준은 블로그에서, 문제는 또 다른 사이트에서
              찾아야 했습니다. 시행기관마다 공고 형식이 달라 여러 자격증의 접수 기간을 한눈에 비교하기도 어려웠고, 문제를
              풀어도 어떤 과목이 약한지, 지난번보다 나아졌는지 기록이 남지 않았습니다.
            </p>
            <p>
              {SITE_NAME}는 이 불편함을 줄이기 위해 만든 개인 프로젝트입니다. 주요 IT 자격증의 정보와 접수 일정을 같은
              형식으로 정리하고, 모의고사 결과를 과목별로 기록해 ‘무엇을 더 공부해야 하는지’를 바로 알 수 있도록 하는 것을
              목표로 합니다.
            </p>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-bold">제공하는 기능</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              ["자격증 정보", "/certs", "시행기관, 응시자격, 합격기준, 응시료, 시험 과목과 예제 문항"],
              ["시험 일정", "/schedule", "원서접수·시험·발표 일정을 목록과 달력으로, 상태와 D-day 표시"],
              ["모의고사", "/exams", "필기 객관식 자동 채점, 실기 주관식 답안 비교와 직접 채점"],
              ["대시보드·오답노트", "/history", "득점 추이, 자격증별 진도율, 틀린 문제만 다시 풀기"],
              ["학습 가이드", "/guides", "자격증 선택, 과목별 공부 전략, 접수 체크리스트"],
            ].map(([title, href, desc]) => (
              <li key={href}>
                <Link href={href} className="block h-full rounded-xl border border-border p-4 transition hover:border-primary">
                  <span className="font-semibold">{title}</span>
                  <span className="mt-1 block text-sm text-muted">{desc}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-bold">콘텐츠 원칙</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>출처 표시</strong>: 모든 문항에는 출처를 표시합니다. ‘AI 작성 문제’는 시험 과목의 출제 기준을
              바탕으로 AI의 도움을 받아 새로 만든 연습 문항입니다. 기출·복원 문항은 회차를 함께 표시합니다.
            </li>
            <li>
              <strong>공식 정보 우선</strong>: 시험 일정과 응시료는 공개된 자료를 정리한 참고용입니다. 각 자격증 페이지에
              시행기관 공식 사이트 링크를 함께 제공하며, 접수 전 공식 공고 확인을 안내합니다.
            </li>
            <li>
              <strong>지속적인 갱신</strong>: 새 시험 회차 일정이 발표되면 일정을 추가하고, 시험 제도가 바뀌면 자격증
              정보와 가이드를 고칩니다. 각 가이드에는 작성일과 수정일을 표시합니다.
            </li>
            <li>
              <strong>오류 수정</strong>: 잘못된 정답·해설·일정을 알려 주시면 확인 후 바로 고칩니다.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-bold">운영 방식</h2>
          <div className="space-y-3">
            <p>
              {SITE_NAME}의 모든 기능은 무료입니다. 자격증 정보, 시험 일정, 학습 가이드는 회원 가입 없이 볼 수 있고,
              모의고사 기록을 저장하려면 아이디와 비밀번호만으로 가입할 수 있습니다. 이메일·전화번호 같은 연락처는 받지
              않습니다.
            </p>
            <p>
              서버와 데이터베이스 운영비를 충당하기 위해 일부 페이지에 Google AdSense 광고가 표시될 수 있습니다. 광고는
              콘텐츠와 명확히 구분되며, 광고와 관련된 쿠키는{" "}
              <Link href="/privacy#ads" className="text-primary hover:underline">
                개인정보 처리방침
              </Link>
              과{" "}
              <Link href="/cookies" className="text-primary hover:underline">
                쿠키 이용 안내
              </Link>
              에서 확인할 수 있습니다.
            </p>
            <p className="text-sm text-muted">
              {SITE_NAME}는 한국산업인력공단, 한국데이터산업진흥원 등 각 자격증 시행기관과 관련이 없는 개인 운영
              사이트입니다. 자격증 명칭과 상표는 각 권리자에게 있습니다.
            </p>
          </div>
        </section>

        <section className="rounded-xl bg-primary-soft/60 p-5">
          <h2 className="mb-2 font-bold">문의</h2>
          <p className="text-sm">
            오류 제보, 추가했으면 하는 자격증, 기타 문의는{" "}
            <Link href="/contact" className="font-semibold text-primary hover:underline">
              문의하기
            </Link>{" "}
            페이지를 참고하거나 <span className="font-semibold">{CONTACT_EMAIL}</span>로 보내 주세요.
          </p>
        </section>
      </div>
    </article>
  );
}
