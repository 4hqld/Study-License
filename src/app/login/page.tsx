import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForms } from "./auth-forms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "로그인" };

export default async function LoginPage(props: PageProps<"/login">) {
  const sp = await props.searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/history";
  if (await getCurrentUser()) redirect(next);

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="mb-6 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-primary text-lg font-bold text-white dark:text-zinc-950">
          SL
        </span>
        <h1 className="mt-4 text-2xl font-bold">Study License</h1>
        <p className="mt-1 text-sm text-muted">로그인하면 필기·실기 모의고사 기록과 오답노트가 계정별로 저장됩니다.</p>
      </div>
      <AuthForms next={next} initialTab={sp.tab === "signup" ? "signup" : "login"} />
    </div>
  );
}
