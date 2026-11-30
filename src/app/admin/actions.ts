"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/queries";
import { getDb } from "@/db";
import { certifications, questions, schedules } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export type FormState = { ok?: boolean; error?: string; message?: string } | undefined;

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}
function optStr(fd: FormData, key: string): string | null {
  return str(fd, key) || null;
}
function optDate(fd: FormData, key: string): string | null {
  const v = str(fd, key);
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
}

export async function createScheduleAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const certId = Number(str(fd, "certId"));
  const year = Number(str(fd, "year"));
  const round = str(fd, "round");
  const stage = str(fd, "stage") || "단일";
  if (!certId || !year || !round) return { error: "자격증, 연도, 회차는 필수입니다." };
  const values = {
    certId,
    year,
    round,
    stage,
    regStart: optDate(fd, "regStart"),
    regEnd: optDate(fd, "regEnd"),
    examStart: optDate(fd, "examStart"),
    examEnd: optDate(fd, "examEnd"),
    resultDate: optDate(fd, "resultDate"),
    note: optStr(fd, "note"),
  };
  if (!values.regStart && !values.examStart && !values.resultDate) {
    return { error: "접수·시험·발표 중 하나 이상의 날짜를 입력하세요." };
  }
  const db = await getDb();
  await db.insert(schedules).values(values);
  refreshPublicData();
  return { ok: true, message: "일정을 추가했습니다." };
}

export async function deleteScheduleAction(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const db = await getDb();
  await db.delete(schedules).where(eq(schedules.id, id));
  refreshPublicData();
}

export async function createQuestionAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const certId = Number(str(fd, "certId"));
  const type = str(fd, "type") === "practical" ? "practical" : "written";
  const subject = str(fd, "subject");
  const question = str(fd, "question");
  const code = optStr(fd, "code");
  const source = optStr(fd, "source");
  const explanation = str(fd, "explanation");
  if (!certId || !subject || !question) return { error: "자격증, 과목, 문제는 필수입니다." };

  const db = await getDb();
  if (type === "written") {
    const choices = [1, 2, 3, 4, 5].map((i) => str(fd, `choice${i}`)).filter(Boolean);
    const answerNo = Number(str(fd, "answer"));
    if (choices.length < 2) return { error: "보기를 2개 이상 입력하세요." };
    if (!answerNo || answerNo < 1 || answerNo > choices.length) {
      return { error: `정답 번호는 1 ~ ${choices.length} 사이여야 합니다.` };
    }
    await db.insert(questions).values({ certId, type, subject, question, code, source, choices, answer: answerNo - 1, explanation });
  } else {
    const answerText = str(fd, "answerText");
    if (!answerText) return { error: "실기 문제는 모범답안이 필수입니다." };
    const acceptedAnswers = str(fd, "acceptedAnswers")
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    await db.insert(questions).values({ certId, type, subject, question, code, source, answerText, acceptedAnswers, explanation });
  }
  refreshPublicData();
  return { ok: true, message: "문제를 추가했습니다." };
}

export async function deleteQuestionAction(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const db = await getDb();
  await db.delete(questions).where(eq(questions.id, id));
  refreshPublicData();
}

/** 자격증 추가·수정 폼 값 검증 및 변환 */
function parseCert(fd: FormData) {
  const slug = str(fd, "slug").toLowerCase();
  const name = str(fd, "name");
  if (!/^[a-z0-9-]+$/.test(slug)) return { error: "슬러그는 영문 소문자, 숫자, 하이픈만 사용할 수 있습니다." } as const;
  if (!name) return { error: "자격증 이름은 필수입니다." } as const;
  const values = {
    slug,
    name,
    shortName: optStr(fd, "shortName"),
    category: str(fd, "category") || "민간",
    field: str(fd, "field") || "개발",
    issuer: str(fd, "issuer") || "-",
    description: str(fd, "description") || "",
    subjects: str(fd, "subjects")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    eligibility: optStr(fd, "eligibility"),
    passCriteria: optStr(fd, "passCriteria"),
    fee: optStr(fd, "fee"),
    officialUrl: optStr(fd, "officialUrl"),
    difficulty: Math.min(5, Math.max(1, Number(str(fd, "difficulty")) || 3)),
  };
  return { values } as const;
}

export async function createCertAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseCert(fd);
  if ("error" in parsed) return { error: parsed.error };
  const db = await getDb();
  const [dup] = await db
    .select({ id: certifications.id })
    .from(certifications)
    .where(eq(certifications.slug, parsed.values.slug));
  if (dup) return { error: "이미 존재하는 슬러그입니다." };
  await db.insert(certifications).values(parsed.values);
  refreshPublicData();
  return { ok: true, message: "자격증을 추가했습니다." };
}

export async function updateCertAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(str(fd, "id"));
  if (!id) return { error: "수정할 자격증이 없습니다." };
  const parsed = parseCert(fd);
  if ("error" in parsed) return { error: parsed.error };
  const db = await getDb();
  const [dup] = await db
    .select({ id: certifications.id })
    .from(certifications)
    .where(and(eq(certifications.slug, parsed.values.slug), ne(certifications.id, id)));
  if (dup) return { error: "다른 자격증이 이미 쓰고 있는 슬러그입니다." };
  const res = await db
    .update(certifications)
    .set(parsed.values)
    .where(eq(certifications.id, id))
    .returning({ id: certifications.id });
  if (!res.length) return { error: "자격증을 찾을 수 없습니다. 이미 삭제되었을 수 있습니다." };
  refreshPublicData();
  return { ok: true, message: "자격증 정보를 저장했습니다." };
}

export async function deleteCertAction(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const db = await getDb();
  await db.delete(certifications).where(eq(certifications.id, id));
  refreshPublicData();
}

/**
 * 공개 데이터 캐시(src/lib/queries.ts) 를 즉시 만료시키고 페이지를 다시 그린다.
 * - 자격증 삭제는 일정·문항까지 함께 지우므로(cascade) 태그를 나누지 않고 모두 만료한다.
 * - 관리자가 저장 직후 바뀐 내용을 바로 확인할 수 있도록 stale 응답 없이 만료한다.
 */
function refreshPublicData() {
  for (const tag of Object.values(CACHE_TAGS)) revalidateTag(tag, { expire: 0 });
  revalidatePath("/", "layout");
}
