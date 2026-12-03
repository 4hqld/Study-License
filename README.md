# Study License

IT 자격증 정보 · 시험 일정 확인 · 모의고사로 공부하는 사이트

- **자격증 정보**: 분야별 IT 자격증의 시행기관, 과목, 합격기준, 응시료
- **시험 일정**: 원서접수·시험·발표 일정 목록/달력, 상태(접수중·시험예정 등)와 D-day
- **모의고사**: 과목·문항 수 선택, 제한 시간, 서버 채점, 문항별 해설, 과목별 정답률
- **회원가입 / 로그인**: 아이디·비밀번호 계정, 응시 기록·오답노트를 계정별로 저장 (비밀번호 scrypt 해시, DB 세션)
- **모의고사 필기 / 실기**: 필기는 4지선다 자동 채점과 과락 판정, 실기는 주관식 답안 입력 후 모범답안 비교 (자동 채점 + 직접 채점)
- **대시보드 / 오답노트**: 필기·실기 진도율, 득점 추이 차트, 응시 기록, 최근 오답만 다시 풀기
- **관리자(/admin)**: 일정·문제(필기/실기)·자격증 관리, 회원 목록 (`ADMIN_USERNAMES` 에 등록된 아이디)

## 기술 스택

- Next.js 16 (App Router, Server Actions) + Tailwind CSS v4
- Drizzle ORM + Postgres
  - 운영: Vercel Marketplace **Neon Postgres** (`DATABASE_URL`)
  - 로컬: `DATABASE_URL` 이 없으면 PGlite(임베디드 Postgres, `./.pglite`) 자동 사용
- 배포: Vercel

## 로컬 실행

```bash
npm install
npm run db:setup     # 마이그레이션 + 시드 데이터
npm run dev          # http://localhost:3000
```

관리자 페이지를 쓰려면 `.env.local` 에 `ADMIN_USERNAMES=내아이디` 를 추가한 뒤 그 아이디로 회원가입하세요.

## Vercel 배포

1. Vercel 대시보드 → **Add New → Project** → GitHub `Study-License` 저장소 Import
2. 프로젝트 **Storage** 탭 → **Create Database → Neon (Postgres)** 생성 후 프로젝트에 연결
   (`DATABASE_URL` 환경변수가 자동으로 추가됨)
3. **Settings → Environment Variables** 에 `ADMIN_USERNAMES` 추가 (관리자로 쓸 아이디, 쉼표 구분)
4. **Deployments → Redeploy**

빌드 시 `vercel-build` 스크립트가 실행되어 **마이그레이션 → 시드(비어 있는 데이터만 추가) → next build** 순으로 진행됩니다.
시드는 자격증 정보·문제를 덮어쓰지 않으므로 관리자 페이지에서 수정한 내용이 유지됩니다. 단, 시험 일정은 (연도·회차·구분) 기준으로 없는 일정을 추가하고 기존 일정의 날짜를 시드 값으로 갱신합니다(관리자 페이지에서 삭제한 일정도 시드에 있으면 다시 추가됨).

> DB 를 연결하지 않고 배포하면 마이그레이션·시드를 건너뛰고 빌드는 성공하며, 사이트에는 DB 연결 안내가 표시됩니다.
> DB 연결 후에는 반드시 **Redeploy** 해야 환경변수가 적용되고 테이블이 생성됩니다.
> 접속 문자열은 `DATABASE_URL`, `POSTGRES_URL`, 또는 접두사가 붙은 `*_DATABASE_URL` 이름을 모두 인식합니다.

CLI 로 배포하려면:

```bash
npm i -g vercel
vercel login
vercel link
vercel env pull .env.local   # 로컬에서 운영 DB 사용 시
vercel --prod
```

## DB 스크립트

| 명령 | 설명 |
| --- | --- |
| `npm run db:generate` | 스키마(`src/db/schema.ts`) 변경 후 마이그레이션 SQL 생성 |
| `npm run db:migrate` | 마이그레이션 적용 |
| `npm run db:seed` | 비어 있는 데이터만 시드 |
| `npm run db:seed -- --update` | 자격증 정보를 시드 파일 내용으로 덮어쓰기 |
| `npm run db:seed -- --reset` | 일정·문제를 지우고 시드로 다시 채우기 (응시기록 유지) |

## 데이터 관련 안내

- 시드 일정(`scripts/seed-data.ts`)은 2026년 10월 기준 커뮤니티·교육기관 정리 자료를 바탕으로 했으며 공식 공고와 다를 수 있습니다. 운영 전 Q-Net, 데이터자격검정(dataq.or.kr) 등 공식 공고로 확인·수정하세요.
- 출처가 "AI 작성 문제"인 문항은 AI로 작성한 연습 문제입니다. (이전 이름: "자체 연습문제" — 시드 실행 시 자동으로 바뀝니다)
  - `scripts/data/ai/` 의 회차별 문항 파일(`eip27-r<회차>-s<과목>.json`)은 출처가 "AI 작성 문제 1회", "AI 작성 문제 2회"처럼 회차로 구분됩니다.
  - 실기 문항은 `scripts/data/ai/eip27-practical-r<회차>.json` 에 있으며, 같은 방식으로 회차가 출처에 붙습니다.

## 구조

```
src/
  app/
    page.tsx               홈 (접수중 알림, 다가오는 일정, 자격증)
    certs/                 자격증 목록·상세
    schedule/              시험 일정 (목록/달력)
    exams/                 모의고사 선택·응시
    login/                 로그인·회원가입 (actions.ts)
    history/               대시보드, 결과 상세, 오답노트
    admin/                 관리자 (actions.ts, forms.tsx)
    actions/exam.ts        출제·채점 Server Actions
  components/              UI 컴포넌트, 시험 진행(exam-runner)
  db/                      Drizzle 스키마, DB 클라이언트
  lib/                     쿼리, 날짜/일정 상태, 인증(auth.ts), 채점(grading.ts)
scripts/                   migrate / seed / seed-data(필기) / seed-practical(실기)
drizzle/                   마이그레이션 SQL
```
