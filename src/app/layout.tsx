import type { Metadata } from "next";
import Link from "next/link";
import { NavLinks } from "@/components/nav-links";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Study License · IT 자격증 일정과 모의고사",
    template: "%s · Study License",
  },
  description: "IT 자격증 정보, 시험 일정 확인, 모의고사와 오답노트로 공부하는 사이트",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-20 border-b border-border bg-card/85 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-bold">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-sm text-white dark:text-zinc-950">
                SL
              </span>
              <span className="hidden sm:inline">Study License</span>
            </Link>
            <NavLinks />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-border py-6 text-center text-xs text-muted">
          <p>시험 일정은 참고용입니다. 접수 전 반드시 각 시행기관 공식 공고를 확인하세요.</p>
          <p className="mt-1">모의고사 문항은 학습용으로 새로 작성한 연습 문제이며 실제 기출문제가 아닙니다.</p>
        </footer>
      </body>
    </html>
  );
}
