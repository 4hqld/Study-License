import { Gowun_Batang } from "next/font/google";

/**
 * 고운바탕(명조): 학습 가이드의 글 제목·소제목에만 쓴다.
 * - 본문과 UI(표, 카드, 버튼)는 Pretendard(src/app/pretendard.css)를 그대로 쓴다.
 * - next/font 가 빌드 때 내려받아 사이트에서 직접 제공하므로 Google Fonts 외부 요청은 없다.
 * - 한글은 subsets 로 지정할 수 없어 preload 하지 않고, 브라우저가 필요한 글자 구간만 받는다.
 */
export const gowunBatang = Gowun_Batang({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});
