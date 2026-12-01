import Link from "next/link";
import { EXAM_TYPE_LABEL, type ExamType } from "@/db/schema";

type Point = { id: number; type: ExamType; score: number; createdAt: Date; certName: string };

const SERIES_BG: Record<ExamType, string> = {
  written: "bg-series-written",
  practical: "bg-series-practical",
};

/**
 * 최근 응시 점수 막대 차트 (오래된 순 → 최신)
 * - 색은 시험 구분(필기/실기)을 나타내며 범례로 항상 함께 표시
 * - 60점 참고선(실제 합격 기준은 자격증마다 다름), 막대 hover 시 상세 툴팁, 클릭 시 결과 상세로 이동
 */
export function ScoreTrend({ points }: { points: Point[] }) {
  if (!points.length) {
    return (
      <div className="grid h-48 place-items-center text-center text-sm text-muted">
        <p>
          아직 응시한 모의고사가 없습니다.
          <br />
          모의고사를 풀면 점수 추이가 여기에 표시됩니다.
        </p>
      </div>
    );
  }
  const types = [...new Set(points.map((p) => p.type))];
  const H = 176; // px, 막대 영역 높이

  return (
    <div>
      <div className="mb-3 flex items-center gap-4 text-xs text-muted">
        {(["written", "practical"] as const)
          .filter((t) => types.includes(t))
          .map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-sm ${SERIES_BG[t]}`} />
              {EXAM_TYPE_LABEL[t]}
            </span>
          ))}
        <span className="ml-auto flex items-center gap-1.5">
          <span className="w-4 border-t border-dashed border-muted" />
          60점 참고선
        </span>
      </div>

      <div className="flex gap-2">
        {/* y축 눈금 */}
        <div className="relative w-7 shrink-0 text-right text-[0.625rem] text-muted" style={{ height: H }}>
          {[100, 60, 0].map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: H - (v / 100) * H }}>
              {v}
            </span>
          ))}
        </div>

        <div className="relative flex-1" style={{ height: H }}>
          {/* 그리드 & 60점 참고선 */}
          <div className="absolute inset-x-0 top-0 border-t border-border" />
          <div className="absolute inset-x-0 border-t border-dashed border-muted/70" style={{ top: H * 0.4 }} />
          <div className="absolute inset-x-0 bottom-0 border-t border-border" />

          <div className="absolute inset-0 flex items-end gap-[2px]">
            {points.map((p) => {
              const date = new Date(p.createdAt).toLocaleDateString("ko-KR", {
                timeZone: "Asia/Seoul",
                month: "numeric",
                day: "numeric",
              });
              return (
                <Link
                  key={p.id}
                  href={`/history/${p.id}`}
                  className="group relative flex h-full max-w-10 flex-1 items-end justify-center"
                  aria-label={`${date} ${p.certName} ${EXAM_TYPE_LABEL[p.type]} ${p.score}점`}
                >
                  <span
                    className={`w-full max-w-7 rounded-t-[4px] transition-opacity group-hover:opacity-80 ${SERIES_BG[p.type]}`}
                    style={{ height: Math.max(2, (p.score / 100) * H) }}
                  />
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs shadow-lg group-hover:block group-focus-visible:block">
                    <span className="block font-semibold text-foreground">{p.score}점</span>
                    <span className="block text-muted">
                      {p.certName} · {EXAM_TYPE_LABEL[p.type]} · {date}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      <p className="mt-2 pl-9 text-[0.6875rem] text-muted">최근 {points.length}회 · 막대를 누르면 결과 상세로 이동합니다.</p>
    </div>
  );
}
