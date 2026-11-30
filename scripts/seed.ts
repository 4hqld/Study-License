import "dotenv/config";
import { config } from "dotenv";
config({ path: ".env.local" });
import { readFileSync } from "node:fs";
import { and, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { createDb } from "../src/db/client";
import { certifications, questions, schedules } from "../src/db/schema";
import { seedCerts } from "./seed-data";
import { practicalSeeds } from "./seed-practical";

/**
 * 외부에서 가져온 기출 문항 (자격증 slug → JSON 파일). 자격증별로 한 번만 가져온다.
 * 현재 제외 중: 다시 쓰려면 아래 주석을 풀고 src/lib/question-filter.ts 의 SHOW_IMPORTED_QUESTIONS 를 true 로 바꾼다.
 */
const IMPORTS: Record<string, string> = {
  // "engineer-information-processing": "scripts/data/<파일 이름>.json",
};
type ImportRow = {
  externalId: string;
  subject: string;
  source: string;
  question: string;
  code: string | null;
  choices: string[];
  answer: number;
  explanation: string;
};
const OWN_SOURCE = "AI 작성 문제";
/** 이전 버전에서 쓰던 AI 작성 문항의 출처 표시 */
const LEGACY_OWN_SOURCES = ["자체 연습문제"];
import { missingDbOnVercel, MISSING_DB_MESSAGE } from "../src/db/env";

/**
 * 사용법
 *   npm run db:seed             없는 자격증만 추가, 일정은 (연도·회차·구분) 기준으로 없는 것만 추가하고 기존 일정의 날짜는 시드 값으로 갱신,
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
  // Preview 배포마다 시드를 돌리면 수백 번의 쿼리로 DB 를 깨워 무료 사용량을 소모한다.
  // 일정·문항 갱신은 Production 배포에서만 반영한다. (SKIP_SEED=1 로 Production 에서도 건너뛸 수 있음)
  const vercelEnv = process.env.VERCEL_ENV;
  if (process.env.SKIP_SEED === "1" || (vercelEnv && vercelEnv !== "production")) {
    console.log(`시드 건너뜀 (VERCEL_ENV=${vercelEnv ?? "-"}, SKIP_SEED=${process.env.SKIP_SEED ?? "-"})`);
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

    // 일정 동기화: (연도, 회차, 구분)이 같은 일정이 없으면 추가하고,
    // 있으면 시드에 값이 있는 필드만 시드 값으로 갱신한다 (발표일 추가·날짜 정정 반영).
    let addedSch = 0;
    let updatedSch = 0;
    const existing = await db.select().from(schedules).where(eq(schedules.certId, row.id));
    for (const sd of sch) {
      const match = existing.find((e) => e.year === sd.year && e.round === sd.round && e.stage === sd.stage);
      if (!match) {
        await db.insert(schedules).values({ ...sd, certId: row.id });
        addedSch++;
        continue;
      }
      const patch = Object.fromEntries(
        (["regStart", "regEnd", "examStart", "examEnd", "resultDate", "note"] as const)
          .filter((k) => sd[k] != null && sd[k] !== match[k])
          .map((k) => [k, sd[k]]),
      );
      if (Object.keys(patch).length) {
        await db.update(schedules).set(patch).where(eq(schedules.id, match.id));
        updatedSch++;
      }
    }

    // 필기/실기 각각 비어있으면 추가
    let addedQ = 0;
    const byType = {
      written: qs.map((q) => ({ ...q, type: "written" as const, source: OWN_SOURCE })),
      practical: (practicalSeeds[info.slug] ?? []).map((q) => ({ ...q, source: OWN_SOURCE })),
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
      // 이전 버전에서 출처 없이 들어간 시드 문항에 출처 표시
      await db
        .update(questions)
        .set({ source: OWN_SOURCE })
        .where(
          and(
            eq(questions.certId, row.id),
            isNull(questions.source),
            inArray(
              questions.question,
              list.map((q) => q.question),
            ),
          ),
        );
    }

    // 이전 이름으로 표시된 AI 작성 문항의 출처 이름 변경
    await db
      .update(questions)
      .set({ source: OWN_SOURCE })
      .where(and(eq(questions.certId, row.id), inArray(questions.source, LEGACY_OWN_SOURCES)));

    // 기출 문항 가져오기 (해당 자격증에 가져온 문항이 하나도 없을 때만 → 관리자가 삭제한 문항이 되살아나지 않음)
    let imported = 0;
    const importFile = IMPORTS[info.slug];
    if (importFile) {
      const [{ n }] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(questions)
        .where(and(eq(questions.certId, row.id), isNotNull(questions.externalId)));
      if (n === 0) {
        const rowsToImport = JSON.parse(readFileSync(importFile, "utf8")) as ImportRow[];
        for (let i = 0; i < rowsToImport.length; i += 100) {
          const batch = rowsToImport.slice(i, i + 100).map((q) => ({ ...q, type: "written" as const, certId: row.id }));
          const res = await db.insert(questions).values(batch).onConflictDoNothing().returning({ id: questions.id });
          imported += res.length;
        }
      }
    }
    console.log(`✓ ${info.name} (일정 +${addedSch} ~${updatedSch}, 문제 +${addedQ}, 기출 +${imported})`);
  }
  console.log("시드 완료");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
