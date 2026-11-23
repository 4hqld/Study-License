export const SITE_NAME = "Study License";
export const SITE_DESCRIPTION = "IT 자격증 정보, 시험 일정 확인, 모의고사와 오답노트로 공부하는 사이트";
/** 개인정보 보호책임자 연락처 (개인정보처리방침에 표시) */
export const CONTACT_EMAIL = "contact@itcert-study.kr";
/** 개인정보 보호책임자 (성명 또는 직책) */
export const PRIVACY_OFFICER = "Study License 운영자";

/**
 * 정해진 회차 없이 원하는 날짜에 예약해 응시하는 자격증 (slug → 응시 방법 안내).
 * 일정 테이블이 비어 있을 때 "등록된 일정이 없습니다" 대신 이 안내를 보여 준다.
 */
export const ALWAYS_OPEN_CERTS: Record<string, string> = {
  ccna: "Pearson VUE 시험장 또는 온라인 감독(OnVUE)으로 원하는 날짜·시간에 예약해 응시합니다.",
  "aws-saa": "Pearson VUE 시험장 또는 온라인 감독으로 원하는 날짜·시간에 예약해 응시합니다.",
  "vcp-vvf-admin": "Pearson VUE 시험장 또는 온라인 감독으로 원하는 날짜·시간에 예약해 응시합니다.",
  aice: "온라인으로 응시하며, 공식 사이트에서 열려 있는 시험일 중 원하는 날짜를 골라 접수합니다.",
  "computer-specialist-1": "대한상공회의소 상시 검정으로, 지역 상공회의소 시험장의 일정 중 원하는 날짜를 골라 접수합니다.",
};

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
