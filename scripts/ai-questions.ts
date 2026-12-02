/**
 * AI 생성 필기 문항 (scripts/data/ai/*.json) → questions 테이블 행 변환
 *
 * 파일 이름: <자격증 접두사>-r<회차>-s<과목 번호>.json (예: eip27-r2-s1.json = 정보처리기사 2회 1과목)
 *   회차는 출처에 붙는다: "AI 작성 문제 2회". 2회차부터 question_id 는 "-R<회차>-" 를 포함해야 한다 (예: EIP27-R2-S1-0001).
 *   1회차 ID(EIP27-S1-0001)는 응시 기록이 문항을 가리키므로 바꾸지 않는다.
 *
 * 파일 형식: 문항 생성 프롬프트의 JSON 출력 스키마 그대로
 *   { subject_number, subject_name, questions: [{ question_id, ..., options, answer_index, explanation: {...} }] }
 *
 * DB 매핑
 *   question_id                   → externalId (중복 가져오기 방지)
 *   파일 이름의 회차              → source ("AI 작성 문제 N회")
 *   subject_name                  → subject (자격증 subjects 중 하나여야 함)
 *   question_text + context_box   → question (보기 박스는 "[보기]" 아래에 붙임)
 *   code_block                    → code, codeLanguage
 *   options / answer_index        → choices / answer (0-based)
 *   explanation{...}              → explanation (요약 + 정답 근거 + 선지별 해설을 한 텍스트로)
 *   difficulty, question_type, major/minor_topic, keyword_tag → 같은 이름의 메타 컬럼
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { QuestionDifficulty, QuestionKind } from "../src/db/schema";

export const AI_QUESTION_DIR = "scripts/data/ai";
export const AI_SOURCE = "AI 작성 문제";

type AiQuestion = {
  question_id: string;
  major_topic: string;
  minor_topic: string;
  keyword_tag: string;
  difficulty: QuestionDifficulty;
  question_type: QuestionKind;
  question_text: string;
  context_box: string | null;
  code_block: { language: string | null; code: string | null } | null;
  options: string[];
  answer_index: number;
  explanation: { summary: string; correct_reason: string; wrong_reasons: string[] };
  source_type: string;
};

type AiQuestionFile = {
  subject_number: number;
  subject_name: string;
  questions: AiQuestion[];
};

const FILE_NAME = /^([a-z0-9]+)-r(\d+)-s(\d+)\.json$/;

/** 파일 이름 접두사 → 자격증 slug */
const FILE_PREFIX_TO_CERT: Record<string, string> = {
  eip27: "engineer-information-processing",
};

const DIFFICULTIES: QuestionDifficulty[] = ["EASY", "MEDIUM", "HARD"];
const KINDS: QuestionKind[] = ["CONCEPT", "CODE_TRACE", "SQL_QUERY", "CASE_SCENARIO"];
const NUMS = ["①", "②", "③", "④"];

function buildQuestionText(q: AiQuestion): string {
  const ctx = q.context_box?.trim();
  return ctx ? `${q.question_text.trim()}\n\n[보기]\n${ctx}` : q.question_text.trim();
}

function buildExplanation(q: AiQuestion): string {
  const { summary, correct_reason, wrong_reasons } = q.explanation;
  const perOption = wrong_reasons
    .map((r, i) => `${NUMS[i]}${i === q.answer_index ? " (정답)" : ""} ${r.trim()}`)
    .join("\n");
  return [summary.trim(), correct_reason.trim(), `[선지별 해설]\n${perOption}`].join("\n\n");
}

