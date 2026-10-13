import "server-only";
import { createDb, type DB } from "./client";

// 개발 모드 HMR 시 커넥션이 중복 생성되지 않도록 전역에 캐시
const g = globalThis as unknown as { __db?: Promise<DB> };

export function getDb(): Promise<DB> {
  if (!g.__db) g.__db = createDb();
  return g.__db;
}
