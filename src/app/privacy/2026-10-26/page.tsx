import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "개인정보 처리방침 (2026.10.26. ~ 2026.10.29. 적용)",
  robots: { index: false },
};

const EFFECTIVE_DATE = "2026년 10월 26일";

export default function PrivacyPolicyV1Page() {
  return (
    <>
      <p className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
        이전 버전의 개인정보 처리방침입니다(2026.10.26. ~ 2026.10.29. 적용).{" "}
        <Link href="/privacy" className="font-semibold underline">
          현재 개인정보 처리방침 보기
        </Link>
      </p>
      <PageTitle
        title="개인정보처리방침 (이전 버전)"
        desc={`${SITE_NAME}(이하 ‘사이트’)는 「개인정보 보호법」에 따라 이용자의 개인정보를 보호하고 관련 고충을 원활하게 처리하기 위해 다음과 같이 개인정보처리방침을 둡니다.`}
      />
      <div className="card space-y-8 p-6 text-sm leading-relaxed sm:p-8">
        <Section title="1. 수집하는 개인정보 항목">
          <ul className="list-disc space-y-1 pl-5">
            <li>회원가입 시: 아이디, 이름(닉네임), 비밀번호 (비밀번호는 복원할 수 없는 방식으로 암호화하여 저장)</li>
            <li>서비스 이용 시: 모의고사 응시 기록(자격증, 점수, 답안, 응시 시간), 로그인 세션 정보</li>
          </ul>
          <p className="mt-2 text-muted">이메일, 전화번호 등 연락처와 주민등록번호는 수집하지 않습니다.</p>
        </Section>

        <Section title="2. 개인정보의 수집·이용 목적">
          <ul className="list-disc space-y-1 pl-5">
            <li>회원 식별 및 로그인 유지</li>
            <li>모의고사 응시 기록, 오답노트, 학습 진도 제공</li>
            <li>부정 이용 방지 및 서비스 운영</li>
          </ul>
        </Section>

        <Section title="3. 보유 및 이용 기간">
          <p>
            회원 탈퇴를 요청하면 지체 없이 해당 회원의 개인정보와 응시 기록을 파기합니다. 로그인 세션 정보는 로그아웃하거나
            30일이 지나면 삭제됩니다.
          </p>
        </Section>

        <Section title="4. 개인정보의 제3자 제공">
          <p>사이트는 이용자의 개인정보를 제3자에게 제공하지 않습니다. 다만 법령에 따라 요구되는 경우는 예외로 합니다.</p>
        </Section>

        <Section title="5. 개인정보 처리의 위탁 및 국외 이전">
          <p>서비스 운영을 위해 다음 업체의 클라우드 인프라를 이용하며, 개인정보가 해당 업체의 서버에 저장될 수 있습니다.</p>
          <table className="mt-3 w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="py-2 pr-3 font-medium">수탁 업체</th>
                <th className="py-2 pr-3 font-medium">위탁 업무</th>
                <th className="py-2 font-medium">이전 국가</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border">
                <td className="py-2 pr-3">Vercel Inc.</td>
                <td className="py-2 pr-3">웹사이트 호스팅</td>
                <td className="py-2">미국 등</td>
              </tr>
              <tr>
                <td className="py-2 pr-3">Neon Inc.</td>
                <td className="py-2 pr-3">데이터베이스 저장</td>
                <td className="py-2">미국 등</td>
              </tr>
            </tbody>
          </table>
        </Section>

        <Section title="6. 쿠키의 사용">
          <p>
            로그인 상태를 유지하기 위해 로그인 쿠키(<code>sl_session</code>)를 사용합니다. 광고나 행태 분석 목적의 쿠키는
            사용하지 않습니다. 브라우저 설정에서 쿠키를 차단할 수 있으나, 이 경우 로그인이 필요한 기능을 이용할 수 없습니다.
          </p>
        </Section>

        <Section title="7. 개인정보의 파기">
          <p>보유 기간이 끝나거나 처리 목적이 달성된 개인정보는 데이터베이스에서 복구할 수 없도록 삭제합니다.</p>
        </Section>

        <Section title="8. 이용자의 권리">
          <p>
            이용자는 언제든지 자신의 개인정보에 대한 열람, 정정, 삭제(회원 탈퇴), 처리 정지를 요청할 수 있으며, 아래 연락처로
            요청하면 지체 없이 조치합니다.
          </p>
        </Section>

        <Section title="9. 개인정보 보호책임자">
          <p>
            개인정보 관련 문의, 불만 처리, 피해 구제는 아래로 연락해 주세요.
            <br />
            이메일:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
              {CONTACT_EMAIL}
            </a>
          </p>
          <p className="mt-2 text-muted">
            그 밖의 개인정보 침해 신고·상담은 개인정보침해신고센터(privacy.kisa.or.kr, 국번 없이 118)에 문의할 수 있습니다.
          </p>
        </Section>

        <Section title="10. 방침의 변경">
          <p>이 개인정보처리방침은 {EFFECTIVE_DATE}부터 적용됩니다. 내용이 바뀌면 이 페이지를 통해 알립니다.</p>
        </Section>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-base font-bold">{title}</h2>
      {children}
    </section>
  );
}
