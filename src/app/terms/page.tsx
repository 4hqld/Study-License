import type { Metadata } from "next";
import Link from "next/link";
import { PolicySection, PolicyToc } from "@/components/policy";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "이용약관",
  description: `${SITE_NAME} 서비스 이용 조건, 회원의 권리·의무, 콘텐츠 저작권과 면책 사항 안내`,
};

const EFFECTIVE_DATE = "2026년 11월 23일";

const TOC = [
  { id: "purpose", title: "제1조 목적" },
  { id: "definitions", title: "제2조 용어의 정의" },
  { id: "notice", title: "제3조 약관의 게시와 변경" },
  { id: "signup", title: "제4조 회원 가입" },
  { id: "account", title: "제5조 계정 관리" },
  { id: "withdrawal", title: "제6조 회원 탈퇴 및 이용 제한" },
  { id: "service", title: "제7조 서비스의 내용" },
  { id: "change", title: "제8조 서비스의 변경·중단" },
  { id: "accuracy", title: "제9조 정보의 정확성" },
  { id: "copyright", title: "제10조 저작권" },
  { id: "duties", title: "제11조 이용자의 의무" },
  { id: "privacy", title: "제12조 개인정보 보호" },
  { id: "liability", title: "제13조 책임의 제한" },
  { id: "dispute", title: "제14조 준거법 및 분쟁 해결" },
];

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">{SITE_NAME} 이용약관</h1>
      <p className="mt-1 text-sm text-muted">시행일: {EFFECTIVE_DATE}</p>

      <div className="card mt-6 space-y-10 p-6 text-sm leading-relaxed sm:p-8">
        <PolicyToc items={TOC} />

        <PolicySection id="purpose" title="제1조 (목적)">
          <p>
            이 약관은 {SITE_NAME}(이하 ‘사이트’)가 무료로 제공하는 IT 자격증 정보·시험 일정·모의고사 서비스(이하
            ‘서비스’)의 이용 조건과 절차, 사이트와 이용자의 권리·의무 및 책임 사항을 정하는 것을 목적으로 합니다.
          </p>
        </PolicySection>

        <PolicySection id="definitions" title="제2조 (용어의 정의)">
          <ol className="list-decimal space-y-1 pl-5">
            <li>‘이용자’란 사이트에 접속하여 서비스를 이용하는 회원과 비회원을 말합니다.</li>
            <li>‘회원’이란 이 약관에 따라 아이디를 등록하여 계정을 만든 이용자를 말합니다.</li>
            <li>
              ‘콘텐츠’란 사이트에 게시된 자격증 정보, 시험 일정, 연습문제·해설 등 일체의 정보를 말합니다.
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="notice" title="제3조 (약관의 게시와 변경)">
          <ol className="list-decimal space-y-1 pl-5">
            <li>사이트는 이 약관을 모든 페이지 하단의 ‘이용약관’ 링크를 통해 누구나 볼 수 있도록 게시합니다.</li>
            <li>
              사이트는 관계 법령을 위반하지 않는 범위에서 이 약관을 변경할 수 있으며, 변경 시 적용일과 변경 사유를 적용일
              7일 전부터 사이트에 공지합니다. 회원에게 불리한 변경은 적용일 30일 전부터 공지합니다.
            </li>
            <li>
              회원은 변경된 약관에 동의하지 않으면 회원 탈퇴할 수 있으며, 적용일 이후에도 서비스를 계속 이용하면 변경된
              약관에 동의한 것으로 봅니다.
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="signup" title="제4조 (회원 가입)">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              회원 가입은 만 14세 이상인 이용자가 가입 양식에 아이디, 비밀번호, 이름(닉네임)을 입력하고 가입을 신청하면
              완료됩니다. 이름 칸에는 실명 대신 닉네임을 입력해도 됩니다.
            </li>
            <li>
              사이트는 법정대리인 동의 절차를 운영하지 않으므로 만 14세 미만은 회원으로 가입할 수 없습니다. 만 14세 미만이
              가입한 사실을 알게 되면 해당 계정과 기록을 삭제합니다.
            </li>
            <li>다른 사람의 이름이나 이미 사용 중인 아이디로는 가입할 수 없습니다.</li>
          </ol>
        </PolicySection>

        <PolicySection id="account" title="제5조 (계정 관리)">
          <ol className="list-decimal space-y-1 pl-5">
            <li>회원은 자신의 아이디와 비밀번호를 직접 관리해야 하며, 다른 사람에게 양도하거나 빌려줄 수 없습니다.</li>
            <li>
              사이트는 비밀번호를 복원할 수 없는 방식으로 저장하므로 비밀번호를 찾아 드릴 수 없습니다. 계정 도용이 의심되면
              즉시 {CONTACT_EMAIL}로 알려 주세요.
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="withdrawal" title="제6조 (회원 탈퇴 및 이용 제한)">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              회원은 언제든지{" "}
              <Link href="/history#account" className="text-primary hover:underline">
                대시보드 → 계정 관리
              </Link>
              에서 직접 탈퇴할 수 있으며, 탈퇴하면 회원정보와 응시 기록이 즉시 삭제됩니다.
            </li>
            <li>
              사이트는 회원이 다음에 해당하면 사전 안내 후 서비스 이용을 제한하거나 계정을 삭제할 수 있습니다. 다만 긴급히
              조치할 필요가 있으면 먼저 조치한 뒤 알릴 수 있습니다.
              <ul className="mt-1 list-disc space-y-1 pl-5">
                <li>다른 사람의 계정을 도용한 경우</li>
                <li>제11조의 이용자 의무를 위반한 경우</li>
                <li>만 14세 미만임이 확인된 경우</li>
              </ul>
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="service" title="제7조 (서비스의 내용)">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              사이트는 다음 서비스를 무료로 제공합니다: IT 자격증 정보, 시험 일정, 필기·실기 모의고사와 채점, 응시
              기록·오답노트.
            </li>
            <li>자격증 정보와 시험 일정은 회원 가입 없이 이용할 수 있으며, 모의고사와 기록 기능은 회원만 이용할 수 있습니다.</li>
            <li>사이트는 유료 서비스를 운영하지 않습니다.</li>
            <li>
              사이트는 운영비 충당을 위해 서비스 화면에 Google AdSense 광고를 게재할 수 있습니다. 광고와 관련하여 수집되는
              정보와 거부 방법은{" "}
              <Link href="/privacy#ads" className="text-primary hover:underline">
                개인정보 처리방침
              </Link>
              에 따릅니다. 광고 내용과 광고주가 제공하는 상품·서비스에 대한 책임은 해당 광고주에게 있습니다.
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="change" title="제8조 (서비스의 변경·중단)">
          <ol className="list-decimal space-y-1 pl-5">
            <li>사이트는 운영상·기술상 필요에 따라 서비스의 전부 또는 일부를 변경할 수 있습니다.</li>
            <li>
              사이트는 설비 점검·장애, 호스팅 업체의 사정 등으로 서비스를 일시 중단할 수 있으며, 서비스를 종료하려면 30일
              전에 사이트에 공지합니다. 서비스를 종료하면 회원정보와 응시 기록은 개인정보 처리방침에 따라 파기합니다.
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="accuracy" title="제9조 (정보의 정확성)">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              시험 일정, 응시료, 합격 기준 등 자격증 정보는 공개된 자료를 정리한 <strong>참고용 정보</strong>이며, 각
              시행기관의 사정에 따라 바뀔 수 있습니다. 원서 접수 등 중요한 결정 전에는 반드시 시행기관의 공식 공고를
              확인하세요.
            </li>
            <li>
              모의고사 점수와 ‘참고 기준’ 충족 여부는 사이트의 연습 문항을 기준으로 계산한 참고 결과이며, 실제 시험의 출제
              범위·문항 수·합격 여부를 보장하거나 예측하지 않습니다.
            </li>
            <li>콘텐츠의 오류를 발견하면 {CONTACT_EMAIL}로 알려 주세요. 확인 후 바로잡습니다.</li>
          </ol>
        </PolicySection>

        <PolicySection id="copyright" title="제10조 (저작권)">
          <ol className="list-decimal space-y-1 pl-5">
            <li>‘AI 작성 문제’로 표시된 문항과 해설, 사이트의 디자인과 구성에 대한 저작권은 사이트 운영자에게 있습니다.</li>
            <li>
              기출·복원 문항은 학습 목적으로 제공하며 그 저작권은 원저작자(시행기관 등)에게 있습니다. 권리자가 게시 중단을
              요청하면 확인 후 지체 없이 삭제합니다.
            </li>
            <li>자격증 명칭과 상표는 각 시행기관·권리자의 소유이며, 사이트는 각 시행기관과 관련이 없습니다.</li>
            <li>
              이용자는 콘텐츠를 개인 학습 목적으로만 이용할 수 있으며, 운영자의 허락 없이 복제·배포·판매하거나 다른
              서비스에 게시할 수 없습니다.
            </li>
            <li>
              사이트는 글꼴 Pretendard(© Kil Hyung-jin,{" "}
              <a href="/fonts/pretendard/OFL.txt" className="text-primary hover:underline">
                SIL Open Font License 1.1
              </a>
              )와 IBM Plex Sans KR, IBM Plex Mono(© IBM Corp.,{" "}
              <a
                href="https://github.com/IBM/plex/blob/master/LICENSE.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                SIL Open Font License 1.1
              </a>
              )를 사용합니다.
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="duties" title="제11조 (이용자의 의무)">
          <p>이용자는 다음 행위를 해서는 안 됩니다.</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>다른 사람의 계정을 무단으로 사용하는 행위</li>
            <li>자동화된 프로그램으로 콘텐츠를 대량 수집하거나 서버에 과도한 부하를 주는 행위</li>
            <li>보안 취약점을 악용하거나 서비스 운영을 방해하는 행위</li>
            <li>제10조를 위반하여 콘텐츠를 무단으로 이용하는 행위</li>
            <li>그 밖에 관계 법령에 위반되는 행위</li>
          </ol>
        </PolicySection>

        <PolicySection id="privacy" title="제12조 (개인정보 보호)">
          <p>
            사이트는 「개인정보 보호법」 등 관계 법령에 따라 이용자의 개인정보를 보호하며, 자세한 내용은{" "}
            <Link href="/privacy" className="text-primary hover:underline">
              개인정보 처리방침
            </Link>
            과{" "}
            <Link href="/cookies" className="text-primary hover:underline">
              쿠키 이용 안내
            </Link>
            에서 확인할 수 있습니다.
          </p>
        </PolicySection>

        <PolicySection id="liability" title="제13조 (책임의 제한)">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              사이트는 무료로 제공하는 서비스와 관련하여, 관계 법령에 특별한 규정이 없는 한 이용자에게 발생한 손해에 대해
              책임을 지지 않습니다. 다만 사이트의 고의 또는 중대한 과실로 인한 손해는 그러하지 않습니다.
            </li>
            <li>
              사이트는 천재지변, 호스팅 업체의 장애 등 사이트가 통제할 수 없는 사유로 서비스를 제공할 수 없는 경우 책임을
              지지 않습니다.
            </li>
            <li>
              사이트는 이용자가 제9조에 따라 공식 공고를 확인하지 않아 생긴 접수 누락 등의 손해에 대해 책임을 지지 않습니다.
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="dispute" title="제14조 (준거법 및 분쟁 해결)">
          <ol className="list-decimal space-y-1 pl-5">
            <li>이 약관과 서비스 이용에 관한 사항은 대한민국 법령에 따릅니다.</li>
            <li>
              서비스 이용과 관련한 문의·불만은 {CONTACT_EMAIL}로 접수하며, 사이트는 성실히 협의하여 해결합니다. 협의로
              해결되지 않은 분쟁은 「민사소송법」에 따른 관할 법원에 제기할 수 있습니다.
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="addenda" title="부칙">
          <p>이 약관은 {EFFECTIVE_DATE}부터 시행합니다.</p>
          <p className="text-muted">
            개정 내용(2026. 11. 23.): 제7조에 광고 게재 조항 추가. 종전 약관은 2026년 10월 30일부터 2026년 11월 22일까지
            적용되었습니다.
          </p>
        </PolicySection>
      </div>
    </article>
  );
}
