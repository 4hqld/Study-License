import Link from "next/link";

/** 개인정보 처리방침·쿠키 안내 페이지에서 쓰는 공통 블록 */

export function PolicySection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20">
      <h2 className="mb-3 text-base font-bold sm:text-lg">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function PolicyTable({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
        <thead>
          <tr className="border-y border-border bg-primary-soft/60 text-foreground">
            {head.map((h) => (
              <th key={h} className="px-3 py-2 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border align-top">
              {r.map((c, j) => (
                <td key={j} className="px-3 py-2">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 목차: 항목을 누르면 해당 조항으로 이동 */
export function PolicyToc({ items }: { items: { id: string; title: string }[] }) {
  return (
    <nav aria-label="목차" className="rounded-xl border border-border bg-background p-4">
      <p className="mb-2 text-sm font-bold">목차</p>
      <ol className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        {items.map((it) => (
          <li key={it.id}>
            <Link href={`#${it.id}`} className="text-muted hover:text-primary hover:underline">
              {it.title}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** 브라우저별 쿠키 차단 방법 (개인정보 처리방침 작성지침 부록 6·7) */
export function CookieBlockGuide() {
  const rows: [string, string][] = [
    ["크롬(Chrome, PC)", "오른쪽 위 ‘⋮’ → 설정 → 개인 정보 보호 및 보안 → 서드 파티 쿠키 / 인터넷 사용 기록 삭제"],
    ["엣지(Edge, PC)", "오른쪽 위 ‘…’ → 설정 → 개인 정보, 검색 및 서비스 → 쿠키 → 모든 쿠키 및 사이트 데이터 보기 → 모두 제거"],
    ["크롬(Chrome, 모바일)", "오른쪽 위 ‘⋮’ → 설정 → 사이트 설정 → 서드 파티 쿠키, 또는 ‘⋮’ → 새 시크릿 탭"],
    ["사파리(Safari, iPhone)", "기기 설정 → 앱 → Safari → 고급 → 모든 쿠키 차단"],
    ["삼성 인터넷", "아래쪽 ‘탭’ 아이콘 → 비밀 모드 켜기 → 시작"],
  ];
  return (
    <PolicyTable head={["브라우저", "설정 방법"]} rows={rows.map(([b, how]) => [<strong key="b">{b}</strong>, how])} />
  );
}
