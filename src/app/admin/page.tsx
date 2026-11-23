import type { Metadata } from "next";
import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { certifications, questions, users, EXAM_TYPE_LABEL } from "@/db/schema";
import { listCerts, listSchedulesWithCert } from "@/lib/queries";
import { requireUser } from "@/lib/auth";
import { logoutAction } from "@/app/login/actions";
import { fmtRange, fmtDate } from "@/lib/dates";
import { PageTitle } from "@/components/ui";
import { CertForm, QuestionForm, ScheduleForm } from "./forms";
import { deleteCertAction, deleteQuestionAction, deleteScheduleAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "관리자", robots: { index: false } };

const TABS = [
  { key: "schedules", label: "시험 일정" },
  { key: "questions", label: "모의고사 문제" },
  { key: "certs", label: "자격증" },
  { key: "users", label: "회원" },
] as const;

export default async function AdminPage(props: PageProps<"/admin">) {
  const user = await requireUser("/admin");
  if (!user.isAdmin) {
    return (
      <div className="card mx-auto max-w-md p-6 text-sm">
        <h1 className="mb-2 text-lg font-bold">관리자 권한이 없습니다</h1>
        <p className="text-muted">
          관리자 아이디는 환경변수 <code className="rounded bg-primary-soft px-1">ADMIN_USERNAMES</code> 에 쉼표로 구분해 등록합니다.
          등록 후 다시 로그인하세요.
        </p>
      </div>
    );
  }

  const sp = await props.searchParams;
  const tab = TABS.find((t) => t.key === sp.tab)?.key ?? "schedules";
  const certs = await listCerts();
  const certOptions = certs.map((c) => ({ id: c.id, name: c.name, subjects: c.subjects }));

  return (
    <>
      <PageTitle title="관리자" desc="시험 일정, 문제, 자격증 정보를 관리합니다.">
        <form action={logoutAction}>
          <button className="btn-ghost">로그아웃</button>
        </form>
      </PageTitle>
      <div className="mb-6 flex gap-1 border-b border-border">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin?tab=${t.key}`}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === t.key ? "border-primary text-primary" : "border-transparent text-muted"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {tab === "schedules" && <SchedulesTab certs={certOptions} />}
      {tab === "questions" && <QuestionsTab certs={certOptions} certId={Number(sp.cert) || certs[0]?.id} />}
      {tab === "certs" && <CertsTab editId={Number(sp.edit) || undefined} />}
      {tab === "users" && <UsersTab />}
    </>
  );
}

type CertOpt = { id: number; name: string; subjects: string[] };

async function SchedulesTab({ certs }: { certs: CertOpt[] }) {
  const rows = (await listSchedulesWithCert()).reverse();
  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <ScheduleForm certs={certs} />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-border text-left text-xs text-muted">
            <tr>
              <th className="px-3 py-2">자격증 / 회차</th>
              <th className="px-3 py-2">접수</th>
              <th className="px-3 py-2">시험</th>
              <th className="px-3 py-2">발표</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map(({ schedule: s, cert }) => (
              <tr key={s.id} className="border-b border-border last:border-0">
                <td className="px-3 py-2">
                  <p className="font-semibold">{cert.shortName ?? cert.name}</p>
                  <p className="text-xs text-muted">
                    {s.year} {s.round} {s.stage}
                  </p>
                </td>
                <td className="whitespace-nowrap px-3 py-2">{fmtRange(s.regStart, s.regEnd)}</td>
                <td className="whitespace-nowrap px-3 py-2">{fmtRange(s.examStart, s.examEnd)}</td>
                <td className="whitespace-nowrap px-3 py-2">{fmtDate(s.resultDate)}</td>
                <td className="px-3 py-2 text-right">
                  <DeleteButton action={deleteScheduleAction} id={s.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

async function QuestionsTab({ certs, certId }: { certs: CertOpt[]; certId?: number }) {
  const db = await getDb();
  const qs = certId
    ? await db.select().from(questions).where(eq(questions.certId, certId)).orderBy(asc(questions.subject), desc(questions.id))
    : [];
  return (
    <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
      <QuestionForm certs={certs} defaultCertId={certId} />
      <div>
        <div className="mb-3 flex flex-wrap gap-2">
          {certs.map((c) => (
            <Link
              key={c.id}
              href={`/admin?tab=questions&cert=${c.id}`}
              className={`rounded-full border px-3 py-1 text-xs ${
                c.id === certId ? "border-primary bg-primary-soft text-primary" : "border-border text-muted"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
        <ul className="card divide-y divide-border">
          {qs.map((q) => (
            <li key={q.id} className="flex gap-3 px-4 py-3 text-sm">
              <div className="flex-1">
                <p className="text-xs text-primary">
                  [{EXAM_TYPE_LABEL[q.type]}] {q.subject}
                  {q.source && <span className="ml-1 text-muted">· {q.source}</span>}
                </p>
                <p className="font-medium">{q.question}</p>
                <p className="mt-1 text-xs text-muted">
                  {q.type === "written" ? `정답 ${q.answer + 1}번: ${q.choices[q.answer]}` : `모범답안: ${q.answerText ?? "-"}`}
                </p>
              </div>
              <DeleteButton action={deleteQuestionAction} id={q.id} />
            </li>
          ))}
          {qs.length === 0 && <li className="p-6 text-center text-muted">문제가 없습니다.</li>}
        </ul>
      </div>
    </div>
  );
}

async function CertsTab({ editId }: { editId?: number }) {
  const db = await getDb();
  const certs = await db.select().from(certifications).orderBy(asc(certifications.id));
  const editing = editId ? certs.find((c) => c.id === editId) : undefined;
  return (
    <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
      {/* key 로 대상이 바뀔 때마다 폼을 새로 만들어 기본값을 다시 채운다 */}
      <CertForm key={editing?.id ?? "new"} cert={editing} />
      <ul className="card h-fit divide-y divide-border">
        {certs.map((c) => (
          <li
            key={c.id}
            className={`flex items-center gap-3 px-4 py-3 text-sm ${c.id === editing?.id ? "bg-primary-soft" : ""}`}
          >
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{c.name}</p>
              <p className="text-xs text-muted">
                /{c.slug} · {c.field} · {c.issuer}
              </p>
            </div>
            <Link
              href={`/admin?tab=certs&edit=${c.id}`}
              className="whitespace-nowrap rounded-lg px-2 py-1 text-xs text-primary hover:bg-primary-soft"
            >
              수정
            </Link>
            <DeleteButton action={deleteCertAction} id={c.id} label="삭제 (일정·문제·기록 포함)" />
          </li>
        ))}
      </ul>
    </div>
  );
}

async function UsersTab() {
  const db = await getDb();
  const rows = await db
    .select({ id: users.id, username: users.username, name: users.name, role: users.role, createdAt: users.createdAt })
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(200);
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[520px] text-sm">
        <thead className="border-b border-border text-left text-xs text-muted">
          <tr>
            <th className="px-4 py-2">아이디</th>
            <th className="px-4 py-2">이름</th>
            <th className="px-4 py-2">권한</th>
            <th className="px-4 py-2">가입일</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((u) => (
            <tr key={u.id} className="border-b border-border last:border-0">
              <td className="px-4 py-2 font-mono">{u.username}</td>
              <td className="px-4 py-2">{u.name}</td>
              <td className="px-4 py-2">{u.role === "admin" ? "관리자" : "회원"}</td>
              <td className="px-4 py-2 text-muted">{new Date(u.createdAt).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" })}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-border px-4 py-2 text-xs text-muted">총 {rows.length}명 (최근 200명까지 표시)</p>
    </div>
  );
}

function DeleteButton({ action, id, label = "삭제" }: { action: (fd: FormData) => Promise<void>; id: number; label?: string }) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button className="whitespace-nowrap rounded-lg px-2 py-1 text-xs text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950">
        {label}
      </button>
    </form>
  );
}
