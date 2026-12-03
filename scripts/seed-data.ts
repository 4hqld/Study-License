/**
 * 시드 데이터
 * - 일정: 2026-10 기준 커뮤니티·교육기관에 공개된 정리 자료를 바탕으로 함. 공식 공고로 반드시 재확인.
 * - 문제: 이 프로젝트를 위해 새로 작성한 연습 문제 (기출문제 원문 아님).
 */

type SeedSchedule = {
  year: number;
  round: string;
  stage: string;
  regStart?: string | null;
  regEnd?: string | null;
  examStart?: string | null;
  examEnd?: string | null;
  resultDate?: string | null;
  note?: string | null;
};

type SeedQuestion = {
  subject: string;
  question: string;
  choices: string[];
  answer: number; // 0-based
  explanation: string;
  /** 회차 (출처 "AI 작성 문제 N회"). 없으면 "AI 작성 문제" */
  round?: number;
};

export type SeedCert = {
  slug: string;
  name: string;
  shortName?: string;
  category: string;
  field: string;
  issuer: string;
  description: string;
  subjects: string[];
  eligibility?: string;
  passCriteria?: string;
  fee?: string;
  officialUrl?: string;
  difficulty: number;
  schedules: SeedSchedule[];
  questions: SeedQuestion[];
};

/** 정답은 1~4 번호로 적고 내부적으로 0-based 로 변환. round 를 주면 출처가 "AI 작성 문제 N회" 가 된다 */
function q(
  subject: string,
  question: string,
  choices: string[],
  answerNo: number,
  explanation: string,
  round?: number,
): SeedQuestion {
  return { subject, question, choices, answer: answerNo - 1, explanation, ...(round ? { round } : {}) };
}

const UNOFFICIAL = "커뮤니티 정리 자료 기준 · 공식 공고 확인 필요";
/** 시행기관 공식 일정표에서 확인한 일정 (2026-11-23 확인) */
const DATAQ = "데이터자격검정 공식 일정 기준";
const IHD = "AI·디지털기술자격검정 공식 일정 기준";
const ICQA = "한국정보통신자격협회 공식 일정 기준";

