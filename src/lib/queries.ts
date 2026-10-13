import "server-only";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { attempts, certifications, questions, schedules } from "@/db/schema";

export async function listCerts(field?: string) {
  const db = await getDb();
  const rows = await db
    .select({
      cert: certifications,
      questionCount: sql<number>`count(${questions.id})::int`,
    })
    .from(certifications)
    .leftJoin(questions, eq(questions.certId, certifications.id))
    .where(field ? eq(certifications.field, field) : undefined)
    .groupBy(certifications.id)
    .orderBy(asc(certifications.id));
  return rows.map((r) => ({ ...r.cert, questionCount: r.questionCount }));
}

export async function listFields(): Promise<string[]> {
  const db = await getDb();
  const rows = await db
    .selectDistinct({ field: certifications.field })
    .from(certifications)
    .orderBy(asc(certifications.field));
  return rows.map((r) => r.field);
}

export async function getCertBySlug(slug: string) {
  const db = await getDb();
  const [cert] = await db.select().from(certifications).where(eq(certifications.slug, slug));
  return cert ?? null;
}

export async function getSchedulesForCert(certId: number) {
  const db = await getDb();
  return db
    .select()
    .from(schedules)
    .where(eq(schedules.certId, certId))
    .orderBy(desc(schedules.year), asc(sql`coalesce(${schedules.regStart}, ${schedules.examStart})`));
}

export async function listSchedulesWithCert(field?: string) {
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
      },
    })
    .from(schedules)
    .innerJoin(certifications, eq(schedules.certId, certifications.id))
    .where(field ? eq(certifications.field, field) : undefined)
    .orderBy(asc(sql`coalesce(${schedules.regStart}, ${schedules.examStart}, ${schedules.resultDate})`));
}

export async function getQuestionSubjects(certId: number) {
  const db = await getDb();
  return db
    .select({ subject: questions.subject, count: sql<number>`count(*)::int` })
    .from(questions)
    .where(eq(questions.certId, certId))
    .groupBy(questions.subject)
    .orderBy(asc(questions.subject));
}

export async function getQuestionsByIds(ids: number[]) {
  if (!ids.length) return [];
  const db = await getDb();
  return db.select().from(questions).where(inArray(questions.id, ids));
}

export async function listAttempts(clientId: string) {
  const db = await getDb();
  return db
    .select({
      attempt: {
        id: attempts.id,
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
    .where(eq(attempts.clientId, clientId))
    .orderBy(desc(attempts.createdAt))
    .limit(100);
}

export async function getAttempt(id: number, clientId: string) {
  const db = await getDb();
  const [row] = await db
    .select({ attempt: attempts, cert: certifications })
    .from(attempts)
    .innerJoin(certifications, eq(attempts.certId, certifications.id))
    .where(and(eq(attempts.id, id), eq(attempts.clientId, clientId)));
  return row ?? null;
}

/**
 * 오답노트: 사용자가 푼 문제 중 "가장 최근 응답이 오답"인 문제 목록
 */
export async function getWrongNotes(clientId: string) {
  const db = await getDb();
  const rows = await db
    .select({ answers: attempts.answers, certId: attempts.certId, createdAt: attempts.createdAt })
    .from(attempts)
    .where(eq(attempts.clientId, clientId))
    .orderBy(asc(attempts.createdAt));

  const latest = new Map<number, { correct: boolean; selected: number | null; wrongCount: number }>();
  for (const r of rows) {
    for (const a of r.answers) {
      const prev = latest.get(a.questionId);
      latest.set(a.questionId, {
        correct: a.correct,
        selected: a.selected,
        wrongCount: (prev?.wrongCount ?? 0) + (a.correct ? 0 : 1),
      });
    }
  }
  const wrongIds = [...latest.entries()].filter(([, v]) => !v.correct).map(([id]) => id);
  if (!wrongIds.length) return [];

  const qs = await db
    .select({ q: questions, cert: { slug: certifications.slug, name: certifications.name, shortName: certifications.shortName } })
    .from(questions)
    .innerJoin(certifications, eq(questions.certId, certifications.id))
    .where(inArray(questions.id, wrongIds));

  return qs.map(({ q, cert }) => ({ ...q, cert, ...latest.get(q.id)! }));
}

export async function getStats(clientId: string) {
  const db = await getDb();
  const [row] = await db
    .select({
      count: sql<number>`count(*)::int`,
      avg: sql<number>`coalesce(round(avg(${attempts.score})), 0)::int`,
      best: sql<number>`coalesce(max(${attempts.score}), 0)::int`,
      solved: sql<number>`coalesce(sum(${attempts.total}), 0)::int`,
    })
    .from(attempts)
    .where(eq(attempts.clientId, clientId));
  return row;
}
