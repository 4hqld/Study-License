"use client"; // 에러 경계는 클라이언트 컴포넌트여야 한다.

import { useEffect } from "react";
import Link from "next/link";

/**
 * 페이지 렌더링 중 에러(주로 DB 일시 장애)가 나면 헤더·푸터는 그대로 두고 본문만 이 안내로 바꾼다.
 */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="card mx-auto max-w-xl p-8 text-center">
      <h1 className="text-xl font-bold">정보를 잠시 불러올 수 없습니다</h1>
      <p className="mt-3 text-sm text-muted">
        서버에 일시적인 문제가 생겨 자격증·시험 일정 정보를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요. 학습 가이드와
        사이트 소개는 지금도 볼 수 있습니다.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => retry()} className="btn-primary">
          다시 시도
        </button>
        <Link href="/guides" className="btn-ghost">
          학습 가이드 보기
        </Link>
      </div>
    </div>
  );
}
