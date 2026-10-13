/**
 * 문제 본문 렌더링
 * - "| a | b |" 형태의 마크다운 표 → HTML 표
 * - 들여쓰기로 그린 도식(트리 등)이 있는 블록 → 고정폭 글꼴로 정렬 유지
 * - 그 외 텍스트는 줄바꿈 유지
 */
type Block = { kind: "text" | "table" | "art"; lines: string[] };

function toBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  for (const line of text.split("\n")) {
    const isTable = /^\s*\|.*\|\s*$/.test(line);
    const kind: Block["kind"] = isTable ? "table" : "text";
    const last = blocks[blocks.length - 1];
    if (last && last.kind === kind) last.lines.push(line);
    else blocks.push({ kind, lines: [line] });
  }
  // 들여쓰기 3칸 이상으로 시작하는 줄이 있는 텍스트 블록은 도식으로 간주
  return blocks.map((b) =>
    b.kind === "text" && b.lines.some((l) => /^ {3,}\S/.test(l)) ? { ...b, kind: "art" as const } : b,
  );
}

function parseRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());
}

export function QuestionText({ text, className = "" }: { text: string; className?: string }) {
  const blocks = toBlocks(text);
  return (
    <div className={className}>
      {blocks.map((b, i) => {
        if (b.kind === "table") {
          const rows = b.lines.map(parseRow).filter((r) => !r.every((c) => /^:?-{2,}:?$/.test(c)));
          const [head, ...body] = rows;
          return (
            <div key={i} className="my-3 overflow-x-auto">
              <table className="min-w-full border-collapse text-sm font-normal">
                <thead>
                  <tr>
                    {head.map((c, j) => (
                      <th key={j} className="border border-border bg-primary-soft px-3 py-1.5 text-left font-semibold">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {body.map((r, j) => (
                    <tr key={j}>
                      {r.map((c, k) => (
                        <td key={k} className="border border-border px-3 py-1.5">
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        const content = b.lines.join("\n").replace(/^\n+|\n+$/g, "");
        if (!content) return null;
        if (b.kind === "art") {
          return (
            <pre key={i} className="my-3 overflow-x-auto font-mono text-sm font-normal leading-snug">
              {content}
            </pre>
          );
        }
        return (
          <p key={i} className="whitespace-pre-wrap">
            {content}
          </p>
        );
      })}
    </div>
  );
}
