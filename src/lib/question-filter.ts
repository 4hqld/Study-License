import { isNull, type SQL } from "drizzle-orm";
import { questions } from "@/db/schema";

/**
 * 외부 파일에서 가져온 문항(externalId 가 있는 문항, 예: scripts/data/<파일 이름>.json)을 출제할지 여부.
 * false 이면 DB 에는 남겨 두되 모의고사 출제·문항 수·오답노트·진도율에서 제외한다.
 * (지난 응시 기록 화면과 관리자 페이지에서는 계속 보인다.)
 */
export const SHOW_IMPORTED_QUESTIONS = false;

/** 출제 대상 문항 조건. 모두 출제할 때는 undefined (drizzle 의 and() 가 무시함) */
export const activeQuestion: SQL | undefined = SHOW_IMPORTED_QUESTIONS ? undefined : isNull(questions.externalId);
