import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { NavLinks } from "@/components/nav-links";
import { unstable_rethrow } from "next/navigation";
import { missingDbOnVercel } from "@/db/env";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/login/actions";
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";
import "./pretendard.css";
import { plexMono, plexSans } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Study License · IT 자격증 일정과 모의고사",
    template: "%s · Study License",
  },
  description: SITE_DESCRIPTION,
  alternates: {
    types: { "application/rss+xml": [{ url: "/rss.xml", title: "Study License 시험 일정" }] },
  },
  verification: {
    other: { "naver-site-verification": "d3f906bc278907de6399b5c179bb86f3ef6a63c4" },
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const dbMissing = missingDbOnVercel();
  // 로그인 확인이 실패해도(DB 장애) 사이트 전체가 깨지지 않도록 비로그인으로 표시한다.
  const user = dbMissing
    ? null
    : await getCurrentUser().catch((e) => {
        // cookies() 가 던지는 Next.js 내부 신호(동적 렌더링 감지 등)는 가로채지 않고 그대로 넘긴다.
        unstable_rethrow(e);
        console.error("layout: 로그인 사용자 조회 실패", e);
        return null;
      });
  return (
    <html lang="ko" className={`${plexSans.variable} ${plexMono.variable} h-full antialiased`}>
      <head>
        {/* Google 태그 (GTM-TPZGJWPK) */}
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-TPZGJWPK" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9958039650368551"
          crossOrigin="anonymous"
        />
      </head>
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-20 border-b border-border bg-card/85 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-bold" aria-label={SITE_NAME}>
              <LogoMark className="h-8 w-8 shrink-0" />
              <span className="hidden font-display sm:inline">
                Study <span className="text-primary">License</span>
              </span>
            </Link>
            <NavLinks isLoggedIn={!!user} isAdmin={!!user?.isAdmin} />
            <UserMenu user={user} />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          {dbMissing ? <SetupNotice /> : children}
        </main>
        <footer className="border-t border-border py-6 text-center text-xs text-muted">
          <nav className="mb-3 flex flex-wrap justify-center gap-x-4 gap-y-1">
            <Link href="/about" className="hover:underline">
              사이트 소개
            </Link>
            <Link href="/contact" className="hover:underline">
              문의하기
            </Link>
            <Link href="/guides" className="hover:underline">
              학습 가이드
            </Link>
            <Link href="/privacy" className="font-bold text-primary hover:underline">
              개인정보 처리방침
            </Link>
            <Link href="/terms" className="hover:underline">
              이용약관
            </Link>
            <Link href="/cookies" className="hover:underline">
              쿠키 이용 안내
            </Link>
            <Link href="/schedule" className="hover:underline">
              시험 일정
            </Link>
            <Link href="/certs" className="hover:underline">
              자격증
            </Link>
          </nav>
          <p>시험 일정은 참고용이니 접수 전 시행기관 공고를 확인하세요.</p>
          <p className="mt-1">기출 문항의 저작권은 원저작자에게 있으며, ‘AI 작성 문제’는 AI가 만든 연습 문항입니다.</p>
          <p className="mt-3">© {new Date().getFullYear()} {SITE_NAME}</p>
        </footer>
      </body>
    </html>
  );
}

function SetupNotice() {
  return (
    <div className="card mx-auto max-w-xl p-6 text-sm">
      <h1 className="mb-3 text-lg font-bold">데이터베이스 연결이 필요합니다</h1>
      <ol className="list-decimal space-y-1.5 pl-5 text-muted">
        <li>Vercel 프로젝트의 Storage 탭에서 Neon (Postgres) 데이터베이스를 만들고 이 프로젝트에 연결하세요.</li>
        <li>연결 시 Production·Preview 환경을 모두 선택하세요. DATABASE_URL 환경변수가 자동으로 추가됩니다.</li>
        <li>Settings → Environment Variables 에 관리자 아이디를 ADMIN_USERNAMES 로 추가하세요. (쉼표로 구분)</li>
        <li>Deployments 탭에서 Redeploy 하면 테이블 생성과 초기 데이터 입력이 자동으로 진행됩니다.</li>
      </ol>
    </div>
  );
}

function UserMenu({ user }: { user: Awaited<ReturnType<typeof getCurrentUser>> }) {
  if (!user) {
    return (
      <Link href="/login" className="btn-primary shrink-0 px-3 py-1.5">
        로그인
      </Link>
    );
  }
  return (
    <div className="flex shrink-0 items-center gap-2 text-sm">
      <span className="hidden text-right leading-tight sm:block">
        <span className="block font-semibold">{user.name} 님</span>
        <span className="block text-[0.6875rem] text-muted">
          @{user.username}
          {user.isAdmin && " · 관리자"}
        </span>
      </span>
      <form action={logoutAction}>
        <button className="btn-ghost px-3 py-1.5 text-xs" title="로그아웃">
          로그아웃
        </button>
      </form>
    </div>
  );
}
