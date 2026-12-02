"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { attempts, certifications, questions, type AttemptAnswer, type ExamType } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { gradePractical } from "@/lib/grading";
import { activeQuestion } from "@/lib/question-filter";
import { pickBalanced } from "@/lib/exam-pick";

export type ExamQuestion = {
  id: number;
  subject: string;
  question: string;
  code: string | null;
  choices: string[];
  source: string | null;
};

function asType(v: unknown): ExamType {
  return v === "practical" ? "practical" : "written";
}

/** 문제를 무작위로 뽑아 반환 (정답·해설 제외). 필기 전체 과목 출제는 과목별 균등 출제 */
export async function startExam(input: {
  slug: string;
  type: ExamType;
  count: number;
  subject?: string | null;
  source?: string | null;
  questionIds?: number[];
}): Promise<{ questions: ExamQuestion[] } | { error: string }> {
  if (!(await getCurrentUser())) return { error: "로그인이 필요합니다." };
  const db = await getDb();
  const [cert] = await db
    .select({ id: certifications.id, subjects: certifications.subjects })
    .from(certifications)
    .where(eq(certifications.slug, input.slug));
  if (!cert) return { error: "존재하지 않는 자격증입니다." };

  const type = asType(input.type);
  const count = Math.max(1, Math.min(100, Math.floor(input.count) || 10));
  const conds = [eq(questions.certId, cert.id), eq(questions.type, type)];
  if (activeQuestion) conds.push(activeQuestion);
  if (input.subject) conds.push(eq(questions.subject, input.subject));
  if (input.source) conds.push(eq(questions.source, input.source));
  if (input.questionIds?.length) conds.push(inArray(questions.id, input.questionIds.slice(0, 200)));

  // 후보 문항의 id·과목만 무작위 순서로 가져와 고른 뒤, 고른 문항의 본문을 조회한다
  const candidates = await db
    .select({ id: questions.id, subject: questions.subject })
    .from(questions)
    .where(and(...conds))
    .orderBy(sql`random()`);
  const balanced = type === "written" && !input.subject && !input.questionIds?.length;
  const picked = balanced ? pickBalanced(candidates, count, cert.subjects) : candidates.slice(0, count);
  if (!picked.length) return { error: "출제할 문제가 없습니다." };

  const rows = await db
    .select({
      id: questions.id,
      subject: questions.subject,
      question: questions.question,
      code: questions.code,
      choices: questions.choices,
      source: questions.source,
    })
    .from(questions)
    .where(
      inArray(
        questions.id,
        picked.map((p) => p.id),
      ),
    );
  const byId = new Map(rows.map((r) => [r.id, r]));
  return { questions: picked.flatMap((p) => byId.get(p.id) ?? []) };
}

export type ExamResult = { attemptId: number } | { error: string };

/** 서버에서 채점 후 응시 기록 저장 */
export async function submitExam(input: {
  slug: string;
  type: ExamType;
  answers: { questionId: number; selected?: number | null; text?: string | null }[];
  durationSec: number;
}): Promise<ExamResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "로그인이 만료되었습니다. 다시 로그인해 주세요." };
  if (!input.answers.length || input.answers.length > 100) return { error: "잘못된 요청입니다." };
  const type = asType(input.type);

  const db = await getDb();
  const [cert] = await db
    .select({ id: certifications.id })
    .from(certifications)
    .where(eq(certifications.slug, input.slug));
  if (!cert) return { error: "존재하지 않는 자격증입니다." };

  const ids = [...new Set(input.answers.map((a) => a.questionId))];
  const qs = await db
    .select()
    .from(questions)
    .where(and(eq(questions.certId, cert.id), eq(questions.type, type), inArray(questions.id, ids)));
  const qMap = new Map(qs.map((q) => [q.id, q]));

  const graded: AttemptAnswer[] = input.answers
    .filter((a) => qMap.has(a.questionId))
    .map((a) => {
      const q = qMap.get(a.questionId)!;
      if (type === "written") {
        const selected = typeof a.selected === "number" ? a.selected : null;
        return { questionId: q.id, selected, correct: selected !== null && selected === q.answer };
      }
      const text = (a.text ?? "").slice(0, 4000).trim() || null;
      return { questionId: q.id, text, correct: gradePractical(text, q) };
    });
  if (!graded.length) return { error: "채점할 문제가 없습니다." };

  const correct = graded.filter((g) => g.correct).length;
  const [row] = await db
    .insert(attempts)
    .values({
      certId: cert.id,
      userId: user.id,
      type,
      total: graded.length,
      correct,
      score: Math.round((correct / graded.length) * 100),
      durationSec: Math.max(0, Math.min(60 * 60 * 6, Math.floor(input.durationSec))),
      answers: graded,
    })
    .returning({ id: attempts.id });

  return { attemptId: row.id };
}

/** 실기: 자동 채점 결과를 사용자가 직접 정답/오답으로 변경 (서술형 답안 자기 채점) */
export async function markPracticalAnswer(fd: FormData) {
  const user = await getCurrentUser();
  if (!user) return;
  const attemptId = Number(fd.get("attemptId"));
  const questionId = Number(fd.get("questionId"));
  const correct = fd.get("correct") === "1";

  const db = await getDb();
  const [a] = await db
    .select()
    .from(attempts)
    .where(and(eq(attempts.id, attemptId), eq(attempts.userId, user.id)));
  if (!a || a.type !== "practical") return;

  const answers = a.answers.map((x) => (x.questionId === questionId ? { ...x, correct, selfMarked: true } : x));
  const nCorrect = answers.filter((x) => x.correct).length;
  await db
    .update(attempts)
    .set({ answers, correct: nCorrect, score: Math.round((nCorrect / answers.length) * 100) })
    .where(eq(attempts.id, a.id));
  revalidatePath(`/history/${a.id}`);
}
