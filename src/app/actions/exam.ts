"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { attempts, certifications, questions, type AttemptAnswer } from "@/db/schema";
import { ensureClientId } from "@/lib/session";

export type ExamQuestion = {
  id: number;
  subject: string;
  question: string;
  choices: string[];
};

/** 문제를 무작위로 뽑아 반환 (정답·해설 제외) */
export async function startExam(input: {
  slug: string;
  count: number;
  subject?: string | null;
  questionIds?: number[];
}): Promise<{ questions: ExamQuestion[] } | { error: string }> {
  const db = await getDb();
  const [cert] = await db
    .select({ id: certifications.id })
    .from(certifications)
    .where(eq(certifications.slug, input.slug));
  if (!cert) return { error: "존재하지 않는 자격증입니다." };

  const count = Math.max(1, Math.min(100, Math.floor(input.count) || 10));
  const conds = [eq(questions.certId, cert.id)];
  if (input.subject) conds.push(eq(questions.subject, input.subject));
  if (input.questionIds?.length) conds.push(inArray(questions.id, input.questionIds.slice(0, 200)));

  const rows = await db
    .select({
      id: questions.id,
      subject: questions.subject,
      question: questions.question,
      choices: questions.choices,
    })
    .from(questions)
    .where(and(...conds))
    .orderBy(sql`random()`)
    .limit(count);

  if (!rows.length) return { error: "출제할 문제가 없습니다." };
  return { questions: rows };
}

export type ExamResult = { attemptId: number } | { error: string };

/** 서버에서 채점 후 응시 기록 저장 */
export async function submitExam(input: {
  slug: string;
  answers: { questionId: number; selected: number | null }[];
  durationSec: number;
}): Promise<ExamResult> {
  if (!input.answers.length || input.answers.length > 100) return { error: "잘못된 요청입니다." };
  const db = await getDb();
  const [cert] = await db
    .select({ id: certifications.id })
    .from(certifications)
    .where(eq(certifications.slug, input.slug));
  if (!cert) return { error: "존재하지 않는 자격증입니다." };

  const ids = [...new Set(input.answers.map((a) => a.questionId))];
  const qs = await db
    .select({ id: questions.id, answer: questions.answer })
    .from(questions)
    .where(and(eq(questions.certId, cert.id), inArray(questions.id, ids)));
  const answerMap = new Map(qs.map((q) => [q.id, q.answer]));

  const graded: AttemptAnswer[] = input.answers
    .filter((a) => answerMap.has(a.questionId))
    .map((a) => ({
      questionId: a.questionId,
      selected: a.selected,
      correct: a.selected !== null && a.selected === answerMap.get(a.questionId),
    }));
  if (!graded.length) return { error: "채점할 문제가 없습니다." };

  const correct = graded.filter((g) => g.correct).length;
  const clientId = await ensureClientId();
  const [row] = await db
    .insert(attempts)
    .values({
      certId: cert.id,
      clientId,
      total: graded.length,
      correct,
      score: Math.round((correct / graded.length) * 100),
      durationSec: Math.max(0, Math.min(60 * 60 * 6, Math.floor(input.durationSec))),
      answers: graded,
    })
    .returning({ id: attempts.id });

  return { attemptId: row.id };
}
