"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/certs", label: "자격증" },
  { href: "/schedule", label: "시험일정" },
  { href: "/exams", label: "모의고사" },
  { href: "/guides", label: "가이드" },
];

/** 로그인한 사용자에게만 보이는 메뉴 (비로그인 시 /history 는 로그인 페이지로 보내기만 하므로 숨긴다) */
const USER_LINKS = [{ href: "/history", label: "대시보드" }];
const ADMIN_LINKS = [{ href: "/admin", label: "관리자" }];

export function NavLinks({ isLoggedIn, isAdmin }: { isLoggedIn: boolean; isAdmin: boolean }) {
  const pathname = usePathname();
  const links = [...LINKS, ...(isLoggedIn ? USER_LINKS : []), ...(isAdmin ? ADMIN_LINKS : [])];
  return (
    <nav className="flex flex-1 items-center gap-1 overflow-x-auto text-sm">
      {links.map((l) => {
        const active = pathname === l.href || pathname.startsWith(l.href + "/");
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 font-medium transition ${
              active ? "bg-primary-soft text-primary" : "text-muted hover:text-foreground"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
