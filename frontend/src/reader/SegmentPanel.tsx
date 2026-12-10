import { useState } from "react";
import { useT } from "../i18n";
import { rangeLabel } from "./labels";
import { nextRange, pendingSlots, readyRanges, slots, type Range, type Session } from "./session";

interface Props {
  session: Session;
  readPage: number; // 읽은 위치(뷰포트 상단 블록의 쪽)
  onRequest: (start: number, end: number, scroll: boolean) => void;
}

/** 구간 패널(DEC-070·071): 준비된 범위·읽은 위치·요청 대기, 다음 구간 읽기, 구간 이동. 상태는 색이 아닌 글자. */
export function SegmentPanel({ session, readPage, onRequest }: Props) {
  const t = useT();
  const total = session.document?.totalPages ?? 0;
  const { segments, more } = session;
  const loading = more?.state === "loading";
  const next = nextRange(segments, total);
  const pending = pendingSlots(segments, total);
  const ready = new Set(segments.map((g) => g.startPage));
  const [pick, setPick] = useState<number>(1);
  const label = (r: Range) => rangeLabel(t, r.start, r.end);
  const picked = slots(total).find((r) => r.start === pick) ?? { start: 1, end: Math.min(5, total) };

  return (
    <section className="segment-panel" data-testid="segment-panel" aria-label={t("segment.panel.aria")}>
      <p data-testid="segment-status">
        {readyRanges(segments)
          .map((r) => t("segment.done", { range: label(r) }))
          .join(", ")}
      </p>
      <p data-testid="reading-position">{t("segment.position", { page: String(readPage) })}</p>
      {pending.length > 0 && <p data-testid="segment-pending">{t("segment.pending", { ranges: pending.map(label).join(", ") })}</p>}
      {more && more.state === "loading" && <p data-testid="segment-more-status">{t("segment.preparing", { range: label(more) })}</p>}
      {more && more.state === "failed" && (
        <div data-testid="segment-more-error" data-code={more.errorCode ?? undefined}>
          <p>{t("segment.failedMore", { range: label(more) })}</p>
          <button type="button" data-testid="segment-retry" onClick={() => onRequest(more.start, more.end, false)}>
            {t("segment.retry", { range: label(more) })}
          </button>
        </div>
      )}
      {next ? (
        <button type="button" data-testid="next-segment" disabled={loading} onClick={() => onRequest(next.start, next.end, false)}>
          {t("segment.next", { range: label(next) })}
        </button>
      ) : (
        <p data-testid="segment-all-ready">{t("segment.allReady")}</p>
      )}
      <div className="seg-move" role="group" aria-label={t("segment.move.aria")}>
        <label>
          {t("segment.move.label")}{" "}
          <select data-testid="segment-select" value={picked.start} disabled={loading} onChange={(e) => setPick(Number(e.target.value))}>
            {slots(total).map((r) => (
              <option key={r.start} value={r.start}>
                {label(r)} · {t(ready.has(r.start) ? "segment.state.ready" : "segment.state.pending")}
              </option>
            ))}
          </select>
        </label>
        <button type="button" data-testid="segment-go" disabled={loading} onClick={() => onRequest(picked.start, picked.end, true)}>
          {t("segment.move.go")}
        </button>
      </div>
    </section>
  );
}
