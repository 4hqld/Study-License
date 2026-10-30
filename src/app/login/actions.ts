"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import {
  claimAnonymousAttempts,
  createSession,
  destroySession,
  getCurrentUser,
  hashPassword,
  roleFor,
  verifyPassword,
} from "@/lib/auth";

export type AuthState = { error?: string; fields?: Record<string, string> } | undefined;

/** 외부 사이트로의 리다이렉트 방지 */
function safeNext(v: FormDataEntryValue | null): string {
  const s = String(v ?? "");
  return s.startsWith("/") && !s.startsWith("//") ? s : "/history";
}

const USERNAME_RE = /^[a-z0-9_]{4,20}$/;

export async function loginAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const username = String(fd.get("username") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!username || !password) return { error: "아이디와 비밀번호를 입력하세요.", fields: { username } };

  const db = await getDb();
  const [user] = await db.select().from(users).where(eq(users.username, username));
  // 존재하지 않는 아이디여도 같은 메시지 (계정 존재 여부 노출 방지)
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "아이디 또는 비밀번호가 올바르지 않습니다.", fields: { username } };
  }

  const role = roleFor(user.username, user.role);
  if (role !== user.role) await db.update(users).set({ role }).where(eq(users.id, user.id));

  await createSession(user.id);
  await claimAnonymousAttempts(user.id);
  redirect(safeNext(fd.get("next")));
}

export async function signupAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const username = String(fd.get("username") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const passwordConfirm = String(fd.get("passwordConfirm") ?? "");
  const name = String(fd.get("name") ?? "").trim();
  const fields = { username, name };

  if (!USERNAME_RE.test(username)) {
    return { error: "아이디는 영문 소문자·숫자·밑줄(_) 4~20자로 입력하세요.", fields };
  }
  if (password.length < 8 || password.length > 72) return { error: "비밀번호는 8~72자로 입력하세요.", fields };
  if (password !== passwordConfirm) return { error: "비밀번호 확인이 일치하지 않습니다.", fields };
  if (!name || name.length > 30) return { error: "이름(닉네임)을 1~30자로 입력하세요.", fields };
  // 법정대리인 동의 절차가 없으므로 만 14세 미만은 가입 불가 (개인정보 처리방침 3항)
  if (fd.get("age14") !== "on") return { error: "만 14세 이상만 가입할 수 있습니다.", fields };

  const db = await getDb();
  const [dup] = await db.select({ id: users.id }).from(users).where(eq(users.username, username));
  if (dup) return { error: "이미 사용 중인 아이디입니다.", fields };

  const [user] = await db
    .insert(users)
    .values({ username, name, passwordHash: await hashPassword(password), role: roleFor(username) })
    .returning({ id: users.id });

  await createSession(user.id);
  await claimAnonymousAttempts(user.id);
  redirect(safeNext(fd.get("next")));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

/**
 * 회원 탈퇴: 비밀번호 확인 후 회원정보 삭제.
 * 응시 기록·로그인 세션은 FK(onDelete: cascade)로 함께 삭제된다 (개인정보 처리방침 5·10항).
 */
export async function deleteAccountAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/history");
  if (fd.get("confirm") !== "on") return { error: "삭제 내용을 확인했다는 항목에 체크하세요." };

  const db = await getDb();
  const [row] = await db.select({ passwordHash: users.passwordHash }).from(users).where(eq(users.id, user.id));
  if (!row || !(await verifyPassword(String(fd.get("password") ?? ""), row.passwordHash))) {
    return { error: "비밀번호가 올바르지 않습니다." };
  }

  await destroySession();
  await db.delete(users).where(eq(users.id, user.id));
  redirect("/?withdrawn=1");
}
