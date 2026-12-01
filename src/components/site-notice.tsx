"use client";

import { useState } from "react";
import Link from "next/link";
import { NOTICE_COOKIE, type SiteNotice } from "@/lib/notice";

/**
 * 홈 상단 공지 배너. 닫으면 쿠키에 공지 id 를 1일간 저장해 그동안 보이지 않는다 (다음 날 다시 표시).
 * 서버(page.tsx)가 쿠키를 읽어 닫은 공지는 처음부터 그리지 않으므로 깜빡임이 없다.
 */
export function SiteNoticeBanner({ notice }: { notice: SiteNotice }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  function dismiss() {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${NOTICE_COOKIE}=${encodeURIComponent(notice.id)}; Max-Age=86400; Path=/; SameSite=Lax${secure}`;
    setOpen(false);
  }

  return (
    <aside
      aria-label="공지"
      className="card flex items-start gap-3 border-amber-300 bg-amber-50 p-4 text-sm dark:border-amber-700 dark:bg-amber-950/40"
    >
      <span aria-hidden className="mt-0.5 text-base leading-none">
        📢
      </span>
      <p className="flex-1 leading-relaxed">
        <strong className="font-semibold">{notice.title}</strong>
        <span className="text-muted"> · {notice.text}</span>{" "}
        <Link href={notice.href} className="whitespace-nowrap font-semibold text-primary hover:underline">
          {notice.linkLabel} →
        </Link>
      </p>
      <button
        type="button"
        onClick={dismiss}
        aria-label="공지 닫기"
        className="-m-1 shrink-0 rounded-lg p-1 text-muted transition hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
          <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </aside>
  );
}
