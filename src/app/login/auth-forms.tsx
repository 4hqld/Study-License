"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction, signupAction } from "./actions";

export function AuthForms({ next, initialTab }: { next: string; initialTab: "login" | "signup" }) {
  const [tab, setTab] = useState(initialTab);
  return (
    <div className="card overflow-hidden">
      <div className="grid grid-cols-2 border-b border-border text-sm font-semibold" role="tablist">
        {(["login", "signup"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 py-3.5 ${tab === t ? "border-primary text-primary" : "border-transparent text-muted"}`}
          >
            {t === "login" ? "로그인" : "회원가입"}
          </button>
        ))}
      </div>
      <div className="p-6">{tab === "login" ? <LoginForm next={next} /> : <SignupForm next={next} />}</div>
    </div>
  );
}

function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const { label, hint, ...rest } = props;
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input py-2.5" {...rest} />
      {hint && <span className="mt-1 block text-[0.6875rem] text-muted">{hint}</span>}
    </label>
  );
}

function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field label="아이디" name="username" autoComplete="username" required autoFocus defaultValue={state?.fields?.username} key={`u-${state?.fields?.username}`} />
      <Field label="비밀번호" name="password" type="password" autoComplete="current-password" required />
      {state?.error && <p className="text-sm text-rose-700 dark:text-rose-400">{state.error}</p>}
      <button disabled={pending} className="btn-primary w-full py-3">
        {pending ? "로그인 중…" : "로그인"}
      </button>
    </form>
  );
}

function SignupForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signupAction, undefined);
  const k = JSON.stringify(state?.fields ?? {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field
        label="아이디"
        name="username"
        autoComplete="username"
        required
        pattern="[a-zA-Z0-9_]{4,20}"
        hint="영문 소문자·숫자·밑줄(_) 4~20자"
        defaultValue={state?.fields?.username}
        key={`u-${k}`}
      />
      <Field label="비밀번호" name="password" type="password" autoComplete="new-password" required minLength={8} hint="8자 이상" />
      <Field label="비밀번호 확인" name="passwordConfirm" type="password" autoComplete="new-password" required minLength={8} />
      <Field label="이름 (닉네임)" name="name" required maxLength={30} defaultValue={state?.fields?.name} key={`n-${k}`} />
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="age14" required className="mt-0.5" />
        <span>만 14세 이상입니다.</span>
      </label>
      <p className="text-[0.6875rem] leading-relaxed text-muted">
        입력한 정보는 회원 관리와 학습 기록 제공에만 쓰이며 탈퇴 시 파기됩니다. 가입하면{" "}
        <Link href="/terms" target="_blank" className="text-primary underline">
          이용약관
        </Link>
        이 적용되며, 개인정보 처리에 관한 자세한 내용은{" "}
        <Link href="/privacy" target="_blank" className="text-primary underline">
          개인정보 처리방침
        </Link>
        을 확인하세요.
      </p>
      {state?.error && <p className="text-sm text-rose-700 dark:text-rose-400">{state.error}</p>}
      <button disabled={pending} className="btn-primary w-full py-3">
        {pending ? "가입 중…" : "회원가입"}
      </button>
    </form>
  );
}
