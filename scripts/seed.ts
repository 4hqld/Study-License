import "dotenv/config";
import { config } from "dotenv";
config({ path: ".env.local" });
import { and, eq, sql } from "drizzle-orm";
import { createDb } from "../src/db/client";
import { certifications, questions, schedules } from "../src/db/schema";
import { seedCerts } from "./seed-data";
import { practicalSeeds } from "./seed-practical";
import { missingDbOnVercel, MISSING_DB_MESSAGE } from "../src/db/env";

/**
 * 사용법
 *   npm run db:seed             없는 자격증만 추가, 일정은 비어있는 자격증에만,
 *                               문제는 필기/실기 각각 비어있는 경우에만 추가
 *                               (Vercel 배포 시 자동 실행 · 관리자 페이지에서 수정한 내용 보존)
 *   npm run db:seed -- --update 시드 파일의 자격증 정보로 기존 자격증 정보를 덮어씀
 *   npm run db:seed -- --reset  --update + 일정/문제를 모두 지우고 다시 채움 (응시기록은 유지)
 */
async function main() {
  if (missingDbOnVercel()) {
    console.warn(`⚠ 시드 건너뜀: ${MISSING_DB_MESSAGE}`);
    process.exit(0);
  }
  const reset = process.argv.includes("--reset");
  const update = reset || process.argv.includes("--update");
  const db = await createDb();

  for (const c of seedCerts) {
    const { schedules: sch, questions: qs, ...info } = c;

    if (update) {
      await db
        .insert(certifications)
        .values(info)
        .onConflictDoUpdate({ target: certifications.slug, set: info });
    } else {
      await db.insert(certifications).values(info).onConflictDoNothing();
    }
    const [row] = await db
      .select({ id: certifications.id })
      .from(certifications)
      .where(eq(certifications.slug, info.slug));

    if (reset) {
      await db.delete(schedules).where(eq(schedules.certId, row.id));
      await db.delete(questions).where(eq(questions.certId, row.id));
    }

    const [{ n: schCount }] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(schedules)
      .where(eq(schedules.certId, row.id));
    let addedSch = 0;
    if (schCount === 0 && sch.length) {
      await db.insert(schedules).values(sch.map((s) => ({ ...s, certId: row.id })));
      addedSch = sch.length;
    }

    // 필기/실기 각각 비어있으면 추가
    let addedQ = 0;
    const byType = {
      written: qs.map((q) => ({ ...q, type: "written" as const })),
      practical: practicalSeeds[info.slug] ?? [],
    };
    for (const [type, list] of Object.entries(byType) as [keyof typeof byType, (typeof byType)[keyof typeof byType]][]) {
      if (!list.length) continue;
      const [{ n }] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(questions)
        .where(and(eq(questions.certId, row.id), eq(questions.type, type)));
      if (n === 0) {
        await db.insert(questions).values(list.map((q) => ({ ...q, certId: row.id })));
        addedQ += list.length;
      }
    }
    console.log(`✓ ${info.name} (일정 +${addedSch}, 문제 +${addedQ})`);
  }
  console.log("시드 완료");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
