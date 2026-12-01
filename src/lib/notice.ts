/**
 * 홈 상단 공지 배너 설정
 * - 공지를 바꾸면 id 도 바꾼다. 이전 공지를 닫은 사람에게도 새 공지가 보인다.
 * - until (YYYY-MM-DD, 한국 시간) 이 지나면 자동으로 내려간다.
 * - 닫으면 쿠키(NOTICE_COOKIE)에 id 를 1일간 저장한다. /cookies 페이지에 안내되어 있다.
 */
export const NOTICE_COOKIE = "sl_notice";

export type SiteNotice = {
  id: string;
  /** 굵게 표시할 짧은 제목 */
  title: string;
  /** 제목 뒤에 이어지는 설명 */
  text: string;
  href: string;
  linkLabel: string;
  until: string;
};

export const SITE_NOTICE: SiteNotice | null = {
  id: "hrdk-cheating-2026-11",
  title: "국가기술자격시험 부정행위 예방 조치 강화",
  text: "2026. 11. 21.부터 스마트안경·초소형카메라 등 전자기기 점검이 강화되고, 시험 중 휴대전화가 울리면 시험이 무효 처리될 수 있습니다.",
  href: "/guides/exam-cheating-prevention-2026",
  linkLabel: "자세히 보기",
  until: "2027-02-28",
};

/** 오늘(한국 시간 YYYY-MM-DD) 기준으로 보여 줄 공지. 닫은 공지나 기간이 지난 공지는 null */
export function activeNotice(today: string, dismissedId: string | undefined): SiteNotice | null {
  if (!SITE_NOTICE) return null;
  if (today > SITE_NOTICE.until) return null;
  if (dismissedId === SITE_NOTICE.id) return null;
  return SITE_NOTICE;
}