export const seedCerts: SeedCert[] = [
  {
    slug: "engineer-information-processing",
    name: "정보처리기사",
    shortName: "정처기",
    category: "국가기술",
    field: "개발",
    issuer: "한국산업인력공단 (Q-Net)",
    description:
      "소프트웨어 개발 전 과정(분석·설계·구현·테스트·운영)에 필요한 지식을 검증하는 대표적인 IT 국가기술자격입니다. 공기업·SI 업계 취업 시 가장 많이 요구됩니다.",
    // 2027.1.1~2029.12.31 출제기준 (4과목 80문항). 2026년까지의 '소프트웨어 설계'는 '소프트웨어 개발'에 통합
    subjects: [
      "소프트웨어 개발",
      "데이터베이스 구축",
      "프로그래밍 언어 활용",
      "정보시스템 구축 관리",
    ],
    eligibility:
      "관련학과 4년제 졸업(예정)자, 동일 직무분야 실무경력 4년 이상 등 (Q-Net 응시자격 자가진단 참고)",
    passCriteria: "필기: 과목당 40점 이상, 전 과목 평균 60점 이상 / 실기: 100점 만점 60점 이상",
    fee: "필기 19,400원 / 실기 22,600원",
    officialUrl: "https://www.q-net.or.kr",
    difficulty: 3,
    schedules: [
      { year: 2026, round: "1회", stage: "필기", regStart: "2026-01-12", regEnd: "2026-01-15", examStart: "2026-01-30", examEnd: "2026-03-03", note: UNOFFICIAL },
      { year: 2026, round: "1회", stage: "실기", regStart: "2026-03-23", regEnd: "2026-03-26", resultDate: "2026-06-12", note: UNOFFICIAL },
      { year: 2026, round: "2회", stage: "필기", regStart: "2026-04-20", regEnd: "2026-04-23", examStart: "2026-05-09", examEnd: "2026-05-29", note: UNOFFICIAL },
      { year: 2026, round: "2회", stage: "실기", regStart: "2026-06-22", regEnd: "2026-06-25", resultDate: "2026-09-11", note: UNOFFICIAL },
      { year: 2026, round: "3회", stage: "필기", regStart: "2026-07-20", regEnd: "2026-07-23", examStart: "2026-08-07", examEnd: "2026-09-01", note: UNOFFICIAL },
      { year: 2026, round: "3회", stage: "실기", regStart: "2026-09-21", regEnd: "2026-09-28", examStart: "2026-10-24", examEnd: "2026-11-13", resultDate: "2026-12-18", note: UNOFFICIAL },
    ],
    questions: [
      q("소프트웨어 개발", "애자일(Agile) 방법론에 해당하지 않는 것은?", ["스크럼(Scrum)", "XP(eXtreme Programming)", "칸반(Kanban)", "폭포수 모델(Waterfall)"], 4, "폭포수 모델은 단계를 순차적으로 진행하는 전통적인 계획 중심 방법론으로, 반복·점진적 개발을 강조하는 애자일과 대비됩니다.", 1),
      q("소프트웨어 개발", "UML 다이어그램 중 구조적(정적) 다이어그램이 아닌 것은?", ["클래스 다이어그램", "컴포넌트 다이어그램", "시퀀스 다이어그램", "배치 다이어그램"], 3, "시퀀스 다이어그램은 객체 간 메시지 교환 순서를 표현하는 행위(동적) 다이어그램입니다.", 2),
      q("소프트웨어 개발", "객체 생성 과정을 서브클래스에 위임하여, 어떤 클래스의 인스턴스를 만들지 서브클래스가 결정하도록 하는 디자인 패턴은?", ["싱글톤(Singleton)", "팩토리 메서드(Factory Method)", "옵서버(Observer)", "어댑터(Adapter)"], 2, "팩토리 메서드는 생성 패턴으로, 객체 생성 인터페이스는 상위 클래스가 정의하고 실제 생성은 하위 클래스가 담당합니다.", 1),
      q("소프트웨어 개발", "블랙박스 테스트 기법에 해당하는 것은?", ["기초 경로 검사", "조건 검사", "경계값 분석", "루프 검사"], 3, "경계값 분석은 입력 조건의 경계에서 오류가 많이 발생한다는 점을 이용한 명세 기반(블랙박스) 기법입니다. 나머지는 화이트박스 기법입니다.", 2),
      q("소프트웨어 개발", "모듈 간 결합도(Coupling) 중 가장 바람직한(약한) 것은?", ["내용 결합도", "공통 결합도", "제어 결합도", "자료 결합도"], 4, "결합도는 자료 < 스탬프 < 제어 < 외부 < 공통 < 내용 순으로 강해지며, 약할수록 좋습니다.", 2),
      q("데이터베이스 구축", "릴레이션에서 부분 함수적 종속을 제거하여 얻는 정규형은?", ["제1정규형", "제2정규형", "제3정규형", "BCNF"], 2, "1NF에서 부분 함수 종속을 제거하면 2NF, 이행 함수 종속을 제거하면 3NF가 됩니다.", 2),
      q("데이터베이스 구축", "트랜잭션의 특성(ACID) 중 '트랜잭션의 연산은 모두 반영되거나 전혀 반영되지 않아야 한다'는 성질은?", ["원자성(Atomicity)", "일관성(Consistency)", "격리성(Isolation)", "지속성(Durability)"], 1, "원자성은 All or Nothing 성질로, Commit/Rollback 으로 보장됩니다.", 2),
      q("데이터베이스 구축", "SQL 명령어 중 DDL(데이터 정의어)에 해당하는 것은?", ["SELECT", "GRANT", "ALTER", "UPDATE"], 3, "DDL은 CREATE, ALTER, DROP, TRUNCATE 등입니다. SELECT·UPDATE는 DML, GRANT는 DCL입니다.", 1),
      q("프로그래밍 언어 활용", "OSI 7계층 중 종단 간(end-to-end) 신뢰성 있는 데이터 전송을 담당하며 TCP·UDP가 동작하는 계층은?", ["네트워크 계층", "전송 계층", "세션 계층", "데이터 링크 계층"], 2, "전송 계층(4계층)은 포트 번호 기반 프로세스 간 통신, 흐름·오류 제어를 담당합니다.", 1),
      q("프로그래밍 언어 활용", "프로세스 스케줄링 기법 중 비선점(Non-preemptive) 방식은?", ["Round Robin", "SRT", "SJF", "다단계 피드백 큐"], 3, "SJF는 실행 시간이 가장 짧은 작업을 먼저 처리하는 비선점 방식이며, 이를 선점형으로 바꾼 것이 SRT입니다.", 2),
      q("정보시스템 구축 관리", "공격자가 다수의 감염된 시스템을 이용해 특정 서버에 대량의 트래픽을 보내 서비스를 마비시키는 공격은?", ["SQL Injection", "DDoS", "XSS", "스니핑"], 2, "DDoS(분산 서비스 거부)는 봇넷 등 다수의 시스템을 동원해 가용성을 공격합니다.", 1),
      q("소프트웨어 개발", "소프트웨어 개발 비용 산정 기법 중 원시 코드 라인 수(LOC)를 기반으로 하는 모형은?", ["COCOMO", "Putnam", "기능 점수(FP)", "델파이 기법"], 1, "COCOMO는 보헴이 제안한 LOC 기반 비용 산정 모형으로 조직형·반분리형·내장형으로 구분됩니다.", 2),
    ],
  },
  {
    slug: "aice",
    name: "AICE (AI Certificate for Everyone)",
    shortName: "AICE",
    category: "국가공인 민간",
    field: "개발",
    issuer: "KT · 한국경제신문",
    description:
      "AI 모델을 직접 만들고 활용하는 실무 역량을 검증하는 AI 자격입니다. Python 기반 데이터 전처리·머신러닝·딥러닝 실습형으로 출제되며, Professional·Associate 등급이 국가공인을 받았습니다.",
    subjects: ["데이터 분석·전처리", "머신러닝 모델링", "딥러닝 모델링", "모델 평가·성능 개선"],
    eligibility: "제한 없음 (Professional · Associate · Basic · Junior · Future 등급)",
    passCriteria: "Associate 기준: 100점 만점 80점 이상 (90분 실습형)",
    officialUrl: "https://aice.study",
    difficulty: 3,
    schedules: [],
    questions: [
      q("데이터 분석·전처리", "pandas 에서 DataFrame 의 결측값 개수를 컬럼별로 확인하는 코드는?", ["df.isnull().sum()", "df.dropna()", "df.fillna(0)", "df.describe()"], 1, "isnull() 은 결측 여부를 True/False 로 반환하고, sum() 으로 컬럼별 개수를 셉니다."),
      q("데이터 분석·전처리", "범주형 변수를 0/1 값의 여러 컬럼으로 변환하는 pandas 함수는?", ["pd.cut()", "pd.get_dummies()", "pd.merge()", "pd.pivot_table()"], 2, "get_dummies() 는 원-핫 인코딩을 수행합니다."),
      q("데이터 분석·전처리", "학습·검증 데이터를 나눈 뒤 StandardScaler 를 올바르게 적용하는 방법은?", ["전체 데이터로 fit 후 분할", "학습 데이터로 fit, 학습·검증 데이터 모두 transform", "검증 데이터로 fit 후 학습 데이터 transform", "학습·검증 데이터에 각각 fit_transform"], 2, "검증 데이터 정보가 학습에 새지 않도록(데이터 누수 방지) 학습 데이터로만 fit 합니다."),
      q("머신러닝 모델링", "연속형 값을 예측하는 회귀 모델의 평가지표가 아닌 것은?", ["MAE", "RMSE", "R²", "F1-score"], 4, "F1-score 는 정밀도와 재현율의 조화평균으로 분류 모델 평가지표입니다."),
      q("머신러닝 모델링", "scikit-learn 에서 데이터를 학습용과 검증용으로 나누는 함수는?", ["cross_val_score", "train_test_split", "GridSearchCV", "LabelEncoder"], 2, "train_test_split(X, y, test_size=0.2, stratify=y) 처럼 사용합니다."),
      q("딥러닝 모델링", "Keras 로 다중 클래스 분류(정수 레이블) 모델을 컴파일할 때 적합한 손실 함수는?", ["mse", "binary_crossentropy", "sparse_categorical_crossentropy", "mae"], 3, "레이블이 정수면 sparse_categorical_crossentropy, 원-핫이면 categorical_crossentropy 를 사용합니다."),
      q("모델 평가·성능 개선", "검증 손실이 일정 에폭 동안 개선되지 않으면 학습을 중단하는 Keras 콜백은?", ["ModelCheckpoint", "EarlyStopping", "TensorBoard", "LearningRateScheduler"], 2, "EarlyStopping(monitor='val_loss', patience=5) 처럼 사용해 과적합을 방지합니다."),
    ],
  },
  {
    slug: "sqld",
    name: "SQL 개발자 (SQLD)",
    shortName: "SQLD",
    category: "국가공인 민간",
    field: "데이터",
    issuer: "한국데이터산업진흥원 (K-DATA)",
    description:
      "데이터 모델링과 SQL 활용 능력을 검증하는 국가공인 자격입니다. 응시자격 제한이 없어 개발·데이터 직무 입문용으로 인기가 높습니다.",
    subjects: ["데이터 모델링의 이해", "SQL 기본 및 활용"],
    eligibility: "제한 없음",
    passCriteria: "총점 60점 이상, 과목별 40% 미만 과락",
    fee: "50,000원",
    officialUrl: "https://www.dataq.or.kr",
    difficulty: 2,
    schedules: [
      { year: 2026, round: "제60회", stage: "단일", regStart: "2026-02-02", regEnd: "2026-02-06", examStart: "2026-03-07", examEnd: "2026-03-07", resultDate: "2026-03-27", note: DATAQ },
      { year: 2026, round: "제61회", stage: "단일", regStart: "2026-04-27", regEnd: "2026-05-01", examStart: "2026-05-31", examEnd: "2026-05-31", resultDate: "2026-06-19", note: DATAQ },
      { year: 2026, round: "제62회", stage: "단일", regStart: "2026-07-20", regEnd: "2026-07-24", examStart: "2026-08-22", examEnd: "2026-08-22", resultDate: "2026-09-11", note: DATAQ },
      { year: 2026, round: "제63회", stage: "단일", regStart: "2026-10-12", regEnd: "2026-10-16", examStart: "2026-11-14", examEnd: "2026-11-14", resultDate: "2026-12-04", note: `사전점수 공개 11.27~12.1 · ${DATAQ}` },
    ],
    questions: [
      q("데이터 모델링의 이해", "엔터티(Entity)의 특징으로 옳지 않은 것은?", ["업무에서 필요하고 관리하고자 하는 정보여야 한다", "유일한 식별자에 의해 식별 가능해야 한다", "인스턴스가 하나만 존재해도 엔터티로 충분하다", "반드시 속성을 가져야 한다"], 3, "엔터티는 두 개 이상의 인스턴스 집합이어야 합니다. 인스턴스가 하나뿐이면 집합으로서 의미가 없습니다."),
      q("데이터 모델링의 이해", "식별자 중 업무에 의해 만들어지는 식별자가 아니라, 인위적으로 만든 식별자는?", ["본질 식별자", "인조 식별자", "보조 식별자", "외부 식별자"], 2, "인조 식별자는 일련번호처럼 원조 식별자가 복잡할 때 인위적으로 만든 식별자입니다."),
      q("데이터 모델링의 이해", "정규화에 대한 설명으로 옳지 않은 것은?", ["데이터 중복을 줄여 이상현상을 방지한다", "정규화를 하면 항상 조회 성능이 향상된다", "제2정규형은 부분 종속을 제거한다", "반정규화는 성능을 위해 중복을 허용하는 것이다"], 2, "정규화는 입력·수정·삭제 성능에 유리하지만, 조인이 늘어 조회 성능은 오히려 떨어질 수 있습니다."),
      q("SQL 기본 및 활용", "다음 중 NULL 에 대한 설명으로 옳은 것은?", ["NULL + 10 의 결과는 10이다", "WHERE col = NULL 로 NULL 행을 조회할 수 있다", "집계함수 COUNT(col) 은 NULL 을 제외하고 센다", "NULL 은 공백 문자('')와 항상 같다"], 3, "COUNT(*)는 모든 행을, COUNT(컬럼)은 NULL 을 제외한 행을 셉니다. NULL 비교는 IS NULL 을 사용해야 합니다."),
      q("SQL 기본 및 활용", "GROUP BY 로 집계한 결과에 조건을 걸 때 사용하는 절은?", ["WHERE", "HAVING", "ORDER BY", "ON"], 2, "WHERE 는 집계 전 행에, HAVING 은 GROUP BY 이후 그룹에 조건을 적용합니다."),
      q("SQL 기본 및 활용", "SELECT 문의 논리적 실행 순서로 옳은 것은?", ["SELECT → FROM → WHERE → GROUP BY", "FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY", "FROM → SELECT → WHERE → ORDER BY", "WHERE → FROM → SELECT → GROUP BY"], 2, "FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY 순으로 처리됩니다."),
      q("SQL 기본 및 활용", "두 테이블 중 왼쪽 테이블의 모든 행을 유지하고, 매칭되지 않는 오른쪽 값은 NULL 로 채우는 조인은?", ["INNER JOIN", "LEFT OUTER JOIN", "CROSS JOIN", "NATURAL JOIN"], 2, "LEFT OUTER JOIN 은 왼쪽 테이블 기준으로 모든 행을 반환합니다."),
      q("SQL 기본 및 활용", "동일 점수에 같은 순위를 부여하고, 다음 순위를 건너뛰지 않는 윈도우 함수는?", ["RANK", "DENSE_RANK", "ROW_NUMBER", "NTILE"], 2, "점수가 100,100,90 일 때 RANK 는 1,1,3 / DENSE_RANK 는 1,1,2 / ROW_NUMBER 는 1,2,3 입니다."),
      q("SQL 기본 및 활용", "TRUNCATE TABLE 에 대한 설명으로 옳은 것은?", ["WHERE 절로 일부 행만 삭제할 수 있다", "테이블 구조까지 삭제한다", "모든 행을 삭제하며 일반적으로 롤백할 수 없다(Oracle 기준)", "DML 에 속한다"], 3, "TRUNCATE 는 DDL 로, 구조는 남기고 전체 데이터를 삭제합니다. DROP 은 구조까지 삭제합니다."),
      q("SQL 기본 및 활용", "계층형 질의(Oracle)에서 루트 노드를 지정하는 구문은?", ["CONNECT BY", "START WITH", "PRIOR", "ORDER SIBLINGS BY"], 2, "START WITH 로 시작(루트) 조건을, CONNECT BY PRIOR 로 부모-자식 관계를 지정합니다."),
    ],
  },
  {
    slug: "adsp",
    name: "데이터분석 준전문가 (ADsP)",
    shortName: "ADsP",
    category: "국가공인 민간",
    field: "데이터",
    issuer: "한국데이터산업진흥원 (K-DATA)",
    description:
      "데이터 이해, 분석 기획, 통계·데이터 마이닝 기초를 검증하는 자격입니다. 데이터 분석 직무 입문자에게 추천됩니다.",
    subjects: ["데이터 이해", "데이터 분석 기획", "데이터 분석"],
    eligibility: "제한 없음",
    passCriteria: "총점 60점 이상, 과목별 40% 미만 과락",
    fee: "50,000원",
    officialUrl: "https://www.dataq.or.kr",
    difficulty: 2,
    schedules: [
      { year: 2026, round: "제48회", stage: "단일", regStart: "2026-01-05", regEnd: "2026-01-09", examStart: "2026-02-07", examEnd: "2026-02-07", resultDate: "2026-03-06", note: DATAQ },
      { year: 2026, round: "제49회", stage: "단일", regStart: "2026-04-13", regEnd: "2026-04-17", examStart: "2026-05-17", examEnd: "2026-05-17", resultDate: "2026-06-05", note: DATAQ },
      { year: 2026, round: "제50회", stage: "단일", regStart: "2026-07-06", regEnd: "2026-07-10", examStart: "2026-08-08", examEnd: "2026-08-08", resultDate: "2026-08-28", note: DATAQ },
      { year: 2026, round: "제51회", stage: "단일", regStart: "2026-09-28", regEnd: "2026-10-02", examStart: "2026-10-31", examEnd: "2026-10-31", resultDate: "2026-11-20", note: DATAQ },
    ],
    questions: [
      q("데이터 이해", "DIKW 피라미드에서 데이터를 가공·처리하여 의미를 도출한 단계는?", ["Data", "Information", "Knowledge", "Wisdom"], 2, "Data(사실) → Information(의미 도출) → Knowledge(패턴 이해·예측) → Wisdom(창의적 아이디어) 순입니다."),
      q("데이터 이해", "빅데이터의 3V 에 해당하지 않는 것은?", ["Volume", "Variety", "Velocity", "Visualization"], 4, "3V 는 규모(Volume), 다양성(Variety), 속도(Velocity)입니다."),
      q("데이터 이해", "암묵지와 형식지의 상호작용 중 '암묵지 → 형식지' 로 전환하는 과정은?", ["공통화", "표출화", "연결화", "내면화"], 2, "공통화(암→암), 표출화(암→형), 연결화(형→형), 내면화(형→암) 입니다."),
      q("데이터 분석 기획", "분석 대상은 알지만 분석 방법을 모를 때의 분석 주제 유형은?", ["Optimization", "Solution", "Insight", "Discovery"], 2, "대상·방법 모두 앎: Optimization, 대상만 앎: Solution, 방법만 앎: Insight, 둘 다 모름: Discovery."),
      q("데이터 분석 기획", "CRISP-DM 방법론의 단계 순서로 옳은 것은?", ["업무이해 → 데이터이해 → 데이터준비 → 모델링 → 평가 → 전개", "데이터이해 → 업무이해 → 모델링 → 데이터준비 → 평가 → 전개", "업무이해 → 데이터준비 → 데이터이해 → 평가 → 모델링 → 전개", "데이터준비 → 업무이해 → 모델링 → 전개 → 평가"], 1, "CRISP-DM 은 6단계로 구성되며 단계 간 피드백이 가능합니다."),
      q("데이터 분석", "두 변수 간 선형 관계의 강도와 방향을 나타내며 -1 ~ 1 사이 값을 갖는 것은?", ["공분산", "피어슨 상관계수", "결정계수", "분산"], 2, "피어슨 상관계수는 공분산을 각 표준편차의 곱으로 나눠 표준화한 값입니다."),
      q("데이터 분석", "귀무가설이 참인데 이를 기각하는 오류는?", ["제1종 오류", "제2종 오류", "표본 오류", "측정 오류"], 1, "제1종 오류(α)는 참인 귀무가설을 기각하는 오류, 제2종 오류(β)는 거짓인 귀무가설을 채택하는 오류입니다."),
      q("데이터 분석", "다음 중 비지도 학습 기법은?", ["로지스틱 회귀", "의사결정나무", "K-means 군집", "서포트 벡터 머신"], 3, "K-means 는 정답(레이블) 없이 데이터를 K개 군집으로 나누는 비지도 학습입니다."),
      q("데이터 분석", "연관 규칙 분석에서 'A를 구매한 고객 중 B도 구매한 비율'을 의미하는 지표는?", ["지지도", "신뢰도", "향상도", "정확도"], 2, "신뢰도 = P(A∩B)/P(A). 지지도는 P(A∩B), 향상도는 신뢰도/P(B) 입니다."),
      q("데이터 분석", "분류 모델 평가지표 중 실제 양성 중 모델이 양성으로 예측한 비율은?", ["정밀도(Precision)", "재현율(Recall)", "특이도(Specificity)", "정확도(Accuracy)"], 2, "재현율(민감도) = TP/(TP+FN). 정밀도는 TP/(TP+FP) 입니다."),
    ],
  },
  {
    slug: "linux-master-2",
    name: "리눅스마스터 2급",
    category: "국가공인 민간",
    field: "시스템",
    issuer: "한국정보통신진흥협회 (KAIT)",
    description:
      "리눅스 시스템의 기본 사용과 관리 능력을 검증합니다. 서버·인프라·클라우드 직무 입문용으로 많이 취득합니다.",
    subjects: ["리눅스 일반", "리눅스 운영 및 관리", "리눅스 활용"],
    eligibility: "제한 없음",
    passCriteria: "1차·2차 각각 100점 만점 60점 이상",
    officialUrl: "https://www.ihd.or.kr",
    difficulty: 2,
    schedules: [
      { year: 2026, round: "2601회", stage: "1차", regStart: "2026-01-26", regEnd: "2026-02-04", examStart: "2026-01-27", examEnd: "2026-02-05", note: `CBT 상시 · 시험 종료 즉시 발표 · ${IHD}` },
      { year: 2026, round: "2601회", stage: "2차", regStart: "2026-01-27", regEnd: "2026-02-06", examStart: "2026-03-14", examEnd: "2026-03-14", resultDate: "2026-04-03", note: IHD },
      { year: 2026, round: "2602회", stage: "1차", regStart: "2026-04-06", regEnd: "2026-04-17", examStart: "2026-05-02", examEnd: "2026-05-02", note: `시험 종료 즉시 발표 · ${IHD}` },
      { year: 2026, round: "2602회", stage: "2차", regStart: "2026-04-28", regEnd: "2026-05-08", examStart: "2026-06-13", examEnd: "2026-06-13", resultDate: "2026-07-03", note: IHD },
      { year: 2026, round: "2603회", stage: "1차", regStart: "2026-07-06", regEnd: "2026-07-17", examStart: "2026-08-01", examEnd: "2026-08-01", resultDate: "2026-08-05", note: IHD },
      { year: 2026, round: "2603회", stage: "2차", regStart: "2026-07-28", regEnd: "2026-08-07", examStart: "2026-09-12", examEnd: "2026-09-12", resultDate: "2026-10-02", note: IHD },
      { year: 2026, round: "2604회", stage: "1차", regStart: "2026-10-05", regEnd: "2026-10-16", examStart: "2026-10-31", examEnd: "2026-10-31", resultDate: "2026-11-04", note: IHD },
      { year: 2026, round: "2604회", stage: "2차", regStart: "2026-10-27", regEnd: "2026-11-06", examStart: "2026-12-12", examEnd: "2026-12-12", resultDate: "2026-12-31", note: IHD },
    ],
    questions: [
      q("리눅스 일반", "리눅스 커널을 최초로 개발한 사람은?", ["리처드 스톨먼", "리누스 토르발스", "켄 톰프슨", "데니스 리치"], 2, "1991년 리누스 토르발스가 리눅스 커널을 공개했습니다. 리처드 스톨먼은 GNU 프로젝트 창시자입니다."),
      q("리눅스 일반", "GPL 라이선스에 대한 설명으로 옳은 것은?", ["소스 코드를 공개하지 않아도 된다", "수정·배포 시 동일한 GPL 로 소스를 공개해야 한다", "상업적 이용이 금지된다", "BSD 라이선스와 동일하다"], 2, "GPL 은 카피레프트 라이선스로, 파생물도 GPL 로 소스 공개 의무가 있습니다. 상업적 판매는 허용됩니다."),
      q("리눅스 운영 및 관리", "파일 권한을 rwxr-x--- 로 설정하는 명령은?", ["chmod 755 file", "chmod 750 file", "chmod 640 file", "chmod 770 file"], 2, "rwx=7, r-x=5, ---=0 이므로 750 입니다."),
      q("리눅스 운영 및 관리", "사용자 계정의 암호화된 비밀번호 정보가 저장되는 파일은?", ["/etc/passwd", "/etc/shadow", "/etc/group", "/etc/login.defs"], 2, "/etc/shadow 는 root 만 읽을 수 있으며 해시된 비밀번호와 만료 정보가 저장됩니다."),
      q("리눅스 운영 및 관리", "현재 실행 중인 프로세스를 실시간으로 모니터링하는 명령은?", ["ps", "top", "jobs", "kill"], 2, "top 은 CPU·메모리 사용률을 실시간으로 갱신해 보여줍니다. ps 는 특정 시점의 스냅샷입니다."),
      q("리눅스 운영 및 관리", "디스크 파티션별 사용량을 확인하는 명령은?", ["du", "df", "fdisk", "mount"], 2, "df 는 파일시스템별 사용량, du 는 디렉터리·파일별 사용량을 보여줍니다."),
      q("리눅스 활용", "vi 편집기에서 명령 모드로 파일을 저장하지 않고 강제 종료하는 명령은?", [":wq", ":q!", ":w", ":x"], 2, ":q! 는 변경사항을 버리고 종료합니다. :wq 와 :x 는 저장 후 종료입니다."),
      q("리눅스 활용", "systemd 기반 시스템에서 서비스를 부팅 시 자동 시작하도록 설정하는 명령은?", ["systemctl start", "systemctl enable", "systemctl status", "service on"], 2, "enable 은 부팅 시 자동 시작 등록, start 는 즉시 시작입니다."),
    ],
  },
  {
    slug: "network-manager-2",
    name: "네트워크관리사 2급",
    category: "국가공인 민간",
    field: "네트워크",
    issuer: "한국정보통신자격협회 (ICQA)",
    description:
      "네트워크 구축·운용에 필요한 TCP/IP, 네트워크 장비, 서버 설정 지식을 검증합니다. 필기 합격 후 실기(실습형)를 응시합니다.",
    subjects: ["TCP/IP", "네트워크 일반", "NOS(네트워크 운영체제)", "네트워크 운용기기"],
    eligibility: "제한 없음",
    passCriteria: "필기·실기 각각 100점 만점 60점 이상",
    officialUrl: "https://www.icqa.or.kr",
    difficulty: 2,
    schedules: [
      { year: 2026, round: "1회", stage: "필기", regStart: "2026-01-06", regEnd: "2026-01-09", examStart: "2026-02-01", examEnd: "2026-02-01", resultDate: "2026-02-03", note: ICQA },
      { year: 2026, round: "1회", stage: "실기", regStart: "2026-02-03", regEnd: "2026-02-06", examStart: "2026-03-08", examEnd: "2026-03-08", resultDate: "2026-03-17", note: ICQA },
      { year: 2026, round: "2회", stage: "필기", regStart: "2026-04-07", regEnd: "2026-04-10", examStart: "2026-05-17", examEnd: "2026-05-17", resultDate: "2026-05-19", note: ICQA },
      { year: 2026, round: "2회", stage: "실기", regStart: "2026-05-19", regEnd: "2026-05-22", examStart: "2026-06-21", examEnd: "2026-06-21", resultDate: "2026-06-30", note: ICQA },
      { year: 2026, round: "3회", stage: "필기", regStart: "2026-06-30", regEnd: "2026-07-03", examStart: "2026-08-02", examEnd: "2026-08-02", resultDate: "2026-08-04", note: ICQA },
      { year: 2026, round: "3회", stage: "실기", regStart: "2026-08-04", regEnd: "2026-08-07", examStart: "2026-09-13", examEnd: "2026-09-13", resultDate: "2026-09-22", note: ICQA },
      { year: 2026, round: "4회", stage: "필기", regStart: "2026-09-29", regEnd: "2026-10-02", examStart: "2026-11-01", examEnd: "2026-11-01", resultDate: "2026-11-03", note: ICQA },
      { year: 2026, round: "4회", stage: "실기", regStart: "2026-11-03", regEnd: "2026-11-06", examStart: "2026-12-06", examEnd: "2026-12-06", resultDate: "2026-12-15", note: ICQA },
    ],
    questions: [
      q("TCP/IP", "IPv4 주소 192.168.10.0/26 네트워크에서 사용 가능한 호스트 수는?", ["30개", "62개", "64개", "126개"], 2, "/26 은 호스트 비트가 6개이므로 2^6 - 2(네트워크·브로드캐스트) = 62개입니다."),
      q("TCP/IP", "IP 주소를 MAC 주소로 변환하는 프로토콜은?", ["RARP", "ARP", "ICMP", "DHCP"], 2, "ARP 는 IP → MAC, RARP 는 MAC → IP 변환입니다."),
      q("TCP/IP", "TCP 연결 수립 과정(3-Way Handshake)의 순서로 옳은 것은?", ["SYN → ACK → SYN/ACK", "SYN → SYN/ACK → ACK", "ACK → SYN → FIN", "SYN/ACK → SYN → ACK"], 2, "클라이언트 SYN, 서버 SYN+ACK, 클라이언트 ACK 순서입니다."),
      q("TCP/IP", "다음 중 well-known 포트 번호가 잘못 연결된 것은?", ["HTTP - 80", "SSH - 22", "DNS - 53", "SMTP - 110"], 4, "SMTP 는 25번, POP3 가 110번입니다."),
      q("네트워크 일반", "스위치가 동작하는 OSI 계층(기본 L2 스위치 기준)은?", ["물리 계층", "데이터 링크 계층", "네트워크 계층", "전송 계층"], 2, "L2 스위치는 MAC 주소 테이블을 기반으로 프레임을 전달합니다."),
      q("네트워크 일반", "하나의 물리 스위치를 논리적으로 여러 브로드캐스트 도메인으로 나누는 기술은?", ["VPN", "VLAN", "NAT", "STP"], 2, "VLAN 은 포트 단위로 논리적 LAN 을 구성해 브로드캐스트 도메인을 분리합니다."),
      q("네트워크 운용기기", "서로 다른 네트워크 간 최적 경로를 결정하여 패킷을 전달하는 장비는?", ["허브", "리피터", "라우터", "브리지"], 3, "라우터는 3계층 장비로 라우팅 테이블을 이용해 경로를 결정합니다."),
      q("NOS(네트워크 운영체제)", "Windows 에서 현재 IP 설정 정보를 상세히 확인하는 명령은?", ["ipconfig /all", "netstat -r", "tracert", "nslookup"], 1, "ipconfig /all 은 IP, 서브넷, 게이트웨이, DNS, MAC 주소 등을 표시합니다."),
    ],
  },
  {
    slug: "ccna",
    name: "Cisco Certified Network Associate",
    shortName: "CCNA",
    category: "국제",
    field: "네트워크",
    issuer: "Cisco Systems",
    description:
      "라우팅·스위칭, IP 서비스, 네트워크 보안 기초와 자동화까지 네트워크 엔지니어 입문 역량을 검증하는 시스코 국제 자격입니다. Pearson VUE 를 통해 상시 응시(CBT)합니다.",
    subjects: ["네트워크 기초", "네트워크 접근", "IP 연결", "IP 서비스", "보안 기초", "자동화 및 프로그래밍"],
    eligibility: "제한 없음",
    passCriteria: "단일 시험(200-301), 합격 점수 비공개 · 유효기간 3년",
    fee: "300 USD",
    officialUrl: "https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html",
    difficulty: 3,
    schedules: [],
    questions: [
      q("네트워크 기초", "OSI 7계층 중 라우터가 IP 주소를 기반으로 경로를 결정하는 계층은?", ["데이터 링크 계층", "네트워크 계층", "전송 계층", "세션 계층"], 2, "라우터는 3계층(네트워크 계층) 장비로 목적지 IP 와 라우팅 테이블로 경로를 결정합니다."),
      q("네트워크 접근", "스위치 간 링크에서 여러 VLAN 의 프레임을 태그를 붙여 전달하는 표준 프로토콜은?", ["STP", "IEEE 802.1Q", "LACP", "CDP"], 2, "802.1Q 트렁킹은 프레임에 4바이트 VLAN 태그를 삽입합니다. 네이티브 VLAN 프레임은 태그 없이 전송됩니다."),
      q("네트워크 접근", "스위칭 루프를 방지하기 위해 일부 포트를 차단 상태로 두는 프로토콜은?", ["STP", "VTP", "HSRP", "DTP"], 1, "STP(802.1D)는 루트 브리지를 선출하고 중복 경로의 포트를 Blocking 하여 루프를 방지합니다."),
      q("IP 연결", "동일 목적지에 대해 여러 경로가 있을 때 라우터가 가장 먼저 비교하는 값은?", ["메트릭", "관리 거리(AD)", "가장 긴 프리픽스 일치", "홉 수"], 3, "라우터는 먼저 가장 긴 프리픽스 일치(Longest Match)로 경로를 고르고, 같은 프리픽스 길이끼리는 AD, 그다음 메트릭을 비교합니다."),
      q("IP 연결", "OSPF 에 대한 설명으로 옳은 것은?", ["거리 벡터 라우팅 프로토콜이다", "홉 수를 메트릭으로 사용한다", "링크 상태 라우팅 프로토콜로 비용(Cost)을 메트릭으로 사용한다", "시스코 전용 프로토콜이다"], 3, "OSPF 는 개방형 링크 상태 프로토콜로, 대역폭 기반 비용을 메트릭으로 사용하며 기본 AD 는 110입니다."),
      q("IP 서비스", "내부 사설 IP 여러 개를 하나의 공인 IP 와 포트 번호로 변환하는 방식은?", ["Static NAT", "Dynamic NAT", "PAT(NAT Overload)", "DHCP Relay"], 3, "PAT 는 포트 번호로 세션을 구분해 다수의 내부 호스트가 하나의 공인 IP 를 공유하게 합니다."),
      q("보안 기초", "표준(Standard) ACL 이 필터링 조건으로 사용하는 것은?", ["출발지 IP 주소만", "목적지 IP 주소만", "출발지·목적지 IP 와 포트", "MAC 주소"], 1, "표준 ACL(1~99)은 출발지 IP 만 검사하므로 목적지에 가깝게 적용합니다. 확장 ACL 은 출발지·목적지·프로토콜·포트를 검사합니다."),
      q("자동화 및 프로그래밍", "컨트롤러 기반 네트워크에서 컨트롤러와 상위 애플리케이션 간 통신에 사용하는 인터페이스는?", ["Southbound API", "Northbound API", "콘솔 포트", "SNMP Trap"], 2, "Northbound API(주로 REST)는 애플리케이션↔컨트롤러, Southbound API 는 컨트롤러↔네트워크 장비 간 인터페이스입니다."),
    ],
  },
  {
    slug: "vcp-vvf-admin",
    name: "VMware Certified Professional – VMware vSphere Foundation Administrator",
    shortName: "VCP-VVF Admin",
    category: "국제",
    field: "클라우드",
    issuer: "Broadcom (VMware)",
    description:
      "VMware vSphere Foundation(VVF) 기반 사설 클라우드 환경의 설치·구성·운영·문제 해결 능력을 검증하는 VMware 국제 자격입니다. ESXi·vCenter, 가상 네트워크(vSphere 표준·분산 스위치), 스토리지, HA·DRS 등 가용성 기능을 다루며 Pearson VUE 를 통해 상시 응시(CBT)합니다.",
    subjects: [
      "IT 아키텍처·기술·표준",
      "VMware 제품 및 솔루션",
      "설치·구성·설정",
      "성능 최적화·업그레이드",
      "문제 해결",
      "관리 및 운영",
    ],
    eligibility: "제한 없음 (필수 교육 과정 없음, VMware 공식 교육 수강 권장)",
    passCriteria: "단일 시험(2V0-16.25), 60문항 135분 · 환산 점수(100~500) 300점 이상",
    fee: "250 USD",
    officialUrl: "https://www.broadcom.com/support/education/vmware/certification",
    difficulty: 3,
    schedules: [],
    questions: [
      q("VMware 제품 및 솔루션", "ESXi 호스트에 장애가 발생했을 때, 해당 호스트에서 실행 중이던 가상 머신을 클러스터의 다른 호스트에서 자동으로 다시 시작하는 기능은?", ["vSphere DRS", "vSphere HA", "vSphere vMotion", "Storage vMotion"], 2, "vSphere HA 는 호스트 장애를 감지하면 영향을 받은 가상 머신을 클러스터 내 다른 호스트에서 재시작합니다. 재시작하는 동안 짧은 중단이 발생하며, 중단 없는 보호가 필요하면 vSphere Fault Tolerance 를 사용합니다."),
      q("성능 최적화·업그레이드", "클러스터 내 호스트들의 CPU·메모리 사용량을 고려해 가상 머신의 배치를 결정하고, 필요하면 vMotion 으로 가상 머신을 옮겨 부하를 분산하는 기능은?", ["vSphere HA", "vSphere DRS", "vSphere Replication", "Content Library"], 2, "vSphere DRS(Distributed Resource Scheduler)는 가상 머신 전원 켜기 시 초기 배치와 운영 중 부하 분산을 담당하며, 자동화 수준에 따라 권장 사항만 표시하거나 vMotion 을 자동으로 수행합니다."),
      q("관리 및 운영", "실행 중인 가상 머신을 끄지 않고 가상 디스크 파일을 다른 데이터스토어로 옮기는 기능은?", ["vSphere vMotion", "Storage vMotion", "콜드 마이그레이션", "가상 머신 복제(Clone)"], 2, "Storage vMotion 은 가상 머신의 스토리지 위치를 중단 없이 바꿉니다. vMotion 은 실행 중인 가상 머신을 다른 호스트로 옮기는 기능입니다."),
      q("설치·구성·설정", "vCenter 에서 중앙 관리되며, 여러 ESXi 호스트에 걸쳐 동일한 포트 그룹과 네트워크 정책을 적용할 수 있는 가상 스위치는?", ["vSphere 표준 스위치(VSS)", "vSphere 분산 스위치(VDS)", "물리 L3 스위치", "VMkernel 어댑터"], 2, "표준 스위치는 호스트마다 개별 구성해야 하지만, 분산 스위치는 vCenter 에서 한 번 구성하면 연결된 모든 호스트에 같은 설정이 적용됩니다."),
      q("설치·구성·설정", "ESXi 호스트에서 vMotion, 관리, vSAN 등의 트래픽을 처리하도록 서비스를 활성화하는 대상은?", ["가상 머신 포트 그룹", "VMkernel 어댑터", "업링크 포트 그룹", "가상 머신의 vNIC"], 2, "VMkernel 어댑터(vmk)는 호스트 자체의 네트워크 서비스를 위한 인터페이스로, 어댑터마다 관리·vMotion·vSAN 등 사용할 서비스를 지정합니다."),
      q("관리 및 운영", "가상 머신 스냅샷에 대한 설명으로 옳지 않은 것은?", ["특정 시점의 가상 머신 디스크 상태를 보존한다", "가상 머신의 메모리 상태를 함께 저장할 수 있다", "장기 백업을 대체하는 수단으로 적합하다", "오래 유지하면 델타 디스크가 커져 성능과 용량에 영향을 준다"], 3, "스냅샷은 원본 디스크에 의존하는 델타 디스크 방식이라 원본이 손상되면 복구할 수 없습니다. 패치 전 임시 복원 지점 등 단기 용도로 쓰고, 백업은 별도 솔루션으로 해야 합니다."),
      q("문제 해결", "vCenter 에서 ESXi 호스트가 ‘응답 없음(Not Responding)’으로 표시될 때 가장 먼저 확인할 사항으로 적절한 것은?", ["가상 머신 게스트 OS 버전", "호스트 관리 네트워크 연결과 관리 에이전트(hostd, vpxa) 상태", "데이터스토어 여유 용량", "가상 머신 하드웨어 버전"], 2, "vCenter 는 관리 네트워크를 통해 호스트의 vpxa 에이전트와 통신합니다. 네트워크 단절이나 관리 에이전트 중지가 대표적인 원인이며, DCUI 에서 관리 네트워크 점검이나 관리 에이전트 재시작으로 확인할 수 있습니다."),
    ],
  },
  {
    slug: "engineer-information-security",
    name: "정보보안기사",
    category: "국가기술",
    field: "보안",
    issuer: "국가기술자격 (큐넷 접수)",
    description:
      "시스템·네트워크·애플리케이션 보안과 정보보호 관리체계 전반을 검증하는 보안 분야 대표 국가기술자격입니다. 난이도가 높은 편입니다.",
    subjects: ["시스템 보안", "네트워크 보안", "애플리케이션 보안", "정보보안 일반", "정보보안 관리 및 법규"],
    eligibility: "정보처리기사와 유사 (관련학과 졸업 또는 실무경력 등)",
    passCriteria: "필기: 과목당 40점 이상, 평균 60점 이상 / 실기: 60점 이상",
    officialUrl: "https://www.q-net.or.kr",
    difficulty: 5,
    schedules: [
      { year: 2026, round: "4회", stage: "필기", regStart: "2026-08-31", regEnd: "2026-09-03", examStart: "2026-09-14", examEnd: "2026-10-08", resultDate: "2026-10-16", note: UNOFFICIAL },
      { year: 2026, round: "4회", stage: "실기", regStart: "2026-10-19", regEnd: "2026-10-22", examStart: "2026-11-14", examEnd: "2026-11-29", note: UNOFFICIAL },
    ],
    questions: [
      q("정보보안 일반", "정보보안의 3대 요소(CIA)에 해당하지 않는 것은?", ["기밀성", "무결성", "가용성", "부인방지"], 4, "CIA 는 기밀성(Confidentiality), 무결성(Integrity), 가용성(Availability)입니다.", 1),
      q("정보보안 일반", "대칭키 암호 알고리즘이 아닌 것은?", ["AES", "SEED", "ARIA", "RSA"], 4, "RSA 는 소인수분해의 어려움에 기반한 공개키(비대칭) 암호입니다.", 1),
      q("정보보안 일반", "전자서명이 제공하는 보안 서비스로 거리가 먼 것은?", ["인증", "무결성", "부인방지", "기밀성"], 4, "전자서명은 송신자 개인키로 서명하므로 기밀성은 제공하지 않습니다. 기밀성은 암호화로 보장합니다.", 1),
      q("시스템 보안", "리눅스에서 실행 시 파일 소유자의 권한으로 실행되도록 하는 특수 권한은?", ["Sticky bit", "SetUID", "SetGID", "umask"], 2, "SetUID 가 설정된 파일은 실행한 사용자와 무관하게 소유자 권한으로 실행되어 권한 상승 공격에 악용될 수 있습니다.", 1),
      q("네트워크 보안", "출발지 IP 를 공격 대상 IP 로 위조한 ICMP Echo Request 를 브로드캐스트 주소로 보내는 공격은?", ["Land 공격", "Smurf 공격", "SYN Flooding", "Teardrop"], 2, "Smurf 공격은 다수 호스트의 ICMP Echo Reply 가 피해자에게 몰리도록 합니다.", 1),
      q("네트워크 보안", "외부 네트워크와 내부 네트워크 사이에 위치하여 공개 서버를 배치하는 영역은?", ["VLAN", "DMZ", "VPN", "NAC"], 2, "DMZ 는 웹·메일 서버 등 외부 공개 서버를 내부망과 분리해 두는 완충 구간입니다.", 1),
      q("애플리케이션 보안", "사용자 입력값을 검증하지 않아 악성 스크립트가 다른 사용자의 브라우저에서 실행되는 취약점은?", ["CSRF", "XSS", "SQL Injection", "Directory Traversal"], 2, "XSS 는 출력 시 HTML 인코딩, 입력값 검증, CSP 등으로 방어합니다.", 1),
      q("애플리케이션 보안", "SQL Injection 의 가장 효과적인 대응 방법은?", ["쿠키에 세션 ID 저장", "Prepared Statement(바인딩 변수) 사용", "HTTP 대신 FTP 사용", "에러 메시지 상세 출력"], 2, "파라미터 바인딩을 사용하면 입력값이 SQL 구문으로 해석되지 않습니다.", 1),
      q("정보보안 관리 및 법규", "위험 관리에서 위험을 보험 가입 등으로 제3자에게 넘기는 대응 전략은?", ["위험 회피", "위험 전가", "위험 감소", "위험 수용"], 2, "위험 전가(Transfer)는 보험·아웃소싱 등으로 위험을 이전하는 전략입니다.", 1),
      q("정보보안 관리 및 법규", "개인정보보호법상 민감정보에 해당하지 않는 것은?", ["건강 정보", "정치적 견해", "유전 정보", "이메일 주소"], 4, "민감정보는 사상·신념, 정치적 견해, 건강, 성생활, 유전정보, 범죄경력 등입니다.", 1),
    ],
  },
  {
    slug: "engineer-big-data-analysis",
    name: "빅데이터분석기사",
    category: "국가기술",
    field: "데이터",
    issuer: "한국데이터산업진흥원 (K-DATA)",
    description:
      "빅데이터 분석 기획부터 데이터 수집·전처리, 모델링, 결과 해석까지 전 과정을 검증하는 국가기술자격입니다. 실기는 Python/R 작업형입니다.",
    subjects: ["빅데이터 분석 기획", "빅데이터 탐색", "빅데이터 모델링", "빅데이터 결과 해석"],
    eligibility: "관련학과 졸업 또는 실무경력 등 (기사 응시자격 준용)",
    passCriteria: "필기: 과목당 40점 이상, 평균 60점 이상 / 실기: 60점 이상",
    officialUrl: "https://www.dataq.or.kr",
    difficulty: 4,
    schedules: [
      { year: 2026, round: "제12회", stage: "필기", regStart: "2026-03-03", regEnd: "2026-03-09", examStart: "2026-04-04", examEnd: "2026-04-04", resultDate: "2026-04-24", note: DATAQ },
      { year: 2026, round: "제12회", stage: "실기", regStart: "2026-05-18", regEnd: "2026-05-22", examStart: "2026-06-20", examEnd: "2026-06-20", resultDate: "2026-07-10", note: DATAQ },
      { year: 2026, round: "제13회", stage: "필기", regStart: "2026-08-03", regEnd: "2026-08-07", examStart: "2026-09-05", examEnd: "2026-09-05", resultDate: "2026-09-23", note: DATAQ },
      { year: 2026, round: "제13회", stage: "실기", regStart: "2026-10-26", regEnd: "2026-10-30", examStart: "2026-11-28", examEnd: "2026-11-28", resultDate: "2026-12-18", note: `사전점수 공개 12.11~12.15 · ${DATAQ}` },
    ],
    questions: [
      q("빅데이터 탐색", "결측값 처리 방법 중 단순 대치법이 아닌 것은?", ["평균 대치", "완전 분석(삭제)", "다중 대치", "회귀 대치"], 3, "다중 대치법은 여러 번 대치한 데이터셋을 분석·결합하는 방법으로 단순 대치법과 구분됩니다."),
      q("빅데이터 탐색", "IQR(사분위 범위)을 이용한 이상치 판단 기준으로 옳은 것은?", ["Q1 - 1.5×IQR 미만 또는 Q3 + 1.5×IQR 초과", "평균 ± 1 표준편차 밖", "중앙값 ± IQR 밖", "Q2 ± 3×IQR 밖"], 1, "박스플롯에서는 Q1-1.5IQR, Q3+1.5IQR 를 벗어나는 값을 이상치로 봅니다."),
      q("빅데이터 모델링", "과적합(Overfitting)을 줄이는 방법으로 거리가 먼 것은?", ["교차 검증", "정규화(L1/L2)", "학습 데이터 축소", "드롭아웃"], 3, "학습 데이터를 줄이면 오히려 과적합 위험이 커집니다. 데이터 증강이 도움이 됩니다."),
      q("빅데이터 모델링", "여러 개의 의사결정나무를 배깅 방식으로 결합하고 변수도 무작위로 선택하는 앙상블 기법은?", ["AdaBoost", "랜덤 포레스트", "XGBoost", "KNN"], 2, "랜덤 포레스트는 부트스트랩 샘플과 무작위 변수 선택으로 나무 간 상관을 낮춥니다."),
      q("빅데이터 결과 해석", "ROC 곡선 아래 면적(AUC)에 대한 설명으로 옳은 것은?", ["0.5 이면 완벽한 분류기이다", "1 에 가까울수록 분류 성능이 좋다", "음수 값을 가질 수 있다", "회귀 모델 평가지표이다"], 2, "AUC 0.5 는 무작위 수준, 1.0 은 완벽한 분류를 의미합니다."),
      q("빅데이터 분석 기획", "개인정보 비식별화 기법 중 '35세 → 30대'처럼 구체적인 값을 구간으로 바꾸는 것은?", ["가명처리", "총계처리", "데이터 범주화", "데이터 마스킹"], 3, "범주화는 구체적 값을 구간·범주로 바꿉니다. 이름 일부를 OO 처리하는 것은 마스킹에 해당합니다."),
    ],
  },
  {
    slug: "computer-specialist-1",
    name: "컴퓨터활용능력 1급",
    shortName: "컴활 1급",
    category: "국가공인 민간",
    field: "사무",
    issuer: "대한상공회의소",
    description:
      "스프레드시트(엑셀)와 데이터베이스(액세스) 활용 능력을 검증하는 사무 자격입니다. 공공기관·기업 가산점으로 널리 활용됩니다.",
    subjects: ["컴퓨터 일반", "스프레드시트 일반", "데이터베이스 일반"],
    eligibility: "제한 없음",
    passCriteria: "필기: 과목당 40점 이상, 평균 60점 이상 / 실기: 스프레드시트·데이터베이스 각각 70점 이상",
    officialUrl: "https://license.korcham.net",
    difficulty: 3,
    schedules: [],
    questions: [
      q("컴퓨터 일반", "다음 중 휘발성 메모리는?", ["ROM", "RAM", "SSD", "HDD"], 2, "RAM 은 전원이 꺼지면 내용이 사라지는 휘발성 메모리입니다."),
      q("컴퓨터 일반", "IPv6 주소의 비트 수는?", ["32비트", "64비트", "128비트", "256비트"], 3, "IPv6 는 128비트를 16비트씩 8개 필드로 나눠 16진수로 표기합니다."),
      q("스프레드시트 일반", "엑셀에서 =VLOOKUP(A2, $D$2:$F$100, 3, FALSE) 의 의미로 옳은 것은?", ["A2 값을 D열에서 근사 일치로 찾는다", "A2 값을 D열에서 정확히 찾아 같은 행의 F열 값을 반환한다", "A2 값을 F열에서 찾아 D열 값을 반환한다", "D2:F100 범위의 3번째 행을 반환한다"], 2, "VLOOKUP 은 범위 첫 열에서 찾고, 3은 범위의 세 번째 열(F), FALSE 는 정확히 일치를 뜻합니다."),
      q("스프레드시트 일반", "셀 참조 중 열은 고정하고 행은 상대 참조하는 것은?", ["A1", "$A$1", "$A1", "A$1"], 3, "$ 가 붙은 쪽이 고정됩니다. $A1 은 열 A 고정, 행 상대 참조입니다."),
      q("데이터베이스 일반", "액세스에서 테이블의 각 레코드를 고유하게 식별하는 필드는?", ["외래 키", "기본 키", "인덱스", "조회 필드"], 2, "기본 키는 NULL 을 허용하지 않으며 중복 값을 가질 수 없습니다."),
    ],
  },
  {
    slug: "aws-saa",
    name: "AWS Certified Solutions Architect – Associate",
    shortName: "AWS SAA",
    category: "국제",
    field: "클라우드",
    issuer: "Amazon Web Services",
    description:
      "AWS 서비스를 활용해 안전하고 고가용성·비용 효율적인 아키텍처를 설계하는 능력을 검증하는 국제 자격입니다. 상시 응시(CBT) 가능하며 한국어 시험을 지원합니다.",
    subjects: ["보안 아키텍처 설계", "복원력 있는 아키텍처 설계", "고성능 아키텍처 설계", "비용 최적화 아키텍처 설계"],
    eligibility: "제한 없음",
    passCriteria: "1000점 만점 중 720점 이상",
    fee: "150 USD",
    officialUrl: "https://aws.amazon.com/certification/",
    difficulty: 3,
    schedules: [],
    questions: [
      q("복원력 있는 아키텍처 설계", "하나의 리전 내 여러 가용 영역(AZ)에 RDS 대기 인스턴스를 자동 동기 복제하여 장애 조치를 지원하는 기능은?", ["읽기 전용 복제본", "Multi-AZ 배포", "자동 백업", "Aurora Serverless"], 2, "Multi-AZ 는 고가용성(장애 조치)용, 읽기 전용 복제본은 읽기 성능 확장용입니다."),
      q("비용 최적화 아키텍처 설계", "자주 접근하지 않지만 필요할 때 밀리초 단위로 즉시 조회해야 하는 데이터에 가장 비용 효율적인 S3 스토리지 클래스는?", ["S3 Standard", "S3 Standard-IA", "S3 Glacier Deep Archive", "S3 Express One Zone"], 2, "Standard-IA 는 저장 비용이 낮고 즉시 조회가 가능하지만 조회 요금이 붙습니다. Deep Archive 는 복원에 수 시간이 걸립니다."),
      q("보안 아키텍처 설계", "EC2 인스턴스에서 S3 에 접근할 때 가장 안전한 자격 증명 방법은?", ["액세스 키를 코드에 하드코딩", "IAM 역할을 인스턴스 프로파일로 연결", "루트 계정 키 사용", "S3 버킷을 퍼블릭으로 설정"], 2, "IAM 역할은 임시 자격 증명을 자동 교체하므로 장기 키 노출 위험이 없습니다."),
      q("고성능 아키텍처 설계", "전 세계 사용자에게 정적 콘텐츠를 낮은 지연 시간으로 제공하기 위한 서비스는?", ["Amazon CloudFront", "AWS Direct Connect", "Amazon Route 53 Resolver", "AWS Transit Gateway"], 1, "CloudFront 는 엣지 로케이션에 콘텐츠를 캐시하는 CDN 서비스입니다."),
      q("보안 아키텍처 설계", "프라이빗 서브넷의 EC2 가 인터넷으로 아웃바운드 통신만 하도록 할 때 필요한 구성은?", ["인터넷 게이트웨이를 프라이빗 서브넷에 직접 연결", "퍼블릭 서브넷에 NAT 게이트웨이 배치 후 라우팅", "보안 그룹 인바운드 전체 허용", "Elastic IP 를 EC2 에 할당"], 2, "NAT 게이트웨이는 퍼블릭 서브넷에 두고, 프라이빗 서브넷 라우팅 테이블의 0.0.0.0/0 을 NAT 로 향하게 합니다."),
    ],
  },
];
