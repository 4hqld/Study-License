import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import { databaseUrl, MISSING_DB_MESSAGE } from "./env";

export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;

/**
 * DATABASE_URL 이 있으면 Neon(Vercel Marketplace Postgres) 서버리스 드라이버를,
 * 없으면 로컬 개발용 PGlite(임베디드 Postgres, ./.pglite 폴더)를 사용한다.
 */
export async function createDb(): Promise<DB> {
  const url = databaseUrl();
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const { drizzle } = await import("drizzle-orm/neon-http");
    return drizzle(neon(url), { schema }) as unknown as DB;
  }
  if (process.env.VERCEL) {
    throw new Error(MISSING_DB_MESSAGE);
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const client = new PGlite(process.env.PGLITE_DIR ?? "./.pglite");
  return drizzle(client, { schema }) as unknown as DB;
}
