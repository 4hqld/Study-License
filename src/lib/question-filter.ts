import { isNull, notLike, or, type SQL } from "drizzle-orm";
import { questions } from "@/db/schema";

/**
 * 기출 복원 문항(externalId 가 "itce:" 로 시작, 예: scripts/data/<파일 이름>.json)을 출제할지 여부.
 * false 이면 DB 에는 남겨 두되 모의고사 출제·문항 수·오답노트·진도율에서 제외한다.
 * (지난 응시 기록 화면과 관리자 페이지에서는 계속 보인다.)
 * AI 생성 문항(scripts/data/ai/*.json, externalId 예: "EIP27-S1-0001")은 이 설정과 관계없이 출제한다.
 */
export const SHOW_IMPORTED_QUESTIONS = false;

/** 기출 복원 문항의 externalId 접두사 */
export const PAST_EXAM_ID_PREFIX = "itce:";

/** 출제 대상 문항 조건. 모두 출제할 때는 undefined (drizzle 의 and() 가 무시함) */
export const activeQuestion: SQL | undefined = SHOW_IMPORTED_QUESTIONS
  ? undefined
  : or(isNull(questions.externalId), notLike(questions.externalId, `${PAST_EXAM_ID_PREFIX}%`));
