import {
  pgTable,
  serial,
  text,
  integer,
  date,
  jsonb,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("user"), // user | admin
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable(
  "sessions",
  {
    // 쿠키에 담긴 토큰의 SHA-256 해시 (토큰 원문은 DB에 저장하지 않음)
    id: text("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const certifications = pgTable("certifications", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  shortName: text("short_name"),
  // 국가기술 | 국가공인 민간 | 민간 | 국제
  category: text("category").notNull(),
  // 개발 | 데이터 | 보안 | 네트워크 | 시스템 | 클라우드 | 사무
  field: text("field").notNull(),
  issuer: text("issuer").notNull(),
  description: text("description").notNull(),
  subjects: jsonb("subjects").$type<string[]>().notNull().default([]),
  eligibility: text("eligibility"),
  passCriteria: text("pass_criteria"),
  fee: text("fee"),
  officialUrl: text("official_url"),
  difficulty: integer("difficulty").notNull().default(3),
});

export const schedules = pgTable(
  "schedules",
  {
    id: serial("id").primaryKey(),
    certId: integer("cert_id")
      .notNull()
      .references(() => certifications.id, { onDelete: "cascade" }),
    year: integer("year").notNull(),
    round: text("round").notNull(), // 예: "3회", "제63회"
    stage: text("stage").notNull(), // 필기 | 실기 | 1차 | 2차 | 단일
    regStart: date("reg_start"),
    regEnd: date("reg_end"),
    examStart: date("exam_start"),
    examEnd: date("exam_end"),
    resultDate: date("result_date"),
    note: text("note"),
  },
  (t) => [index("schedules_cert_idx").on(t.certId)],
);

export type ExamType = "written" | "practical";
export const EXAM_TYPE_LABEL: Record<ExamType, string> = { written: "필기", practical: "실기" };

export type QuestionDifficulty = "EASY" | "MEDIUM" | "HARD";
export type QuestionKind = "CONCEPT" | "CODE_TRACE" | "SQL_QUERY" | "CASE_SCENARIO";

export const questions = pgTable(
  "questions",
  {
    id: serial("id").primaryKey(),
    certId: integer("cert_id")
      .notNull()
      .references(() => certifications.id, { onDelete: "cascade" }),
    // written: 객관식(보기 선택) | practical: 주관식(단답·서술·코드 결과)
    type: text("type").$type<ExamType>().notNull().default("written"),
    subject: text("subject").notNull(),
    question: text("question").notNull(),
    // 문제에 딸린 코드/SQL (선택)
    code: text("code"),
    // 필기: 보기 목록 / 실기: 빈 배열
    choices: jsonb("choices").$type<string[]>().notNull().default([]),
    // 필기: 정답 보기 index (0-based) / 실기: 사용 안 함
    answer: integer("answer").notNull().default(0),
    // 실기: 모범답안(화면 표시용)
    answerText: text("answer_text"),
    // 실기: 자동 채점 시 정답으로 인정할 답 목록 (공백·대소문자 무시 비교)
    acceptedAnswers: jsonb("accepted_answers").$type<string[]>().notNull().default([]),
    explanation: text("explanation").notNull().default(""),
    // 출처/회차 (예: "2025년 1회", "AI 작성 문제")
    source: text("source"),
    // 외부에서 가져온 문항 식별자 (중복 가져오기 방지)
    // "itce:..." = 기출 복원 문항(출제 제외) / "EIP27-S1-0001" 형식 = AI 생성 문항(scripts/data/ai/*.json)
    externalId: text("external_id").unique(),
    // AI 생성 문항 메타데이터 (직접 작성·기출 문항은 비어 있음)
    difficulty: text("difficulty").$type<QuestionDifficulty>(),
    questionType: text("question_type").$type<QuestionKind>(),
    majorTopic: text("major_topic"),
    minorTopic: text("minor_topic"),
    keywordTag: text("keyword_tag"),
    // code 의 언어 (c | java | python | sql | bash)
    codeLanguage: text("code_language"),
  },
  (t) => [index("questions_cert_idx").on(t.certId)],
);

export type AttemptAnswer = {
  questionId: number;
  selected?: number | null; // 필기
  text?: string | null; // 실기
  correct: boolean;
  selfMarked?: boolean; // 실기: 사용자가 직접 채점을 변경함
};

export const attempts = pgTable(
  "attempts",
  {
    id: serial("id").primaryKey(),
    certId: integer("cert_id")
      .notNull()
      .references(() => certifications.id, { onDelete: "cascade" }),
    userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
    // 로그인 도입 이전의 익명 기록 (로그인 시 계정으로 이전)
    clientId: text("client_id"),
    type: text("type").$type<ExamType>().notNull().default("written"),
    total: integer("total").notNull(),
    correct: integer("correct").notNull(),
    score: integer("score").notNull(), // 100점 환산
    durationSec: integer("duration_sec").notNull().default(0),
    answers: jsonb("answers").$type<AttemptAnswer[]>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("attempts_client_idx").on(t.clientId), index("attempts_user_idx").on(t.userId)],
);

export type User = typeof users.$inferSelect;
export type Certification = typeof certifications.$inferSelect;
export type Schedule = typeof schedules.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Attempt = typeof attempts.$inferSelect;
