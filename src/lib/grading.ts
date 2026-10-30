import type { Question } from "@/db/schema";

/** 비교용 정규화: 대소문자·공백·따옴표·끝 마침표 차이 무시 */
export function normalizeAnswer(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[“”"'‘’`]/g, "")
    .replace(/\s+/g, "")
    .replace(/[.。]+$/, "");
}

/** 실기 자동 채점: 인정 답안(acceptedAnswers) 또는 모범답안(answerText)과 정규화 후 일치하면 정답 */
export function gradePractical(text: string | null, q: Pick<Question, "acceptedAnswers" | "answerText">): boolean {
  if (!text) return false;
  const mine = normalizeAnswer(text);
  if (!mine) return false;
  const candidates = [...q.acceptedAnswers, ...(q.answerText ? [q.answerText] : [])];
  return candidates.some((c) => normalizeAnswer(c) === mine);
}

/**
 * 필기 기준 충족 여부: 과목별 40% 이상 + 전체 60% 이상 (국가기술자격 필기 기준을 참고용으로 적용)
 */
export function writtenPassJudgement(bySubject: { total: number; correct: number }[], score: number) {
  const failedSubjects = bySubject.filter((s) => s.total > 0 && s.correct / s.total < 0.4).length;
  return { pass: score >= 60 && failedSubjects === 0, failedSubjects };
}
