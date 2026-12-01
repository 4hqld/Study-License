import { IBM_Plex_Mono, IBM_Plex_Sans_KR } from "next/font/google";

/**
 * 사이트 글꼴: IBM Plex 계열로 통일 (IT 느낌)
 * - 본문·제목·UI: IBM Plex Sans KR (400·500·600·700, 사이트에서 쓰는 굵기와 같음)
 * - 코드·숫자 강조(font-mono): IBM Plex Mono
 * - next/font 가 빌드 때 내려받아 사이트에서 직접 제공하므로 Google Fonts 외부 요청은 없다.
 * - 한글은 subsets 로 지정할 수 없어 preload 하지 않고, 브라우저가 필요한 글자 구간만 받는다.
 * - layout.tsx 에서 <html> 에 variable 클래스를 달고, globals.css 의 --font-sans / --font-mono 가 참조한다.
 */
export const plexSans = IBM_Plex_Sans_KR({
  weight: ["400", "500", "600", "700"],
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
