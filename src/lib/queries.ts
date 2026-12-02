import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { and, asc, desc, eq, inArray, like, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { attempts, certifications, questions, schedules, type ExamType } from "@/db/schema";
import { activeQuestion } from "@/lib/question-filter";

/**
 * 공개 데이터(자격증·일정·문항 목록) 캐시
 * - 이 데이터는 관리자가 수정할 때만 바뀌므로 매 요청 DB 를 조회하지 않는다.
 *   (방문자·검색 봇 요청마다 DB 를 깨우면 Neon 무료 한도를 빠르게 소진한다)
 * - 관리자 액션에서 revalidateTag(CACHE_TAGS.x) 로 즉시 무효화하고,
 *   혹시 모를 누락에 대비해 하루마다 다시 조회한다.
 * - 로그인 사용자별 데이터(응시 기록, 오답노트)는 캐시하지 않는다.
 * - unstable_cache 는 결과를 JSON 으로 저장하므로 Date 컬럼이 없는 조회에만 쓴다.
 * - 캐시 함수에는 URL 에서 온 임의의 값(?field=, slug)을 넘기지 않는다.
 *   값마다 캐시 키가 새로 생겨 봇이 아무 값이나 넣을 때마다 DB 를 깨우기 때문이다.
 *   목록 전체를 캐시하고 필터링·검색은 메모리에서 한다.
 * - 배포 때 시드가 일정·문항을 바꾸므로 캐시 키에 배포 커밋을 넣어 배포마다 새로 조회한다.
 */
export const CACHE_TAGS = { certs: "certs", schedules: "schedules", questions: "questions" } as const;
const PUBLIC_REVALIDATE = 86400;
const DEPLOY_KEY = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.VERCEL_DEPLOYMENT_ID ?? "local";

function cached<A extends unknown[], R>(fn: (...args: A) => Promise<R>, key: string, tags: string[]) {
  return unstable_cache(fn, [key, DEPLOY_KEY], { tags, revalidate: PUBLIC_REVALIDATE });
}

async function listAllCertsUncached() {
  const db = await getDb();
  const rows = await db
    .select({
      cert: certifications,
      writtenCount: sql<number>`count(${questions.id}) filter (where ${questions.type} = 'written')::int`,
      practicalCount: sql<number>`count(${questions.id}) filter (where ${questions.type} = 'practical')::int`,
    })
    .from(certifications)
    .leftJoin(questions, and(eq(questions.certId, certifications.id), activeQuestion))
    .groupBy(certifications.id)
    .orderBy(asc(certifications.id));
  return rows.map((r) => ({
    ...r.cert,
    writtenCount: r.writtenCount,
    practicalCount: r.practicalCount,
    questionCount: r.writtenCount + r.practicalCount,
  }));
}
const listAllCerts = cached(listAllCertsUncached, "listAllCerts", [CACHE_TAGS.certs, CACHE_TAGS.questions]);

export async function listCerts(field?: string) {
  const all = await listAllCerts();
  return field ? all.filter((c) => c.field === field) : all;
}

async function listFieldsUncached(): Promise<string[]> {
  const db = await getDb();
  const rows = await db
    .selectDistinct({ field: certifications.field })
    .from(certifications)
    .orderBy(asc(certifications.field));
  return rows.map((r) => r.field);
}
export const listFields = cached(listFieldsUncached, "listFields", [CACHE_TAGS.certs]);

/** 없는 slug(스캐너·오타 URL)도 DB 를 조회하지 않도록 캐시된 전체 목록에서 찾는다. */
export async function getCertBySlug(slug: string) {
  return (await listAllCerts()).find((c) => c.slug === slug) ?? null;
}

/** 로그인 없이 공개하는 예제 문항 (자체 작성 필기 문항만, 과목별로 고르게). 출처가 "AI 작성 문제" 로 시작하면 회차 구분 없이 포함 */
export const OWN_QUESTION_SOURCE = "AI 작성 문제";
async function getSampleQuestionsUncached(certId: number, limit = 5) {
  const db = await getDb();
  const rows = await db
    .select({
      id: questions.id,
      subject: questions.subject,
      question: questions.question,
      code: questions.code,
      choices: questions.choices,
      answer: questions.answer,
      explanation: questions.explanation,
    })
    .from(questions)
    .where(
      and(eq(questions.certId, certId), eq(questions.type, "written"), like(questions.source, `${OWN_QUESTION_SOURCE}%`)),
    )
    .orderBy(asc(questions.id));
  // 과목마다 한 문항씩 돌아가며 뽑아 특정 과목에 치우치지 않게 한다.
  const bySubject = new Map<string, typeof rows>();
  for (const r of rows) bySubject.set(r.subject, [...(bySubject.get(r.subject) ?? []), r]);
  const picked: typeof rows = [];
  for (let i = 0; picked.length < limit && picked.length < rows.length; i++) {
    for (const list of bySubject.values()) {
      if (list[i] && picked.length < limit) picked.push(list[i]);
    }
  }
  return picked;
}
export const getSampleQuestions = cached(getSampleQuestionsUncached, "getSampleQuestions", [CACHE_TAGS.questions]);

async function getSchedulesForCertUncached(certId: number) {
  const db = await getDb();
  return db
    .select()
    .from(schedules)
    .where(eq(schedules.certId, certId))
    .orderBy(desc(schedules.year), asc(sql`coalesce(${schedules.regStart}, ${schedules.examStart})`));
}
export const getSchedulesForCert = cached(getSchedulesForCertUncached, "getSchedulesForCert", [CACHE_TAGS.schedules]);

async function listAllSchedulesWithCertUncached() {
  const db = await getDb();
  return db
    .select({
      schedule: schedules,
      cert: {
        id: certifications.id,
        slug: certifications.slug,
        name: certifications.name,
        shortName: certifications.shortName,
        field: certifications.field,
        officialUrl: certifications.officialUrl,
      },
    })
    .from(schedules)
    .innerJoin(certifications, eq(schedules.certId, certifications.id))
    .orderBy(asc(sql`coalesce(${schedules.regStart}, ${schedules.examStart}, ${schedules.resultDate})`));
}
const listAllSchedulesWithCert = cached(listAllSchedulesWithCertUncached, "listAllSchedulesWithCert", [
  CACHE_TAGS.schedules,
  CACHE_TAGS.certs,
]);

export async function listSchedulesWithCert(field?: string) {
  const all = await listAllSchedulesWithCert();
  return field ? all.filter((r) => r.cert.field === field) : all;
}

async function getQuestionSubjectsUncached(certId: number, type?: ExamType) {
  const db = await getDb();
  return db
    .select({ subject: questions.subject, type: questions.type, count: sql<number>`count(*)::int` })
    .from(questions)
    .where(and(eq(questions.certId, certId), type ? eq(questions.type, type) : undefined, activeQuestion))
    .groupBy(questions.subject, questions.type)
    .orderBy(asc(questions.subject));
}
export const getQuestionSubjects = cached(getQuestionSubjectsUncached, "getQuestionSubjects", [CACHE_TAGS.questions]);

async function getQuestionSourcesUncached(certId: number, type: ExamType) {
  const db = await getDb();
  return db
    .select({ source: questions.source, count: sql<number>`count(*)::int` })
    .from(questions)
    .where(and(eq(questions.certId, certId), eq(questions.type, type), activeQuestion))
    .groupBy(questions.source)
    .orderBy(asc(questions.source));
}
export const getQuestionSources = cached(getQuestionSourcesUncached, "getQuestionSources", [CACHE_TAGS.questions]);

export async function getQuestionsByIds(ids: number[]) {
  if (!ids.length) return [];
  const db = await getDb();
  return db.select().from(questions).where(inArray(questions.id, ids));
}

export async function listAttempts(userId: number, type?: ExamType) {
  const db = await getDb();
  return db
    .select({
      attempt: {
        id: attempts.id,
        type: attempts.type,
        total: attempts.total,
        correct: attempts.correct,
        score: attempts.score,
        durationSec: attempts.durationSec,
        createdAt: attempts.createdAt,
      },
      cert: { slug: certifications.slug, name: certifications.name, shortName: certifications.shortName },
    })
    .from(attempts)
    .innerJoin(certifications, eq(attempts.certId, certifications.id))
    .where(type ? and(eq(attempts.userId, userId), eq(attempts.type, type)) : eq(attempts.userId, userId))
    .orderBy(desc(attempts.createdAt))
    .limit(100);
}

export async function getAttempt(id: number, userId: number) {
  const db = await getDb();
  const [row] = await db
    .select({ attempt: attempts, cert: certifications })
    .from(attempts)
    .innerJoin(certifications, eq(attempts.certId, certifications.id))
    .where(and(eq(attempts.id, id), eq(attempts.userId, userId)));
  return row ?? null;
}

/**
 * 사용자가 푼 모든 응답을 시간순으로 모아 문제별 최신 상태 계산
 * (요청 단위 캐시: /history 에서 오답노트·진도율이 함께 호출해도 한 번만 조회)
 */
const latestAnswerStates = cache(async (userId: number) => {
  const db = await getDb();
  const rows = await db
    .select({ answers: attempts.answers })
    .from(attempts)
    .where(eq(attempts.userId, userId))
    .orderBy(asc(attempts.createdAt));

  const latest = new Map<
    number,
    { correct: boolean; selected: number | null; text: string | null; wrongCount: number }
  >();
  for (const r of rows) {
    for (const a of r.answers) {
      const prev = latest.get(a.questionId);
      latest.set(a.questionId, {
        correct: a.correct,
        selected: a.selected ?? null,
        text: a.text ?? null,
        wrongCount: (prev?.wrongCount ?? 0) + (a.correct ? 0 : 1),
      });
    }
  }
  return latest;
});

/** 특정 자격증·유형에서 가장 최근 응답이 오답인 문항 ID (모의고사 화면용, 문항 본문은 읽지 않음) */
export async function getWrongQuestionIds(userId: number, certId: number, type: ExamType) {
  const latest = await latestAnswerStates(userId);
  const wrongIds = [...latest.entries()].filter(([, v]) => !v.correct).map(([id]) => id);
  if (!wrongIds.length) return [];

  const db = await getDb();
  const rows = await db
    .select({ id: questions.id })
    .from(questions)
    .where(and(inArray(questions.id, wrongIds), eq(questions.certId, certId), eq(questions.type, type), activeQuestion))
    .orderBy(asc(questions.id));
  return rows.map((r) => r.id);
}

/** 오답노트: 가장 최근 응답이 오답인 문제 목록 */
export async function getWrongNotes(userId: number) {
  const latest = await latestAnswerStates(userId);
  const wrongIds = [...latest.entries()].filter(([, v]) => !v.correct).map(([id]) => id);
  if (!wrongIds.length) return [];

  const db = await getDb();
  const qs = await db
    .select({
      q: questions,
      cert: { slug: certifications.slug, name: certifications.name, shortName: certifications.shortName },
    })
    .from(questions)
    .innerJoin(certifications, eq(questions.certId, certifications.id))
    .where(and(inArray(questions.id, wrongIds), activeQuestion))
    .orderBy(asc(questions.certId), asc(questions.type), asc(questions.id));

  return qs.map(({ q, cert }) => ({ ...q, cert, ...latest.get(q.id)! }));
}

/**
 * 자격증별 필기/실기 진도율: 한 번 이상 풀어본 고유 문항 수 / 전체 문항 수
 * (문항이 있는 자격증만, 풀이 이력이 있는 자격증 우선)
 */
export async function getProgressByCert(userId: number) {
  const db = await getDb();
  const latest = await latestAnswerStates(userId);
  const solvedIds = [...latest.keys()];

  const rows = await db
    .select({
      certId: certifications.id,
      slug: certifications.slug,
      name: certifications.name,
      type: questions.type,
      total: sql<number>`count(*)::int`,
      solved: solvedIds.length
        ? sql<number>`count(*) filter (where ${inArray(questions.id, solvedIds)})::int`
        : sql<number>`0`,
      correct: solvedIds.length
        ? sql<number>`count(*) filter (where ${inArray(
            questions.id,
            solvedIds.filter((id) => latest.get(id)!.correct),
          )})::int`
        : sql<number>`0`,
    })
    .from(questions)
    .innerJoin(certifications, eq(questions.certId, certifications.id))
    .where(activeQuestion)
    .groupBy(certifications.id, questions.type)
    .orderBy(asc(certifications.id));

  type TypeProgress = { total: number; solved: number; correct: number };
  const map = new Map<number, { slug: string; name: string; written?: TypeProgress; practical?: TypeProgress }>();
  for (const r of rows) {
    const e = map.get(r.certId) ?? { slug: r.slug, name: r.name };
    e[r.type] = { total: r.total, solved: r.solved, correct: r.correct };
    map.set(r.certId, e);
  }
  const list = [...map.values()];
  const solvedOf = (e: (typeof list)[number]) => (e.written?.solved ?? 0) + (e.practical?.solved ?? 0);
  return list.sort((a, b) => Number(solvedOf(b) > 0) - Number(solvedOf(a) > 0));
}

export async function getStats(userId: number) {
  const db = await getDb();
  return db
    .select({
      type: attempts.type,
      count: sql<number>`count(*)::int`,
      avg: sql<number>`coalesce(round(avg(${attempts.score})), 0)::int`,
      best: sql<number>`coalesce(max(${attempts.score}), 0)::int`,
      solved: sql<number>`coalesce(sum(${attempts.total}), 0)::int`,
    })
    .from(attempts)
    .where(eq(attempts.userId, userId))
    .groupBy(attempts.type);
}

/** 최근 응시 점수 추이 (오래된 순) */
export async function getScoreTrend(userId: number, limit = 15) {
  const db = await getDb();
  const rows = await db
    .select({
      id: attempts.id,
      type: attempts.type,
      score: attempts.score,
      createdAt: attempts.createdAt,
      certName: sql<string>`coalesce(${certifications.shortName}, ${certifications.name})`,
    })
    .from(attempts)
    .innerJoin(certifications, eq(attempts.certId, certifications.id))
    .where(eq(attempts.userId, userId))
    .orderBy(desc(attempts.createdAt))
    .limit(limit);
  return rows.reverse();
}
