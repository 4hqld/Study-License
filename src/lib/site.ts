export const SITE_NAME = "Study License";
export const SITE_DESCRIPTION = "IT 자격증 정보, 시험 일정 확인, 모의고사와 오답노트로 공부하는 사이트";

/**
 * 절대 URL 이 필요한 곳(sitemap, RSS, metadataBase)에서 쓰는 사이트 주소.
 * NEXT_PUBLIC_SITE_URL 을 우선하고, 없으면 Vercel 이 주입하는 프로덕션 도메인을 사용한다.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
