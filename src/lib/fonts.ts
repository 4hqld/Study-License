import { IBM_Plex_Mono, IBM_Plex_Sans_KR } from "next/font/google";

/**
 * IBM Plex 글꼴 (IT 느낌). 본문·UI 는 Pretendard(src/app/pretendard.css).
 * - 제목(h1~h4)·로고: IBM Plex Sans KR (제목에서 쓰는 600·700 만)
 * - 코드(font-mono): IBM Plex Mono
 * - next/font 가 빌드 때 내려받아 사이트에서 직접 제공하므로 Google Fonts 외부 요청은 없다.
 * - 한글은 subsets 로 지정할 수 없어 preload 하지 않고, 브라우저가 필요한 글자 구간만 받는다.
 * - layout.tsx 에서 <html> 에 variable 클래스를 달고, globals.css 의 --font-display / --font-mono 가 참조한다.
 */
export const plexSans = IBM_Plex_Sans_KR({
  weight: ["600", "700"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-plex-sans",
});

export const plexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-plex-mono",
});
