import type { Metadata } from "next";
import Link from "next/link";
import { CookieBlockGuide, PolicySection, PolicyTable, PolicyToc } from "@/components/policy";
import { CONTACT_EMAIL, PRIVACY_OFFICER, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "개인정보 처리방침",
  description: `${SITE_NAME}의 개인정보 수집·이용, 보유 기간, 위탁·국외 이전, 쿠키·광고(행태정보)와 이용자 권리 행사 방법 안내`,
};

// 개인정보보호위원회 「개인정보 처리방침 작성지침」(2026.4.)에 따라 작성
const EFFECTIVE_DATE = "2026년 11월 23일";

/** 이전 버전 (작성지침 Ⅲ-24: 이전 버전과 적용 기간을 함께 공개) */
const PREVIOUS_VERSIONS = [
  { href: "/privacy/2026-10-30", period: "2026. 10. 30. ~ 2026. 11. 22." },
  { href: "/privacy/2026-10-26", period: "2026. 10. 26. ~ 2026. 10. 29." },
];

/** 처리 위탁 및 국외 이전 (수탁자의 실제 서버 리전에 맞게 유지) */
const PROCESSORS = [
  {
    name: "Vercel Inc.",
    contact: "privacy@vercel.com",
    task: "웹사이트 호스팅 및 서버 운영",
    items: "서비스 이용 과정의 모든 요청 정보(회원정보, 응시 기록, 쿠키, 접속 IP·브라우저 정보)",
    country: "미국",
  },
  {
    name: "Neon Inc.",
    contact: "privacy@neon.tech",
    task: "데이터베이스 운영 및 데이터 저장",
    items: "회원정보(아이디, 이름, 암호화된 비밀번호), 응시 기록, 로그인 세션 정보",
    country: "미국",
  },
];

