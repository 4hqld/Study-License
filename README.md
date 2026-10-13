# Study License

IT 자격증 정보 · 시험 일정 확인 · 모의고사로 공부하는 사이트

- **자격증 정보**: 분야별 IT 자격증의 시행기관, 과목, 합격기준, 응시료
- **시험 일정**: 원서접수·시험·발표 일정 목록/달력, 상태(접수중·시험예정 등)와 D-day
- **모의고사**: 과목·문항 수 선택, 제한 시간, 서버 채점, 문항별 해설, 과목별 정답률
- **내 기록 / 오답노트**: 로그인 없이 브라우저 쿠키로 응시 기록 저장, 최근 오답만 다시 풀기
- **관리자(/admin)**: 일정·문제·자격증 추가/삭제 (`ADMIN_PASSWORD`)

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

관리자 페이지를 쓰려면 `.env.local` 에 `ADMIN_PASSWORD=원하는비밀번호` 를 추가하세요.

## Vercel 배포

1. Vercel 대시보드 → **Add New → Project** → GitHub `Study-License` 저장소 Import
2. 프로젝트 **Storage** 탭 → **Create Database → Neon (Postgres)** 생성 후 프로젝트에 연결
   (`DATABASE_URL` 환경변수가 자동으로 추가됨)
3. **Settings → Environment Variables** 에 `ADMIN_PASSWORD` 추가
4. **Deployments → Redeploy**

빌드 시 `vercel-build` 스크립트가 실행되어 **마이그레이션 → 시드(비어 있는 데이터만 추가) → next build** 순으로 진행됩니다.
시드는 이미 있는 데이터를 덮어쓰지 않으므로 관리자 페이지에서 수정한 내용이 유지됩니다.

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
- 모의고사 문항은 이 프로젝트를 위해 새로 작성한 연습 문제이며 실제 기출문제가 아닙니다.

## 구조

```
src/
  app/
    page.tsx               홈 (접수중 알림, 다가오는 일정, 자격증)
    certs/                 자격증 목록·상세
    schedule/              시험 일정 (목록/달력)
    exams/                 모의고사 선택·응시
    history/               응시 기록, 결과 상세, 오답노트
    admin/                 관리자 (actions.ts, forms.tsx)
    actions/exam.ts        출제·채점 Server Actions
  components/              UI 컴포넌트, 시험 진행(exam-runner)
  db/                      Drizzle 스키마, DB 클라이언트
  lib/                     쿼리, 날짜/일정 상태, 세션(쿠키)
scripts/                   migrate / seed / seed-data
drizzle/                   마이그레이션 SQL
```
