import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fmtGuideDate, getGuide, GUIDES, listGuides, type GuideBlock } from "@/lib/guides";
import { SITE_NAME } from "@/lib/site";
import { gowunBatang } from "@/lib/fonts";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata(props: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const g = getGuide(slug);
  if (!g) return { title: "학습 가이드" };
  return {
    title: g.title,
    description: g.description,
    openGraph: { type: "article", title: g.title, description: g.description, publishedTime: g.published, modifiedTime: g.updated },
  };
}

export default async function GuidePage(props: PageProps<"/guides/[slug]">) {
  const { slug } = await props.params;
  const g = getGuide(slug);
  if (!g) notFound();
  const others = listGuides()
    .filter((o) => o.slug !== g.slug)
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/guides" className="text-sm text-muted hover:text-foreground">
        ← 학습 가이드
      </Link>
      <p className="mt-4 text-sm font-semibold text-primary">{g.category}</p>
      <h1 className={`${gowunBatang.className} mt-1 text-2xl font-bold leading-snug sm:text-3xl`}>{g.title}</h1>
      <p className="mt-2 text-sm text-muted">
        {SITE_NAME} 운영자 · <time dateTime={g.published}>{fmtGuideDate(g.published)}</time> 작성
        {g.updated !== g.published && (
          <>
            {" "}
            · <time dateTime={g.updated}>{fmtGuideDate(g.updated)}</time> 수정
          </>
        )}
      </p>

      <div className="card mt-6 space-y-5 p-6 leading-relaxed sm:p-8">
        {g.body.map((b, i) => (
          <Block key={i} block={b} />
        ))}
      </div>

      <p className="mt-4 text-xs text-muted">
        시험 제도와 일정은 시행기관 사정에 따라 바뀔 수 있습니다. 응시 전 공식 공고를 확인하세요. 내용의 오류는{" "}
        <Link href="/contact" className="text-primary hover:underline">
          문의하기
        </Link>
        로 알려 주세요.
      </p>

      {others.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-bold">다른 가이드</h2>
          <ul className="space-y-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/guides/${o.slug}`} className="card block p-4 transition hover:border-primary">
                  <span className={`${gowunBatang.className} font-bold`}>{o.title}</span>
                  <span className="mt-1 block text-sm text-muted">{o.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

function Block({ block: b }: { block: GuideBlock }) {
  switch (b.type) {
    case "h":
      return <h2 className={`${gowunBatang.className} pt-3 text-lg font-bold`}>{b.text}</h2>;
    case "p":
      return <p>{b.text}</p>;
    case "ul":
      return (
        <ul className="list-disc space-y-1.5 pl-5">
          {b.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="list-decimal space-y-1.5 pl-5">
          {b.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ol>
      );
    case "tip":
      return (
        <p className="rounded-xl border border-primary/30 bg-primary-soft p-4 text-sm">
          <strong className="text-primary">TIP </strong>
          {b.text}
        </p>
      );
    case "table":
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-border bg-primary-soft/60">
                {b.head.map((h) => (
                  <th key={h} className="px-3 py-2 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i} className="border-b border-border align-top">
                  {r.map((c, j) => (
                    <td key={j} className={`px-3 py-2 ${j === 0 ? "font-semibold" : ""}`}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
