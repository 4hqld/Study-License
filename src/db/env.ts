/**
 * Postgres 접속 문자열을 찾는다.
 * Vercel Marketplace(Neon) 연결 시 환경변수 이름이 설정(접두사)에 따라 달라질 수 있어
 * 대표적인 이름들과 "<PREFIX>_DATABASE_URL" / "<PREFIX>_POSTGRES_URL" 형태를 모두 확인한다.
 */
const KNOWN = ["DATABASE_URL", "POSTGRES_URL", "DATABASE_URL_UNPOOLED", "POSTGRES_URL_NON_POOLING", "NEON_DATABASE_URL"];

export function databaseUrl(): string | undefined {
  for (const k of KNOWN) {
    const v = process.env[k];
    if (v) return v;
  }
  for (const [k, v] of Object.entries(process.env)) {
    if (v && /_(DATABASE_URL|POSTGRES_URL)$/.test(k) && v.startsWith("postgres")) return v;
  }
  return undefined;
}

/** Vercel 에서 실행 중인데 DB 가 연결되지 않은 상태 */
export function missingDbOnVercel(): boolean {
  return !!process.env.VERCEL && !databaseUrl();
}

export const MISSING_DB_MESSAGE =
  "DATABASE_URL 이 설정되지 않았습니다. Vercel 프로젝트 Storage 탭에서 Neon Postgres 를 연결한 뒤 다시 배포(Redeploy)하세요.";
