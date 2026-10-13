import type { Metadata } from "next";
import { listCerts, listFields } from "@/lib/queries";
import { CertCard, FilterChips, PageTitle } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "자격증" };

export default async function CertsPage(props: PageProps<"/certs">) {
  const { field } = await props.searchParams;
  const f = typeof field === "string" ? field : undefined;
  const [certs, fields] = await Promise.all([listCerts(f), listFields()]);

  return (
    <>
      <PageTitle title="IT 자격증" desc="분야별 주요 IT 자격증의 시험 과목, 합격 기준, 응시료를 확인하세요." />
      <FilterChips base="/certs" current={f} options={fields} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {certs.map((c) => (
          <CertCard key={c.id} cert={c} />
        ))}
      </div>
      {certs.length === 0 && <p className="card p-6 text-center text-sm text-muted">해당 분야의 자격증이 없습니다.</p>}
    </>
  );
}
