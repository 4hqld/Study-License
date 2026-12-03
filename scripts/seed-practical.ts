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

/**
 * 실기 시드 문항. 정보처리기사 실기는 scripts/data/ai/eip27-practical-r*.json 으로 옮겨 관리한다.
 */
export const practicalSeeds: Record<string, SeedPractical[]> = {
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

/**
 * 더 이상 쓰지 않는 실기 시드 문항. 시드 실행 시 유형·본문·코드가 모두 같은 기존 행(문항 ID 없음)을 삭제한다.
 * 정보처리기사: 실기 1회차의 코드 해석 문항을 파이썬 재귀 함수로 통일하면서 뺀 C·Java·Python 문항 4개
 */
export const retiredPracticalSeeds: Record<string, { question: string; code: string | null }[]> = {
  "engineer-information-processing": [
    {
      question: "다음 C 프로그램의 실행 결과를 쓰시오.",
      code: `#include <stdio.h>

int main() {
    int sum = 0;
    for (int i = 1; i <= 10; i++) {
        if (i % 3 == 0) continue;
        sum += i;
    }
    printf("%d", sum);
    return 0;
}`,
    },
    {
      question: "다음 Java 프로그램의 실행 결과를 쓰시오.",
      code: `public class Main {
    static int f(int n) {
        if (n <= 1) return 1;
        return n * f(n - 2);
    }

    public static void main(String[] args) {
        System.out.println(f(7));
    }
}`,
    },
    {
      question: "다음 Python 코드의 실행 결과를 쓰시오.",
      code: `a = [1, 2, 3, 4, 5]
b = a[1:4]
b.reverse()
print(sum(b) * len(a[::2]))`,
    },
    {
      question: "다음 C 프로그램의 실행 결과를 쓰시오.",
      code: `#include <stdio.h>

int main() {
    int arr[5] = {10, 20, 30, 40, 50};
    int *p = arr + 1;
    printf("%d", *(p + 2) + p[0]);
    return 0;
}`,
    },
  ],
};
