import type { Metadata } from "next";
import Link from "next/link";
import { CookieBlockGuide, PolicySection, PolicyTable } from "@/components/policy";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "쿠키 이용 안내",
  description: `${SITE_NAME}가 사용하는 쿠키의 종류·목적·유효기간과 브라우저별 쿠키 차단 방법`,
};

export default function CookiesPage() {
  return (
    <article className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">쿠키 이용 안내</h1>
      <p className="mt-1 text-sm text-muted">
        이 안내는{" "}
        <Link href="/privacy#cookies" className="text-primary hover:underline">
          개인정보 처리방침
        </Link>
        의 ‘쿠키의 설치·운영 및 거부에 관한 사항’을 자세히 설명한 것입니다.
      </p>

      <div className="card mt-6 space-y-10 p-6 text-sm leading-relaxed sm:p-8">
        <PolicySection id="what" title="쿠키란?">
          <p>
            쿠키(cookie)는 웹사이트를 운영하는 서버가 이용자의 브라우저에 보내는 작은 정보로, 이용자의 컴퓨터나 모바일
            기기에 저장되었다가 같은 사이트에 다시 접속할 때 서버로 자동 전송됩니다. {SITE_NAME}는 쿠키로 로그인한 회원을
            알아보고, 페이지를 이동해도 로그인 상태가 유지되도록 합니다.
          </p>
        </PolicySection>

        <PolicySection id="list" title="사용하는 쿠키">
          <PolicyTable
            head={["쿠키 이름", "구분", "목적", "유효기간", "발급 주체"]}
            rows={[
              [
                <code key="c">sl_session</code>,
                "필수",
                "로그인 상태 유지 (무작위 토큰만 담기며 아이디·비밀번호는 담기지 않음)",
                "로그아웃 시 삭제, 최대 30일",
                SITE_NAME,
              ],
              [
                <code key="c">sl_cid</code>,
                "필수(이전 버전)",
                "로그인 기능 도입 전 익명으로 저장한 응시 기록을 계정으로 옮기기 위한 식별값. 새로 발급하지 않으며 로그인하면 삭제",
                "로그인 시 삭제",
                SITE_NAME,
              ],
            ]}
          />
          <p>
            로그인 쿠키는 스크립트에서 읽을 수 없도록(HttpOnly) 설정하고, 다른 사이트에서 보낸 요청에는 실리지 않도록
            (SameSite=Lax) 설정하며, HTTPS 연결에서만 전송합니다.
          </p>
        </PolicySection>

        <PolicySection id="not-used" title="사용하지 않는 쿠키">
          <ul className="list-disc space-y-1 pl-5">
            <li>광고·맞춤형 광고를 위한 쿠키 및 광고식별자</li>
            <li>방문 통계·행태 분석을 위한 쿠키</li>
            <li>다른 사업자가 사이트를 통해 정보를 수집하는 제3자 쿠키(서드 파티 쿠키)</li>
          </ul>
          <p className="text-muted">이러한 쿠키를 도입하게 되면 개인정보 처리방침과 이 안내를 먼저 변경하여 알립니다.</p>
        </PolicySection>

        <PolicySection id="block" title="쿠키를 거부하는 방법">
          <p>
            이용자는 브라우저 설정을 바꿔 쿠키 저장을 거부하거나 저장된 쿠키를 삭제할 수 있습니다. 로그인하지 않아도
            자격증 정보와 시험 일정은 그대로 이용할 수 있지만, 쿠키를 거부하면 로그인이 필요한 모의고사 응시 기록·오답노트
            기능은 이용할 수 없습니다.
          </p>
          <CookieBlockGuide />
          <p className="text-xs text-muted">※ 브라우저 버전에 따라 메뉴 이름과 위치가 조금씩 다를 수 있습니다.</p>
        </PolicySection>
      </div>
    </article>
  );
}
