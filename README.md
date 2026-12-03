# Study License

**IT 자격증 정보 확인부터 시험 일정, 모의고사, 오답노트까지 한 곳에서 준비하는 사이트**

사이트 주소: [https://itcert-study.kr](https://itcert-study.kr)

![Study License 첫 화면](public/readme.png)

## 만든 이유

진로 탐색이 원활하지 않아 방황하던 한 친구를 생각하며 만들었습니다. 어떤 자격증이 있고 각각 어떤 분야로 이어지는지 한눈에 볼 수 있다면, 막연하던 고민이 조금은 구체적인 계획으로 바뀔 수 있지 않을까 생각했습니다.

자격증을 준비하려고 하면 시험 정보는 시행기관마다 흩어져 있고, 원서접수 날짜는 직접 챙겨야 하며, 문제를 풀어도 어느 과목이 약한지 기록이 남지 않습니다. Study License는 이 과정을 한 사이트에서 이어지게 만들었습니다.

## 주요 기능

| 기능 | 내용 |
| --- | --- |
| **자격증 정보** | 12종의 시행기관, 응시자격, 시험 과목, 합격기준, 응시료와 공식 사이트 링크. 상시 응시 자격증은 응시 방법을 안내 |
| **시험 일정** | 원서접수·시험·발표 일정을 목록과 달력으로 보고, ‘접수중’ ‘시험예정’ 같은 상태와 D-day 확인 |
| **모의고사 (필기)** | 회차·과목·문항 수를 골라 제한 시간 안에 풀기. 자동 채점, 과락 판정, 문항별 해설, 과목별 정답률. 전체 과목은 과목별로 같은 수만큼 출제 |
| **모의고사 (실기)** | 주관식 답을 입력하면 자동 채점하고, 모범답안과 비교해 직접 채점도 가능 |
| **대시보드 · 오답노트** | 자격증별 진도율, 득점 추이 차트, 응시 기록, 틀린 문제만 다시 풀기 (로그인 필요) |
| **학습 가이드** | 진로별 자격증 추천 순서, 과목별 공부 전략, 접수 체크리스트, 오답 복습법 등 7편 |
| **시험 소식 공지** | 시험 제도가 바뀌면 홈 상단 배너와 가이드로 안내 (예: 국가기술자격시험 부정행위 예방 조치 강화) |

다루는 자격증: 정보처리기사, 정보보안기사, 빅데이터분석기사, SQLD, ADsP, 리눅스마스터 2급, 네트워크관리사 2급, 컴퓨터활용능력 1급, AICE, CCNA, AWS SAA, VCP-VVF Admin

자격증 정보, 시험 일정, 학습 가이드는 가입 없이 볼 수 있습니다. 응시 기록을 저장하려면 아이디와 비밀번호만으로 가입하면 되며, 이메일이나 전화번호는 받지 않습니다.

## 정보처리기사 2027 개정 대응

2027년 1회부터 정보처리기사 필기는 5과목 100문항에서 **4과목 80문항**으로 바뀝니다. 사이트도 새 과목 체계로 바꾸고, 80문항을 고르면 과목별 20문항씩 출제되도록 했습니다.

- 필기 260문항 (AI 작성 문제 1~3회), 실기 60문항 (1~3회, 회차당 20문항)
- 문항은 AI의 도움을 받아 만들었고, 코드·SQL 문항은 직접 실행해 정답을 확인했습니다. 모든 문항에 출처를 표시합니다.

## 사용한 기술

- Next.js 16 (App Router, Server Actions), React 19, TypeScript
- Tailwind CSS v4
- Drizzle ORM + Postgres (운영: Neon, 로컬: PGlite)
- 배포: Vercel
- Google Analytics, Google Search Console, 네이버 서치어드바이저

## 방문자 수 (2026.11.10 ~ 12.07)

| 네이버 클릭 | 구글 클릭 | GA 활성 사용자 |
| --- | --- | --- |
| [__]회 | [__]회 | [__]명 |

> 세 숫자는 뜻이 달라 더하지 않습니다. GA는 2026년 11월 23일 태그를 넣은 날부터 집계됩니다.

---

## 개발자용 안내

### 로컬 실행

```bash
npm install
npm run db:setup     # 마이그레이션 + 시드 데이터
npm run dev          # http://localhost:3000
```

`DATABASE_URL` 이 없으면 PGlite(임베디드 Postgres, `./.pglite`)를 자동으로 사용합니다.
관리자 페이지(`/admin`)를 쓰려면 `.env.local` 에 `ADMIN_USERNAMES=내아이디` 를 추가한 뒤 그 아이디로 회원가입하세요.

### Vercel 배포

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

### DB 스크립트

| 명령 | 설명 |
| --- | --- |
| `npm run db:generate` | 스키마(`src/db/schema.ts`) 변경 후 마이그레이션 SQL 생성 |
| `npm run db:migrate` | 마이그레이션 적용 |
| `npm run db:seed` | 비어 있는 데이터만 시드 |
| `npm run db:seed -- --update` | 자격증 정보를 시드 파일 내용으로 덮어쓰기 |
| `npm run db:seed -- --reset` | 일정·문제를 지우고 시드로 다시 채우기 (응시기록 유지) |

### 데이터 관련 안내

- 시드 일정(`scripts/seed-data.ts`)은 2026년 10월 기준 커뮤니티·교육기관 정리 자료를 바탕으로 했으며 공식 공고와 다를 수 있습니다. 운영 전 Q-Net, 데이터자격검정(dataq.or.kr) 등 공식 공고로 확인·수정하세요.
- 출처가 "AI 작성 문제"인 문항은 AI로 작성한 연습 문제입니다. (이전 이름: "자체 연습문제" — 시드 실행 시 자동으로 바뀝니다)
  - `scripts/data/ai/` 의 회차별 문항 파일(`eip27-r<회차>-s<과목>.json`)은 출처가 "AI 작성 문제 1회", "AI 작성 문제 2회"처럼 회차로 구분됩니다.
  - 실기 문항은 `scripts/data/ai/eip27-practical-r<회차>.json` 에 있으며, 같은 방식으로 회차가 출처에 붙습니다.

### 구조

```
src/
  app/
    page.tsx               홈 (공지 배너, 접수중 알림, 다가오는 일정, 자격증, 가이드)
    certs/                 자격증 목록·상세
    schedule/              시험 일정 (목록/달력)
    exams/                 모의고사 선택·응시
    guides/                학습 가이드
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
