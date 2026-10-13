import type { Metadata } from "next";
import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { certifications, questions } from "@/db/schema";
import { listCerts, listSchedulesWithCert } from "@/lib/queries";
import { adminConfigured, isAdmin } from "@/lib/session";
import { fmtRange, fmtDate } from "@/lib/dates";
import { PageTitle } from "@/components/ui";
import { CertForm, LoginForm, QuestionForm, ScheduleForm } from "./forms";
import { deleteCertAction, deleteQuestionAction, deleteScheduleAction, logoutAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "관리자", robots: { index: false } };

const TABS = [
  { key: "schedules", label: "시험 일정" },
  { key: "questions", label: "모의고사 문제" },
  { key: "certs", label: "자격증" },
] as const;

export default async function AdminPage(props: PageProps<"/admin">) {
  if (!adminConfigured()) {
    return (
      <div className="card mx-auto max-w-md p-6 text-sm">
        <h1 className="mb-2 text-lg font-bold">관리자 페이지 비활성화</h1>
        <p className="text-muted">
          환경변수 <code className="rounded bg-primary-soft px-1">ADMIN_PASSWORD</code> 를 설정하면 관리자 페이지를 사용할 수 있습니다.
        </p>
      </div>
    );
  }
  if (!(await isAdmin())) {
    return (
      <div className="mx-auto max-w-sm">
        <PageTitle title="관리자 로그인" />
        <LoginForm />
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
      {tab === "certs" && <CertsTab />}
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
                <p className="text-xs text-primary">{q.subject}</p>
                <p className="font-medium">{q.question}</p>
                <p className="mt-1 text-xs text-muted">
                  정답 {q.answer + 1}번: {q.choices[q.answer]}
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

async function CertsTab() {
  const db = await getDb();
  const certs = await db.select().from(certifications).orderBy(asc(certifications.id));
  return (
    <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
      <CertForm />
      <ul className="card divide-y divide-border">
        {certs.map((c) => (
          <li key={c.id} className="flex items-center gap-3 px-4 py-3 text-sm">
            <div className="flex-1">
              <p className="font-semibold">{c.name}</p>
              <p className="text-xs text-muted">
                /{c.slug} · {c.field} · {c.issuer}
              </p>
            </div>
            <DeleteButton action={deleteCertAction} id={c.id} label="삭제 (일정·문제·기록 포함)" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function DeleteButton({ action, id, label = "삭제" }: { action: (fd: FormData) => Promise<void>; id: number; label?: string }) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button className="whitespace-nowrap rounded-lg px-2 py-1 text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950">
        {label}
      </button>
    </form>
  );
}
