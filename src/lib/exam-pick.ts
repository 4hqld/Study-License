/**
 * 과목별 균등 출제: count 를 과목 수로 나눠 과목마다 같은 수만큼 고른다 (80문항 / 4과목 → 20문항씩).
 * 나머지는 앞 과목부터 1문항씩 더 배정하고, 문항이 모자란 과목의 몫은 다른 과목에서 채운다.
 * 결과는 과목 순서(자격증 과목 목록 순, 그 외 과목은 뒤)대로 묶고, 과목 안에서는 입력 순서(무작위)를 유지한다.
 */
export function pickBalanced<T extends { subject: string }>(shuffled: T[], count: number, subjectOrder: string[]): T[] {
  const groups = new Map<string, T[]>();
  for (const r of shuffled) groups.set(r.subject, [...(groups.get(r.subject) ?? []), r]);
  const rank = (s: string) => {
    const i = subjectOrder.indexOf(s);
    return i === -1 ? subjectOrder.length : i;
  };
  const order = [...groups.keys()].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, "ko"));
  if (!order.length) return [];

  const base = Math.floor(count / order.length);
  const quota = new Map(order.map((s, i) => [s, Math.min(base + (i < count % order.length ? 1 : 0), groups.get(s)!.length)]));
  // 모자란 몫을 남은 문항이 있는 과목에 앞에서부터 1문항씩 돌아가며 채운다
  let left = count - [...quota.values()].reduce((a, b) => a + b, 0);
  while (left > 0) {
    let added = false;
    for (const s of order) {
      if (left > 0 && quota.get(s)! < groups.get(s)!.length) {
        quota.set(s, quota.get(s)! + 1);
        left--;
        added = true;
      }
    }
    if (!added) break;
  }
  return order.flatMap((s) => groups.get(s)!.slice(0, quota.get(s)));
}
