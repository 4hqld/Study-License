import type { MetadataRoute } from "next";
import { missingDbOnVercel } from "@/db/env";
import { listCerts } from "@/lib/queries";
import { siteUrl } from "@/lib/site";
import { listGuides } from "@/lib/guides";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();

  // 로그인이 필요한 페이지(/exams/[slug], /history, /admin)는 제외한다.
  const pages: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/schedule`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/certs`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/exams`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/guides`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...listGuides().map((g) => ({
      url: `${base}/guides/${g.slug}`,
      lastModified: new Date(g.updated),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.1 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.1 },
    { url: `${base}/cookies`, lastModified: now, changeFrequency: "yearly", priority: 0.1 },
  ];

  if (missingDbOnVercel()) return pages;

  const certs = await listCerts();
  return [
    ...pages,
    ...certs.map((c) => ({
      url: `${base}/certs/${c.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
