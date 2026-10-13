import "server-only";
import { cookies } from "next/headers";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

const CLIENT_COOKIE = "sl_cid";
const ADMIN_COOKIE = "sl_admin";
const YEAR = 60 * 60 * 24 * 365;

/** 로그인 없이 브라우저별로 응시 기록을 구분하기 위한 익명 ID */
export async function getClientId(): Promise<string | null> {
  const store = await cookies();
  return store.get(CLIENT_COOKIE)?.value ?? null;
}

/** Server Action / Route Handler 에서만 호출 (쿠키 설정 가능) */
export async function ensureClientId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(CLIENT_COOKIE)?.value;
  if (existing) return existing;
  const id = randomUUID();
  store.set(CLIENT_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: YEAR,
    path: "/",
  });
  return id;
}

function adminToken(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return null;
  return createHmac("sha256", pw).update("study-license-admin").digest("hex");
}

export function adminConfigured(): boolean {
  return !!process.env.ADMIN_PASSWORD;
}

export async function isAdmin(): Promise<boolean> {
  const expected = adminToken();
  if (!expected) return false;
  const store = await cookies();
  const got = store.get(ADMIN_COOKIE)?.value;
  if (!got || got.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}

export async function adminLogin(password: string): Promise<boolean> {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(pw);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  const store = await cookies();
  store.set(ADMIN_COOKIE, adminToken()!, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 12,
    path: "/",
  });
  return true;
}

export async function adminLogout() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("관리자 인증이 필요합니다.");
}
