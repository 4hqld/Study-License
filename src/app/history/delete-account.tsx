"use client";

import Link from "next/link";
import { useActionState } from "react";
import { deleteAccountAction } from "@/app/login/actions";

/** 회원 탈퇴 (개인정보 삭제 요청) — 비밀번호 재확인 후 즉시 파기 */
export function DeleteAccount({ username }: { username: string }) {
  const [state, action, pending] = useActionState(deleteAccountAction, undefined);
  return (
    <section id="account" className="card mt-8 scroll-mt-20 p-6">
      <h2 className="font-bold">계정 관리</h2>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-rose-700 dark:text-rose-400">회원 탈퇴 (개인정보 삭제)</summary>
        <div className="mt-4 space-y-4">
          <ul className="list-disc space-y-1 pl-5 text-muted">
            <li>
              아이디(@{username}), 이름(닉네임), 비밀번호와 모든 모의고사 응시 기록·오답노트가 즉시 삭제되며 되돌릴 수
              없습니다.
            </li>
            <li>같은 아이디로 다시 가입할 수 있지만 삭제된 기록은 복구되지 않습니다.</li>
            <li>
              자세한 내용은{" "}
              <Link href="/privacy#rights" className="text-primary underline">
                개인정보 처리방침
              </Link>
              을 확인하세요.
            </li>
          </ul>
          <form action={action} className="max-w-sm space-y-3">
            <label className="block">
              <span className="label">비밀번호 확인</span>
              <input name="password" type="password" autoComplete="current-password" required className="input py-2.5" />
            </label>
            <label className="flex items-start gap-2">
              <input type="checkbox" name="confirm" required className="mt-0.5" />
              <span>위 내용을 확인했으며 계정과 기록 삭제에 동의합니다.</span>
            </label>
            {state?.error && <p className="text-rose-700 dark:text-rose-400">{state.error}</p>}
            <button
              disabled={pending}
              className="btn border border-rose-700 text-rose-700 hover:bg-rose-50 dark:border-rose-400 dark:text-rose-400 dark:hover:bg-rose-950"
            >
              {pending ? "삭제 중…" : "회원 탈퇴"}
            </button>
          </form>
        </div>
      </details>
    </section>
  );
}
