export const SITE_NAME = "Study License";
export const SITE_DESCRIPTION = "IT 자격증 정보, 시험 일정 확인, 모의고사와 오답노트로 공부하는 사이트";
/** 개인정보 보호책임자 연락처 (개인정보처리방침에 표시) */
export const CONTACT_EMAIL = "contact@itcert-study.kr";
/** 개인정보 보호책임자 (성명 또는 직책) */
export const PRIVACY_OFFICER = "Study License 운영자";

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