const TOC = [
  { id: "purpose", title: "1. 개인정보의 처리 목적" },
  { id: "items", title: "2. 처리하는 개인정보의 항목" },
  { id: "children", title: "3. 14세 미만 아동의 개인정보" },
  { id: "retention", title: "4. 개인정보의 처리 및 보유 기간" },
  { id: "destruction", title: "5. 개인정보의 파기 절차 및 방법" },
  { id: "provision", title: "6. 개인정보의 제3자 제공" },
  { id: "outsourcing", title: "7. 처리 위탁 및 국외 이전" },
  { id: "security", title: "8. 개인정보의 안전성 확보조치" },
  { id: "cookies", title: "9. 쿠키(자동 수집 장치)의 설치·운영 및 거부" },
  { id: "ads", title: "10. 광고 게재와 행태정보" },
  { id: "rights", title: "11. 정보주체의 권리·의무 및 행사방법" },
  { id: "not-applicable", title: "12. 처리하지 않는 사항" },
  { id: "officer", title: "13. 개인정보 보호책임자" },
  { id: "remedy", title: "14. 권익침해 구제방법" },
  { id: "changes", title: "15. 개인정보 처리방침의 변경" },
];

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">{SITE_NAME} 개인정보 처리방침</h1>
      <p className="mt-1 text-sm text-muted">시행일: {EFFECTIVE_DATE}</p>

      <div className="card mt-6 space-y-10 p-6 text-sm leading-relaxed sm:p-8">
        <p>
          {SITE_NAME}(이하 ‘사이트’)는 정보주체의 자유와 권리 보호를 위해 「개인정보 보호법」 및 관계 법령이 정한 바를
          준수하여, 적법하게 개인정보를 처리하고 안전하게 관리하고 있습니다. 이에 「개인정보 보호법」 제30조에 따라
          정보주체에게 개인정보의 처리와 보호에 관한 절차 및 기준을 안내하고, 이와 관련한 고충을 신속하고 원활하게
          처리할 수 있도록 다음과 같이 개인정보 처리방침을 수립·공개합니다.
        </p>

        <Summary />
        <PolicyToc items={TOC} />

        <PolicySection id="purpose" title="1. 개인정보의 처리 목적">
          <p>
            사이트는 다음의 목적을 위하여 개인정보를 처리합니다. 처리하고 있는 개인정보는 다음의 목적 외의 용도로는
            이용되지 않으며, 이용 목적이 변경되는 경우에는 「개인정보 보호법」 제18조에 따라 별도의 동의를 받는 등 필요한
            조치를 이행합니다.
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <strong>회원 가입 및 관리</strong>: 회원 가입 의사 확인, 회원 식별·로그인 상태 유지, 회원자격 유지·관리,
              관리자 권한 부여, 고충 처리
            </li>
            <li>
              <strong>학습 서비스 제공</strong>: 필기·실기 모의고사 채점, 응시 기록·오답노트·자격증별 진도율 제공
            </li>
            <li>
              <strong>서비스 운영 및 보안</strong>: 서비스 부정 이용 방지, 장애 대응
            </li>
            <li>
              <strong>광고 게재</strong>: 사이트 운영비 충당을 위한 Google AdSense 광고 게재 (광고 사업자가 직접 수집하는
              정보는{" "}
              <a href="#ads" className="text-primary hover:underline">
                10. 광고 게재와 행태정보
              </a>
              참고)
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="items" title="2. 처리하는 개인정보의 항목">
          <p>
            사이트는 서비스 제공에 필요한 최소한의 개인정보만 처리합니다. 아래 개인정보는 모두 회원 서비스 이용계약의 이행을
            위해 정보주체의 별도 동의 없이 처리하며, 정보주체의 동의를 받아 처리하는 개인정보는 없습니다.
          </p>
          <PolicyTable
            head={["법적 근거", "구분", "처리 항목", "보유 기간"]}
            rows={[
              [
                <LegalBasis key="b" />,
                "회원 가입 및 관리",
                "아이디, 이름(닉네임), 비밀번호(복원할 수 없도록 일방향 암호화하여 저장)",
                "회원 탈퇴 시까지",
              ],
              [
                <LegalBasis key="b" />,
                "학습 서비스 제공",
                "모의고사 응시 기록(자격증, 필기·실기 구분, 문항별 답안, 정답 수, 점수, 소요 시간, 응시 일시)",
                "회원 탈퇴 시까지",
              ],
              [
                <LegalBasis key="b" />,
                "로그인 상태 유지",
                "로그인 세션 정보(세션 토큰의 해시값, 만료 일시)",
                "로그아웃 또는 발급 후 30일",
              ],
            ]}
          />
          <p>
            <strong>서비스 이용 과정에서 자동으로 생성되는 정보</strong>: 사이트에 접속하면 웹 호스팅 서버에 접속 IP 주소,
            브라우저 종류, 접속 일시, 요청한 페이지 주소가 접속 기록으로 남을 수 있으며, 이는 장애 대응과 부정 이용 방지에만
            쓰이고 호스팅 업체의 로그 보관 정책에 따라 자동 삭제됩니다.
          </p>
          <p className="text-muted">
            사이트는 이메일, 전화번호, 주소 등 연락처와 주민등록번호 등 고유식별정보, 민감정보를 수집하지 않습니다. 회원
            가입 시 이름(닉네임) 칸에는 실명 대신 닉네임을 입력해도 됩니다.
          </p>
        </PolicySection>

        <PolicySection id="children" title="3. 14세 미만 아동의 개인정보 처리에 관한 사항">
          <p>
            사이트는 법정대리인 동의 절차를 운영하지 않으므로 만 14세 미만 아동의 개인정보를 처리하지 않습니다. 회원 가입
            시 만 14세 이상임을 확인하며, 만 14세 미만 아동이 가입한 사실을 알게 된 경우 해당 계정과 기록을 지체 없이
            파기합니다.
          </p>
        </PolicySection>

        <PolicySection id="retention" title="4. 개인정보의 처리 및 보유 기간">
          <p>
            사이트는 서비스 이용계약 이행에 필요한 기간 동안만 개인정보를 처리·보유합니다. 각 항목의 보유 기간은 다음과
            같습니다.
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>회원정보 및 모의고사 응시 기록: 회원 탈퇴 시까지</li>
            <li>로그인 세션 정보: 로그아웃하는 즉시, 또는 발급 후 30일이 지나면 삭제</li>
          </ol>
          <p>
            다만, 관계 법령 위반에 따른 수사·조사 등이 진행 중인 경우에는 해당 수사·조사가 끝날 때까지 보유합니다. 사이트는
            유료 서비스를 운영하지 않아 다른 법령에 따라 별도로 보존하는 개인정보는 없습니다.
          </p>
        </PolicySection>

        <PolicySection id="destruction" title="5. 개인정보의 파기 절차 및 방법">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <strong>파기 사유</strong>: 보유 기간이 지나거나 회원 탈퇴 등으로 처리 목적이 달성되어 개인정보가 불필요하게
              되면 지체 없이 파기합니다.
            </li>
            <li>
              <strong>파기 절차</strong>: 회원이 대시보드에서 직접 탈퇴하면 즉시 자동으로 파기되며, 그 밖의 경우에는
              개인정보 보호책임자가 파기 대상을 확인한 후 파기합니다. 회원정보를 삭제하면 해당 회원의 응시 기록과 로그인
              세션 정보도 함께 삭제됩니다.
            </li>
            <li>
              <strong>파기 방법</strong>: 전자적 파일 형태의 개인정보는 데이터베이스에서 기록을 재생할 수 없도록 삭제합니다.
              종이 문서로 개인정보를 처리하지 않습니다.
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="provision" title="6. 개인정보의 제3자 제공에 관한 사항">
          <p>
            사이트는 정보주체의 개인정보를 제3자에게 제공하지 않습니다. 다만 「개인정보 보호법」 제18조제2항에 따라 법률에
            특별한 규정이 있는 경우(예: 수사기관이 「형사소송법」 제215조에 따른 영장으로 요청하는 경우)에는 요청 범위의
            정보를 제공할 수 있습니다.
          </p>
        </PolicySection>

        <PolicySection id="outsourcing" title="7. 개인정보 처리업무의 위탁 및 국외 이전">
          <p>
            사이트는 서비스 운영을 위해 다음과 같이 개인정보 처리업무를 국외 업체에 위탁하고 있으며, 이에 따라 개인정보가
            국외로 이전(처리위탁·보관)됩니다. 「개인정보 보호법」 제28조의8제2항에 따라 다음과 같이 안내합니다.
          </p>
          <PolicyTable
            head={["이전받는 자(수탁자)", "위탁 업무", "이전 항목", "이전 국가"]}
            rows={PROCESSORS.map((p) => [
              <span key="n">
                <strong>{p.name}</strong>
                <br />
                <span className="text-muted">{p.contact}</span>
              </span>,
              p.task,
              p.items,
              p.country,
            ])}
          />
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>국외 이전의 법적 근거</strong>: 「개인정보 보호법」 제28조의8제1항제3호(정보주체와의 계약 이행을 위한
              처리위탁·보관으로서 개인정보 처리방침에 공개한 경우)
            </li>
            <li>
              <strong>이전 시기 및 방법</strong>: 서비스 이용 시점에 정보통신망을 통해 암호화(TLS)하여 전송
            </li>
            <li>
              <strong>이용 목적 및 보유·이용 기간</strong>: 위 위탁 업무 수행을 위해 이용하며, 회원 탈퇴 또는 위탁 계약
              종료 시까지 보유
            </li>
            <li>
              <strong>국외 이전을 거부하는 방법·절차 및 거부의 효과</strong>: 국외 서버 없이는 서비스를 제공할 수 없으므로
              이전을 거부하면 회원 서비스를 이용할 수 없습니다. 이전을 원하지 않으면 회원 가입을 하지 않거나,{" "}
              <Link href="/history#account" className="text-primary hover:underline">
                대시보드
              </Link>
              에서 직접 회원 탈퇴할 수 있습니다. 로그인하지 않고도 자격증 정보와 시험 일정은 이용할 수 있습니다.
            </li>
          </ul>
          <p>
            사이트는 수탁자가 위탁 업무 수행 목적 외로 개인정보를 처리하지 않도록 수탁자의 이용약관·데이터 처리 부속서(DPA)를
            통해 기술적·관리적 보호조치와 재위탁 제한 등을 확인하고 있으며, 수탁자나 위탁 업무가 바뀌면 지체 없이 이
            개인정보 처리방침을 통해 공개합니다.
          </p>
        </PolicySection>

        <PolicySection id="security" title="8. 개인정보의 안전성 확보조치에 관한 사항">
          <p>사이트는 개인정보의 안전성 확보를 위해 다음과 같은 조치를 하고 있습니다.</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <strong>관리적 조치</strong>: 개인정보 취급자를 운영자로 최소화, 관리자 권한을 지정된 계정에만 부여
            </li>
            <li>
              <strong>기술적 조치</strong>: 비밀번호의 일방향 암호화(scrypt) 저장, 로그인 세션 토큰의 해시값만 저장, 전
              구간 HTTPS 암호화 통신, 스크립트에서 읽을 수 없는(HttpOnly·SameSite) 로그인 쿠키 사용, 데이터베이스 접근 인증
              및 접근 통제
            </li>
            <li>
              <strong>물리적 조치</strong>: 출입이 통제되는 수탁자(클라우드 업체)의 데이터센터에 개인정보를 보관
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="cookies" title="9. 쿠키(개인정보 자동 수집 장치)의 설치·운영 및 거부에 관한 사항">
          <p>
            쿠키는 웹사이트를 운영하는 서버가 이용자의 브라우저에 보내는 작은 정보로, 이용자의 컴퓨터나 모바일 기기에
            저장되었다가 사이트에 접속할 때 서버로 자동 전송됩니다. 사이트가 직접 설치하는 쿠키는{" "}
            <strong>로그인 상태를 유지하기 위한 필수 쿠키(<code>sl_session</code>)</strong>뿐입니다. 이와 별도로, 사이트에
            게재되는 Google 광고를 위해 Google이 광고 쿠키(제3자 쿠키)를 설치할 수 있습니다(
            <a href="#ads" className="text-primary hover:underline">
              10. 광고 게재와 행태정보
            </a>
            ).
          </p>
          <p>
            <strong>사이트는 Google 애널리틱스로 방문 기록을 모읍니다.</strong> Google이 이 정보를 수집·처리하는 방식은{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites?hl=ko"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              파트너 사이트에서 Google이 데이터를 사용하는 방식
            </a>
            에서 확인할 수 있습니다.
          </p>
          <p>
            이용자는 브라우저 설정에서 쿠키 저장을 거부할 수 있습니다. 다만 쿠키를 모두 거부하면 로그인이 필요한 모의고사
            응시 기록·오답노트 기능을 이용할 수 없습니다. 제3자 쿠키만 차단하면 로그인 기능은 그대로 이용하면서 광고 쿠키를
            거부할 수 있습니다.
          </p>
          <CookieBlockGuide />
          <p>
            사용하는 쿠키의 이름·유효기간 등 자세한 내용은{" "}
            <Link href="/cookies" className="font-semibold text-primary hover:underline">
              쿠키 이용 안내
            </Link>
            에서 확인할 수 있습니다.
          </p>
        </PolicySection>

        <PolicySection id="ads" title="10. 광고 게재와 행태정보의 수집·이용 및 거부에 관한 사항">
          <p>
            사이트는 서버 운영비를 충당하기 위해 Google LLC의 광고 서비스인 <strong>Google AdSense</strong>를 이용해 광고를
            게재합니다. Google을 포함한 제3자 광고 사업자는 쿠키를 사용하여 이용자가 이 사이트나 다른 웹사이트를 방문한
            기록을 바탕으로 광고를 게재합니다. 이 정보는 Google이 광고 스크립트와 쿠키를 통해 직접 수집하며, 사이트는 회원의
            아이디·이름·응시 기록 등 회원정보를 Google에 제공하지 않습니다.
          </p>
          <PolicyTable
            head={["구분", "내용"]}
            rows={[
              [<strong key="k">행태정보를 수집·처리하는 자</strong>, "Google LLC (미국)"],
              [
                <strong key="k">수집하는 행태정보</strong>,
                "사이트 방문 기록(방문한 페이지·일시), 광고 노출·클릭 기록, 쿠키 및 광고 식별자, IP 주소, 브라우저·기기 정보",
              ],
              [<strong key="k">수집 방법</strong>, "이용자가 광고가 게재된 페이지에 접속할 때 광고 스크립트와 쿠키를 통해 자동 수집"],
              [
                <strong key="k">수집·이용 목적</strong>,
                "광고 게재, 이용자의 관심사에 맞춘 광고 제공, 광고 노출·클릭 횟수 측정, 부정 클릭 방지",
              ],
              [<strong key="k">보유·이용 기간</strong>, "Google의 개인정보처리방침 및 쿠키 정책에 따름"],
            ]}
          />
          <p>
            Google이 광고에서 정보를 이용하는 방식은{" "}
            <a
              href="https://policies.google.com/technologies/ads?hl=ko"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Google 광고 정책
            </a>
            과{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites?hl=ko"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              파트너 사이트에서 Google이 데이터를 사용하는 방식
            </a>
            에서 확인할 수 있습니다.
          </p>
          <p>
            <strong>맞춤형 광고를 거부하는 방법</strong>: 이용자는{" "}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Google 광고 설정
            </a>
            에서 맞춤 광고를 끌 수 있으며, 브라우저 설정에서 제3자 쿠키를 차단하거나 모바일 기기의 광고 식별자 설정(Android
            ‘광고 ID 삭제’, iOS ‘앱 추적 요청 허용’ 끄기)을 바꿀 수 있습니다. 맞춤형 광고를 거부해도 광고는 표시될 수
            있으나, 방문 기록에 기반하지 않은 일반 광고가 표시됩니다.
          </p>
          <p className="text-muted">
            사이트는 건강, 정치적 성향 등 민감한 행태정보를 수집하도록 허용하지 않으며, 만 14세 미만 아동을 주 이용 대상으로
            하지 않습니다. 광고와 관련한 문의는 개인정보 보호책임자({CONTACT_EMAIL})에게 하거나, Google에 직접 할 수
            있습니다.
          </p>
        </PolicySection>

        <PolicySection id="rights" title="11. 정보주체와 법정대리인의 권리·의무 및 행사방법">
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              정보주체는 사이트에 대해 언제든지 개인정보 열람·정정·삭제(회원 탈퇴)·처리정지 요구 등의 권리를 행사할 수
              있습니다.
            </li>
            <li>
              모의고사 응시 기록은 로그인 후{" "}
              <Link href="/history" className="text-primary hover:underline">
                대시보드
              </Link>{" "}
              메뉴에서 직접 열람할 수 있고, 같은 화면 아래의{" "}
              <Link href="/history#account" className="text-primary hover:underline">
                계정 관리 → 회원 탈퇴
              </Link>
              에서 비밀번호를 확인한 뒤 회원정보와 응시 기록을 즉시 삭제할 수 있습니다. 그 밖의 권리 행사는 가입한 아이디를
              적어{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
                {CONTACT_EMAIL}
              </a>
              로 요청하면 됩니다(「개인정보 보호법 시행령」 제41조제1항에 따라 서면·전자우편 등으로 요청 가능).
            </li>
            <li>
              권리 행사는 법정대리인이나 위임을 받은 자 등 대리인을 통해서도 할 수 있으며, 이 경우 「개인정보 처리 방법에
              관한 고시」 별지 제11호 서식에 따른 위임장을 제출해야 합니다.
            </li>
            <li>
              사이트는 요청한 사람이 본인이거나 정당한 대리인인지 확인합니다. 회원 본인 확인을 위해 가입한 아이디와
              이름(닉네임)을 확인하며, 요청을 받은 날부터 10일 이내에 조치 결과를 알려 드립니다.
            </li>
            <li>
              개인정보 열람 및 처리정지 요구는 「개인정보 보호법」 제35조제4항, 제37조제2항에 따라 제한될 수 있습니다.
            </li>
            <li>
              정보주체는 자신 또는 타인의 개인정보를 침해하지 않도록 계정 비밀번호를 안전하게 관리해야 합니다.
            </li>
          </ol>
        </PolicySection>

        <PolicySection id="not-applicable" title="12. 처리하지 않는 사항">
          <p>사이트는 현재 다음에 해당하는 개인정보 처리를 하지 않습니다. 이를 시작하게 되면 이 처리방침을 변경하여 미리 알립니다.</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>당초 수집 목적과 관련된 범위에서의 추가적인 이용·제공</li>
            <li>민감정보 처리 및 공개, 가명정보 처리</li>
            <li>자동화된 결정(완전히 자동화된 시스템에 의한 결정)</li>
            <li>고정형·이동형 영상정보처리기기 운영</li>
          </ul>
          <p className="text-muted">
            모의고사 자동 채점은 정답 대조 결과를 학습 참고용으로 보여 주는 기능으로, 정보주체의 권리·의무에 영향을 미치는
            자동화된 결정에 해당하지 않습니다.
          </p>
        </PolicySection>

        <PolicySection id="officer" title="13. 개인정보 보호책임자 및 고충처리 담당">
          <p>
            사이트는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보 처리와 관련한 정보주체의 불만 처리 및 피해
            구제를 위하여 아래와 같이 개인정보 보호책임자를 지정하고 있습니다. 개인정보 열람 등 권리 행사, 문의, 불만 처리도
            같은 곳에서 접수합니다.
          </p>
          <div className="rounded-xl border border-border bg-background p-4">
            <p>
              <strong>개인정보 보호책임자</strong>: {PRIVACY_OFFICER}
            </p>
            <p>
              <strong>연락처</strong>:{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
          <p>사이트는 정보주체의 문의에 대해 지체 없이 답변하고 처리합니다.</p>
        </PolicySection>

        <PolicySection id="remedy" title="14. 정보주체의 권익침해에 대한 구제방법">
          <p>
            정보주체는 개인정보 침해로 인한 분쟁 해결, 상담 등 피해 구제를 받고자 하는 경우 아래 기관에 신고·상담을 신청할 수
            있습니다.
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>개인정보 분쟁조정위원회: (국번없이) 1833-6972 (www.kopico.go.kr)</li>
            <li>개인정보침해 신고센터: (국번없이) 118 (privacy.kisa.or.kr)</li>
            <li>대검찰청: (국번없이) 1301 (www.spo.go.kr)</li>
            <li>경찰청: (국번없이) 182 (ecrm.police.go.kr)</li>
          </ol>
        </PolicySection>

        <PolicySection id="changes" title="15. 개인정보 처리방침의 변경">
          <ol className="list-decimal space-y-1 pl-5">
            <li>이 개인정보 처리방침은 {EFFECTIVE_DATE}부터 적용됩니다.</li>
            <li>
              이번 개정의 주요 내용: Google 애널리틱스를 이용한 방문 기록 수집 안내 추가, Google AdSense 광고 게재에 따라
              처리 목적에 ‘광고 게재’ 추가, ‘10. 광고 게재와
              행태정보의 수집·이용 및 거부에 관한 사항’ 신설, 쿠키 조항에 광고 쿠키(제3자 쿠키) 안내 추가, ‘처리하지 않는
              사항’에서 제3자의 행태정보 수집 허용 항목 삭제
            </li>
            <li>
              이전의 개인정보 처리방침은 아래에서 확인할 수 있습니다.
              <ul className="mt-1 list-disc pl-5">
                {PREVIOUS_VERSIONS.map((v) => (
                  <li key={v.href}>
                    <Link href={v.href} className="text-primary hover:underline">
                      {v.period} 적용
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          </ol>
        </PolicySection>
      </div>
    </article>
  );
}

function LegalBasis() {
  return (
    <span>
      「개인정보 보호법」
      <br />
      제15조제1항제4호
      <br />
      <span className="text-muted">(계약 체결·이행)</span>
    </span>
  );
}

/** 주요 개인정보 처리 표시(라벨링): 작성지침 Ⅴ — 핵심 사항 요약 */
function Summary() {
  const cards: { label: string; body: React.ReactNode; href: string }[] = [
    { label: "수집하는 개인정보", body: "아이디, 이름(닉네임), 비밀번호, 응시 기록", href: "#items" },
    { label: "처리 목적", body: "회원 관리, 모의고사·오답노트 제공", href: "#purpose" },
    { label: "보유 기간", body: "회원 탈퇴 시 즉시 파기 (대시보드에서 직접 탈퇴)", href: "#retention" },
    { label: "제3자 제공", body: "제공하지 않음", href: "#provision" },
    { label: "처리 위탁·국외 이전", body: "Vercel, Neon (미국) 2개 업체", href: "#outsourcing" },
    { label: "쿠키·광고", body: "로그인 유지용 필수 쿠키, Google 광고·애널리틱스 쿠키(거부 가능)", href: "#cookies" },
    { label: "민감정보·고유식별정보", body: "수집하지 않음", href: "#items" },
    { label: "고충 처리", body: CONTACT_EMAIL, href: "#officer" },
  ];
  return (
    <section aria-labelledby="summary-title" className="rounded-2xl bg-primary-soft/60 p-5">
      <h2 id="summary-title" className="mb-3 text-base font-bold">
        주요 개인정보 처리 표시
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <li key={c.label}>
            <a href={c.href} className="block h-full rounded-xl border border-border bg-card p-3 hover:border-primary">
              <span className="block text-xs font-semibold text-primary">{c.label}</span>
              <span className="mt-1 block break-words">{c.body}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">
        위 내용은 개인정보 처리방침의 주요 내용을 알기 쉽게 요약한 것입니다. 자세한 사항은 아래 본문을 확인하세요.
      </p>
    </section>
  );
}