function validate(file: string, data: AiQuestionFile, subjects: string[]) {
  const errors: string[] = [];
  if (!subjects.includes(data.subject_name)) {
    errors.push(`subject_name "${data.subject_name}" 이(가) 자격증 과목(${subjects.join(", ")})에 없음`);
  }
  for (const q of data.questions) {
    const at = q.question_id ?? "(id 없음)";
    if (!q.question_id) errors.push(`${at}: question_id 없음`);
    if (!q.question_text?.trim()) errors.push(`${at}: question_text 없음`);
    if (q.options?.length !== 4 || q.options.some((o) => !o?.trim())) errors.push(`${at}: options 는 비어 있지 않은 4개여야 함`);
    else if (new Set(q.options.map((o) => o.trim())).size !== 4) errors.push(`${at}: 중복된 선지가 있음`);
    if (!Number.isInteger(q.answer_index) || q.answer_index < 0 || q.answer_index > 3) errors.push(`${at}: answer_index 는 0~3`);
    if (q.explanation?.wrong_reasons?.length !== 4) errors.push(`${at}: wrong_reasons 는 4개여야 함`);
    if (!q.explanation?.summary?.trim() || !q.explanation?.correct_reason?.trim()) errors.push(`${at}: 해설 요약/정답 근거 없음`);
    if (!DIFFICULTIES.includes(q.difficulty)) errors.push(`${at}: difficulty "${q.difficulty}"`);
    if (!KINDS.includes(q.question_type)) errors.push(`${at}: question_type "${q.question_type}"`);
    if (q.source_type !== "AI_GENERATED") errors.push(`${at}: source_type "${q.source_type}"`);
  }
  if (errors.length) throw new Error(`${file} 검증 실패\n  - ${errors.join("\n  - ")}`);
}

export type AiQuestionRow = {
  externalId: string;
  type: "written";
  subject: string;
  source: string;
  question: string;
  code: string | null;
  codeLanguage: string | null;
  choices: string[];
  answer: number;
  explanation: string;
  difficulty: QuestionDifficulty;
  questionType: QuestionKind;
  majorTopic: string;
  minorTopic: string;
  keywordTag: string;
};

/**
 * 자격증별 AI 생성 문항을 모두 읽어 DB 행으로 변환한다. 형식이 잘못되면 예외를 던진다.
 * @param subjectsBySlug 자격증 slug → 과목 목록 (subject_name 검증용)
 */
export function loadAiQuestions(subjectsBySlug: Record<string, string[]>): Record<string, AiQuestionRow[]> {
  const result: Record<string, AiQuestionRow[]> = {};
  const seen = new Map<string, string>();
  const files = readdirSync(AI_QUESTION_DIR).filter((f) => f.endsWith(".json")).sort();
  for (const f of files) {
    const m = FILE_NAME.exec(f);
    if (!m) throw new Error(`${f}: 파일 이름은 <접두사>-r<회차>-s<과목>.json 형식이어야 함 (예: eip27-r2-s1.json)`);
    const [, prefix, roundStr, subjectNo] = m;
    const slug = FILE_PREFIX_TO_CERT[prefix];
    if (!slug) throw new Error(`${f}: 파일 이름 접두사로 자격증을 알 수 없음 (${Object.keys(FILE_PREFIX_TO_CERT).join(", ")})`);
    const round = Number(roundStr);
    const data = JSON.parse(readFileSync(join(AI_QUESTION_DIR, f), "utf8")) as AiQuestionFile;
    validate(f, data, subjectsBySlug[slug] ?? []);
    if (data.subject_number !== Number(subjectNo)) throw new Error(`${f}: subject_number ${data.subject_number} 가 파일 이름의 과목 번호와 다름`);
    if (round >= 2) {
      const bad = data.questions.filter((q) => !q.question_id.includes(`-R${round}-`)).map((q) => q.question_id);
      if (bad.length) throw new Error(`${f}: ${round}회차 question_id 는 "-R${round}-" 를 포함해야 함: ${bad.join(", ")}`);
    }
    const source = `${AI_SOURCE} ${round}회`;
    for (const q of data.questions) {
      const dup = seen.get(q.question_id);
      if (dup) throw new Error(`${f}: question_id ${q.question_id} 가 ${dup} 에도 있음`);
      seen.set(q.question_id, f);
      const code = q.code_block?.code?.trim() ? q.code_block.code : null;
      (result[slug] ??= []).push({
        externalId: q.question_id,
        type: "written",
        subject: data.subject_name,
        source,
        question: buildQuestionText(q),
        code,
        codeLanguage: code ? (q.code_block?.language ?? null) : null,
        choices: q.options.map((o) => o.trim()),
        answer: q.answer_index,
        explanation: buildExplanation(q),
        difficulty: q.difficulty,
        questionType: q.question_type,
        majorTopic: q.major_topic,
        minorTopic: q.minor_topic,
        keywordTag: q.keyword_tag,
      });
    }
  }
  return result;
}
