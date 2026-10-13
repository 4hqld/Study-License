import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;

/**
 * DATABASE_URL 이 있으면 Neon(Vercel Marketplace Postgres) 서버리스 드라이버를,
 * 없으면 로컬 개발용 PGlite(임베디드 Postgres, ./.pglite 폴더)를 사용한다.
 */
export async function createDb(): Promise<DB> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const { drizzle } = await import("drizzle-orm/neon-http");
    return drizzle(neon(url), { schema }) as unknown as DB;
  }
  if (process.env.VERCEL) {
    throw new Error(
      "DATABASE_URL 이 설정되지 않았습니다. Vercel 프로젝트 Storage 탭에서 Neon Postgres를 연결하세요.",
    );
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const client = new PGlite(process.env.PGLITE_DIR ?? "./.pglite");
  return drizzle(client, { schema }) as unknown as DB;
}
