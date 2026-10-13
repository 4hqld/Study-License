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

export const questions = pgTable(
  "questions",
  {
    id: serial("id").primaryKey(),
    certId: integer("cert_id")
      .notNull()
      .references(() => certifications.id, { onDelete: "cascade" }),
    subject: text("subject").notNull(),
    question: text("question").notNull(),
    choices: jsonb("choices").$type<string[]>().notNull(),
    answer: integer("answer").notNull(), // 0-based index
    explanation: text("explanation").notNull().default(""),
  },
  (t) => [index("questions_cert_idx").on(t.certId)],
);

export type AttemptAnswer = {
  questionId: number;
  selected: number | null;
  correct: boolean;
};

export const attempts = pgTable(
  "attempts",
  {
    id: serial("id").primaryKey(),
    certId: integer("cert_id")
      .notNull()
      .references(() => certifications.id, { onDelete: "cascade" }),
    clientId: text("client_id").notNull(),
    total: integer("total").notNull(),
    correct: integer("correct").notNull(),
    score: integer("score").notNull(), // 100점 환산
    durationSec: integer("duration_sec").notNull().default(0),
    answers: jsonb("answers").$type<AttemptAnswer[]>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("attempts_client_idx").on(t.clientId)],
);

export type Certification = typeof certifications.$inferSelect;
export type Schedule = typeof schedules.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Attempt = typeof attempts.$inferSelect;
