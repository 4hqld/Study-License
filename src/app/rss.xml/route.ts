import { missingDbOnVercel } from "@/db/env";
import { fmtRange, scheduleStatus, todayKST } from "@/lib/dates";
import { listSchedulesWithCert } from "@/lib/queries";
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** YYYY-MM-DD (KST 자정) → RFC 822 */
function rfc822(d: string): string {
  return new Date(`${d}T00:00:00+09:00`).toUTCString();
}

/** 시험 일정 RSS: 아직 끝나지 않은 일정을 접수 시작일 순으로 내보낸다. */
export async function GET() {
  const base = siteUrl();
  const today = todayKST();
  // DB 장애 중에는 빈 피드로 응답한다 (500 대신).
  const rows = missingDbOnVercel()
    ? []
    : await listSchedulesWithCert().catch((e) => {
        console.error("rss: 일정 조회 실패", e);
        return [];
      });

  const items = rows
    .filter((r) => scheduleStatus(r.schedule, today) !== "종료")
    .map(({ schedule: s, cert }) => {
      const title = `${cert.name} ${s.year}년 ${s.round}${s.stage !== "단일" ? ` ${s.stage}` : ""} 일정`;
      const link = `${base}/certs/${cert.slug}`;
      const lines = [
        `원서접수: ${fmtRange(s.regStart, s.regEnd)}`,
        `시험일: ${fmtRange(s.examStart, s.examEnd)}`,
        `합격발표: ${fmtRange(s.resultDate, null)}`,
        ...(s.note ? [s.note] : []),
      ];
      const pub = s.regStart ?? s.examStart ?? s.resultDate;
      return [
        "<item>",
        `<title>${esc(title)}</title>`,
        `<link>${esc(link)}</link>`,
        `<guid isPermaLink="false">schedule-${s.id}</guid>`,
        `<category>${esc(cert.field)}</category>`,
        `<description>${esc(lines.join(" / "))}</description>`,
        pub ? `<pubDate>${rfc822(pub)}</pubDate>` : "",
        "</item>",
      ].join("");
    });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(`${SITE_NAME} · IT 자격증 시험 일정`)}</title>
<link>${esc(base)}</link>
<description>${esc(SITE_DESCRIPTION)}</description>
<language>ko</language>
<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
<atom:link href="${esc(`${base}/rss.xml`)}" rel="self" type="application/rss+xml" />
${items.join("\n")}
</channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
