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
            알아보고, 페이지를 이동해도 로그인 상태가 유지되도록 합니다. 또한 사이트에 게재되는 Google 광고를 위해 Google이
            광고 쿠키를 설치할 수 있으며, 사이트는 Google 애널리틱스로 방문 기록을 모읍니다.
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
              [
                <code key="c">sl_notice</code>,
                "기능",
                "홈 화면 공지 배너를 닫았다는 표시 (닫은 공지의 번호만 담김)",
                "1일",
                SITE_NAME,
              ],
            ]}
          />
          <p>
            로그인 쿠키는 스크립트에서 읽을 수 없도록(HttpOnly) 설정하고, 다른 사이트에서 보낸 요청에는 실리지 않도록
            (SameSite=Lax) 설정하며, HTTPS 연결에서만 전송합니다.
          </p>
        </PolicySection>

        <PolicySection id="ads" title="광고 쿠키 (Google AdSense)">
          <p>
            {SITE_NAME}는 운영비를 충당하기 위해 Google AdSense 광고를 게재합니다. Google을 포함한 제3자 광고 사업자는
            쿠키를 사용하여 이용자가 이 사이트나 다른 웹사이트를 방문한 기록을 바탕으로 광고를 게재합니다. 이 쿠키는
            Google이 직접 설치·관리하며(제3자 쿠키), 이름과 유효기간은 Google의 정책에 따라 달라질 수 있습니다.
          </p>
          <PolicyTable
            head={["발급 주체", "구분", "목적", "거부 방법"]}
            rows={[
              [
                "Google LLC",
                "광고(제3자)",
                "광고 게재, 관심사 기반 맞춤 광고, 광고 노출·클릭 측정, 부정 클릭 방지",
                <span key="h">
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Google 광고 설정
                  </a>
                  에서 맞춤 광고 끄기, 또는 브라우저에서 제3자 쿠키 차단
                </span>,
              ],
            ]}
          />
          <p>
            Google이 수집하는 정보와 이용 방식은{" "}
            <a
              href="https://policies.google.com/technologies/ads?hl=ko"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Google 광고 정책
            </a>
            과{" "}
            <Link href="/privacy#ads" className="text-primary hover:underline">
              개인정보 처리방침 10조
            </Link>
            에서 확인할 수 있습니다.
          </p>
        </PolicySection>

        <PolicySection id="not-used" title="사용하지 않는 쿠키">
          <ul className="list-disc space-y-1 pl-5">
            <li>Google 광고 쿠키와 Google 애널리틱스 외에 다른 사업자가 사이트를 통해 정보를 수집하는 쿠키</li>
          </ul>
          <p className="text-muted">이러한 쿠키를 도입하게 되면 개인정보 처리방침과 이 안내를 먼저 변경하여 알립니다.</p>
        </PolicySection>

        <PolicySection id="block" title="쿠키를 거부하는 방법">
          <p>
            이용자는 브라우저 설정을 바꿔 쿠키 저장을 거부하거나 저장된 쿠키를 삭제할 수 있습니다. 로그인하지 않아도
            자격증 정보와 시험 일정은 그대로 이용할 수 있지만, 쿠키를 모두 거부하면 로그인이 필요한 모의고사 응시
            기록·오답노트 기능은 이용할 수 없습니다. 광고 쿠키만 거부하려면 제3자 쿠키만 차단하세요.
          </p>
          <CookieBlockGuide />
          <p className="text-xs text-muted">※ 브라우저 버전에 따라 메뉴 이름과 위치가 조금씩 다를 수 있습니다.</p>
        </PolicySection>
      </div>
    </article>
  );
}
