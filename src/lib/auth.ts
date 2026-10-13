import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { and, eq, gt, isNull, lt } from "drizzle-orm";
import { getDb } from "@/db";
import { attempts, sessions, users, type User } from "@/db/schema";

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, keylen: number) => Promise<Buffer>;

const SESSION_COOKIE = "sl_session";
const LEGACY_CLIENT_COOKIE = "sl_cid";
const SESSION_DAYS = 30;

export type CurrentUser = Pick<User, "id" | "username" | "name" | "role"> & { isAdmin: boolean };

/* ---------- 비밀번호 ---------- */

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, saltB64, hashB64] = stored.split("$");
  if (algo !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = await scryptAsync(password, Buffer.from(saltB64, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}

/* ---------- 관리자 ---------- */

/** 환경변수 ADMIN_USERNAMES (쉼표 구분) 에 포함된 아이디는 관리자 */
function adminUsernames(): string[] {
  return (process.env.ADMIN_USERNAMES ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function roleFor(username: string, current = "user"): string {
  return adminUsernames().includes(username.toLowerCase()) ? "admin" : current;
}

/* ---------- 세션 ---------- */

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Server Action 에서만 호출 (쿠키 설정) */
export async function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  const db = await getDb();
  await db.insert(sessions).values({ id: hashToken(token), userId, expiresAt });
  // 만료된 세션 정리
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  }
  store.delete(SESSION_COOKIE);
}

/** 현재 로그인 사용자 (요청 단위로 캐시) */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [row] = await db
    .select({ id: users.id, username: users.username, name: users.name, role: users.role })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.id, hashToken(token)), gt(sessions.expiresAt, new Date())));
  if (!row) return null;
  return { ...row, isAdmin: roleFor(row.username, row.role) === "admin" };
});

/** 로그인 필요 페이지: 미로그인 시 로그인 페이지로 이동 */
export async function requireUser(next: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user?.isAdmin) throw new Error("관리자 권한이 필요합니다.");
  return user;
}

/**
 * 로그인 도입 전 브라우저 쿠키(sl_cid)로 저장된 익명 응시 기록을 계정으로 이전
 * (Server Action 에서 호출)
 */
export async function claimAnonymousAttempts(userId: number) {
  const store = await cookies();
  const cid = store.get(LEGACY_CLIENT_COOKIE)?.value;
  if (!cid) return;
  const db = await getDb();
  await db
    .update(attempts)
    .set({ userId })
    .where(and(eq(attempts.clientId, cid), isNull(attempts.userId)));
  store.delete(LEGACY_CLIENT_COOKIE);
}
