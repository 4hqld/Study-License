/**
 * 실기(주관식) 시드 문제 — 이 프로젝트를 위해 새로 작성한 연습 문제 (기출문제 원문 아님)
 * acceptedAnswers: 자동 채점 인정 답 (공백·대소문자·따옴표·끝 마침표 무시하고 비교)
 */

export type SeedPractical = {
  type: "practical";
  subject: string;
  question: string;
  code?: string;
  answerText: string;
  acceptedAnswers: string[];
  explanation: string;
};

function p(
  subject: string,
  question: string,
  answerText: string,
  acceptedAnswers: string[],
  explanation: string,
  code?: string,
): SeedPractical {
  return { type: "practical", subject, question, answerText, acceptedAnswers, explanation, code };
}

export const practicalSeeds: Record<string, SeedPractical[]> = {
  "engineer-information-processing": [
    p(
      "프로그래밍 언어 활용",
      "다음 C 프로그램의 실행 결과를 쓰시오.",
      "37",
      ["37"],
      "1~10의 합 55에서 3의 배수(3+6+9=18)를 continue 로 건너뛰므로 55 - 18 = 37 입니다.",
      `#include <stdio.h>

int main() {
    int sum = 0;
    for (int i = 1; i <= 10; i++) {
        if (i % 3 == 0) continue;
        sum += i;
    }
    printf("%d", sum);
    return 0;
}`,
    ),
    p(
      "프로그래밍 언어 활용",
      "다음 Java 프로그램의 실행 결과를 쓰시오.",
      "105",
      ["105"],
      "f(7) = 7 × f(5) = 7 × 5 × f(3) = 7 × 5 × 3 × f(1) = 105 입니다. n 이 1 이하이면 1을 반환합니다.",
      `public class Main {
    static int f(int n) {
        if (n <= 1) return 1;
        return n * f(n - 2);
    }

    public static void main(String[] args) {
        System.out.println(f(7));
    }
}`,
    ),
    p(
      "프로그래밍 언어 활용",
      "다음 Python 코드의 실행 결과를 쓰시오.",
      "27",
      ["27"],
      "a[1:4] 는 [2, 3, 4] 이고 합은 9 입니다. a[::2] 는 [1, 3, 5] 로 길이 3 이므로 9 × 3 = 27 입니다. reverse() 는 합에 영향이 없습니다.",
      `a = [1, 2, 3, 4, 5]
b = a[1:4]
b.reverse()
print(sum(b) * len(a[::2]))`,
    ),
    p(
      "프로그래밍 언어 활용",
      "다음 C 프로그램의 실행 결과를 쓰시오.",
      "60",
      ["60"],
      "p 는 arr[1](20)을 가리킵니다. *(p + 2) 는 arr[3] = 40, p[0] 은 20 이므로 합은 60 입니다.",
      `#include <stdio.h>

int main() {
    int arr[5] = {10, 20, 30, 40, 50};
    int *p = arr + 1;
    printf("%d", *(p + 2) + p[0]);
    return 0;
}`,
    ),
    p(
      "데이터베이스",
      "[학생] 테이블을 점수가 높은 순서(내림차순)로 조회하려고 한다. 빈칸 ( ① ) 에 들어갈 키워드를 쓰시오.",
      "DESC",
      ["DESC", "DESCENDING"],
      "ORDER BY 의 기본값은 오름차순(ASC)이며, 내림차순은 DESC 를 사용합니다.",
      `SELECT 이름, 점수
FROM 학생
ORDER BY 점수 ( ① );`,
    ),
    p(
      "데이터베이스",
      "트랜잭션의 특성 중, 트랜잭션의 연산이 데이터베이스에 모두 반영되거나 전혀 반영되지 않아야 한다는 성질을 쓰시오.",
      "원자성 (Atomicity)",
      ["원자성", "Atomicity", "원자성(Atomicity)"],
      "ACID 중 원자성(Atomicity)은 All or Nothing 성질이며 Commit 과 Rollback 으로 보장됩니다.",
    ),
    p(
      "데이터베이스",
      "정규화가 충분히 이루어지지 않은 릴레이션에서 발생할 수 있는 이상(Anomaly) 현상 3가지를 쓰시오.",
      "삽입 이상, 삭제 이상, 갱신 이상",
      [
        "삽입 이상, 삭제 이상, 갱신 이상",
        "삽입 이상, 갱신 이상, 삭제 이상",
        "삭제 이상, 삽입 이상, 갱신 이상",
        "갱신 이상, 삽입 이상, 삭제 이상",
        "삽입, 삭제, 갱신",
        "삽입, 갱신, 삭제",
      ],
      "데이터 중복으로 인해 원치 않는 데이터까지 함께 삽입·삭제되거나, 일부만 수정되어 불일치가 생기는 현상입니다. 순서는 무관하므로 표현이 다르면 직접 채점하세요.",
    ),
    p(
      "소프트웨어 설계",
      "요구사항 분석 → 설계 → 구현 → 테스트 → 유지보수 단계를 순차적으로 진행하며, 이전 단계로 돌아가기 어려운 고전적 소프트웨어 생명주기 모델을 쓰시오.",
      "폭포수 모델 (Waterfall Model)",
      ["폭포수 모델", "폭포수", "Waterfall", "Waterfall Model", "폭포수모형", "폭포수 모형"],
      "폭포수 모델은 각 단계가 끝나야 다음 단계로 넘어가는 선형 순차 모델로, 요구사항 변경에 취약합니다.",
    ),
    p(
      "소프트웨어 설계",
      "호환되지 않는 인터페이스를 가진 클래스를 클라이언트가 기대하는 인터페이스로 변환하여 함께 동작하게 해주는 GoF 구조 패턴을 쓰시오.",
      "어댑터 패턴 (Adapter)",
      ["어댑터", "어댑터 패턴", "Adapter", "Adapter Pattern"],
      "어댑터 패턴은 기존 클래스를 수정하지 않고 래퍼(Wrapper)를 두어 인터페이스를 맞춥니다.",
    ),
    p(
      "소프트웨어 개발",
      "입력 조건의 경계에서 오류가 발생할 확률이 높다는 점을 이용하여, 경계 값과 그 주변 값을 테스트 케이스로 선정하는 블랙박스 테스트 기법을 쓰시오.",
      "경계값 분석 (Boundary Value Analysis)",
      ["경계값 분석", "경계 값 분석", "경계값분석", "Boundary Value Analysis", "BVA"],
      "예를 들어 입력 범위가 1~100 이면 0, 1, 100, 101 등을 테스트합니다.",
    ),
    p(
      "정보시스템 구축 관리",
      "공격자가 웹 애플리케이션의 입력값에 SQL 구문을 삽입하여 데이터베이스를 비정상적으로 조회·조작하는 공격 기법을 쓰시오.",
      "SQL 인젝션 (SQL Injection)",
      ["SQL Injection", "SQL 인젝션", "SQL 삽입", "SQLi", "SQL 삽입 공격"],
      "Prepared Statement(바인딩 변수) 사용과 입력값 검증으로 방어합니다.",
    ),
    p(
      "정보시스템 구축 관리",
      "네트워크에서 IP 주소를 물리 주소(MAC 주소)로 변환해 주는 프로토콜의 영문 약어를 쓰시오.",
      "ARP",
      ["ARP", "Address Resolution Protocol"],
      "반대로 MAC 주소를 IP 주소로 변환하는 프로토콜은 RARP 입니다.",
    ),
  ],

  "engineer-information-security": [
    p(
      "네트워크 보안",
      "출발지 IP 주소와 목적지 IP 주소를 공격 대상의 IP 로 동일하게 위조한 패킷을 전송하여, 대상 시스템이 자기 자신에게 응답하며 부하가 걸리도록 하는 공격을 쓰시오.",
      "Land 공격 (LAND Attack)",
      ["Land", "Land 공격", "LAND Attack", "Land Attack", "랜드 공격"],
      "출발지와 목적지 IP 가 같은 패킷을 필터링하여 방어합니다.",
    ),
    p(
      "네트워크 보안",
      "TCP 3-Way Handshake 를 악용해 SYN 패킷만 대량으로 전송하고 ACK 를 보내지 않아, 서버의 연결 대기 큐(Backlog)를 고갈시키는 공격을 쓰시오.",
      "SYN Flooding",
      ["SYN Flooding", "SYN Flood", "SYN 플러딩", "SYN 플러딩 공격", "TCP SYN Flooding"],
      "SYN Cookie, 백로그 큐 크기 증가, 타임아웃 단축 등으로 대응합니다.",
    ),
    p(
      "시스템 보안",
      "리눅스에서 로그인 실패 기록이 저장되며 lastb 명령으로 확인할 수 있는 로그 파일명을 쓰시오.",
      "btmp (/var/log/btmp)",
      ["btmp", "/var/log/btmp"],
      "wtmp 는 로그인·로그아웃 성공 기록(last), utmp 는 현재 로그인 사용자(who) 정보입니다.",
    ),
    p(
      "애플리케이션 보안",
      "Apache 웹 서버에서 index 파일이 없는 디렉터리에 접근할 때 파일 목록이 노출되지 않도록, Options 지시자에서 제거해야 하는 값을 쓰시오.",
      "Indexes",
      ["Indexes", "-Indexes"],
      "Options -Indexes 로 설정하거나 Options 에서 Indexes 를 제거하면 디렉터리 리스팅이 차단됩니다.",
      `<Directory "/var/www/html">
    Options ( ① ) FollowSymLinks
    AllowOverride None
</Directory>`,
    ),
    p(
      "정보보안 일반",
      "비밀번호를 해시하여 저장할 때 솔트(Salt)를 함께 사용하는 이유를 서술하시오.",
      "같은 비밀번호라도 사용자마다 다른 해시값이 만들어지도록 하여, 레인보우 테이블 같은 사전 계산 공격과 동일 비밀번호 식별을 어렵게 하기 위해서이다.",
      [],
      "서술형 문제는 자동 채점되지 않습니다. 모범답안과 비교해 핵심 내용(해시값 다양화, 레인보우 테이블 방어)이 포함되면 직접 정답으로 인정하세요.",
    ),
  ],

  "network-manager-2": [
    p(
      "네트워크 운용기기",
      "Cisco 라우터의 사용자 모드(Router>)에서 특권 모드(Router#)로 진입하는 명령어를 쓰시오.",
      "enable",
      ["enable", "en"],
      "특권 모드에서 configure terminal 명령으로 전역 설정 모드에 진입합니다.",
    ),
    p(
      "네트워크 운용기기",
      "Cisco 라우터에서 현재 RAM 에서 동작 중인 설정 내용을 확인하는 명령어를 쓰시오.",
      "show running-config",
      ["show running-config", "show run", "sh run", "show running"],
      "NVRAM 에 저장된 설정은 show startup-config 로 확인합니다.",
    ),
    p(
      "네트워크 운용기기",
      "Cisco 라우터 인터페이스 설정 모드에서 관리적으로 비활성화된 인터페이스를 활성화하는 명령어를 쓰시오.",
      "no shutdown",
      ["no shutdown", "no shut"],
      "라우터 인터페이스는 기본적으로 shutdown 상태이므로 no shutdown 으로 활성화해야 합니다.",
    ),
    p(
      "NOS(네트워크 운영체제)",
      "Windows 명령 프롬프트에서 목적지 호스트까지 패킷이 거쳐 가는 라우터 경로를 확인하는 명령어를 쓰시오.",
      "tracert",
      ["tracert", "tracert.exe"],
      "리눅스에서는 traceroute 명령을 사용합니다. TTL 값을 1씩 늘리며 각 홉의 응답을 확인합니다.",
    ),
  ],
};
