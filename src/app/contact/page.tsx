import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "문의하기",
  description: `${SITE_NAME} 오류 제보, 자격증 추가 요청, 개인정보·저작권 관련 문의 방법 안내`,
};

const TOPICS: { title: string; desc: string; include: string[] }[] = [
  {
    title: "문제·해설 오류 제보",
    desc: "정답이 틀렸거나 해설이 부정확한 문항을 알려 주세요.",
    include: ["자격증 이름과 필기·실기 구분", "문제 앞부분 문장 (또는 화면 캡처)", "올바른 정답과 근거"],
  },
  {
    title: "시험 일정·자격증 정보 수정",
    desc: "일정이 공식 공고와 다르거나 응시료·합격기준이 바뀐 경우",
    include: ["자격증 이름과 회차", "공식 공고 링크"],
  },
  {
    title: "자격증·기능 추가 요청",
    desc: "다뤘으면 하는 자격증이나 있었으면 하는 기능",
    include: ["자격증 이름 또는 기능 설명"],
  },
  {
    title: "계정·개인정보 문의",
    desc: "비밀번호 분실, 개인정보 열람·삭제 요청 등",
    include: ["가입한 아이디", "요청 내용"],
  },
  {
    title: "저작권 문의",
    desc: "권리를 가진 콘텐츠가 게시되어 있다면 확인 후 즉시 삭제합니다.",
    include: ["해당 콘텐츠의 위치", "권리자임을 확인할 수 있는 정보"],
  },
];

export default function ContactPage() {
  return (
    <article className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold sm:text-3xl">문의하기</h1>
      <p className="mt-2 text-muted">{SITE_NAME}에 대한 의견과 제보를 기다립니다.</p>

      <section className="card mt-6 p-6 sm:p-8">
        <h2 className="font-sans text-sm font-semibold text-muted">이메일</h2>
        <p className="mt-1 select-all break-all text-xl font-bold text-primary">{CONTACT_EMAIL}</p>
        <p className="mt-3 text-sm text-muted">
          보통 3일(영업일 기준) 안에 답변드립니다. 개인정보 관련 요청은 「개인정보 보호법」에 따라 10일 이내에 처리
          결과를 알려 드립니다.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold">문의 유형별 안내</h2>
        <ul className="space-y-3">
          {TOPICS.map((t) => (
            <li key={t.title} className="card p-5">
              <h3 className="font-bold">{t.title}</h3>
              <p className="mt-1 text-sm text-muted">{t.desc}</p>
              <p className="mt-3 text-xs font-semibold">함께 적어 주시면 빨리 처리할 수 있어요</p>
              <ul className="mt-1 list-disc pl-5 text-sm">
                {t.include.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8 text-sm text-muted">
        <p>
          회원 탈퇴는 문의 없이{" "}
          <Link href="/history#account" className="text-primary hover:underline">
            대시보드 → 계정 관리
          </Link>
          에서 바로 할 수 있습니다. 사이트 이용 방법은{" "}
          <Link href="/guides/how-to-use-study-license" className="text-primary hover:underline">
            이용 가이드
          </Link>
          를 참고하세요.
        </p>
      </section>
    </article>
  );
}
