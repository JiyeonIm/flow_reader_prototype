import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useT } from "../i18n";
import type { PdfEngine, PdfHandle } from "./engine";
import { validPage } from "./roundtrip";

/** 배율(%) 단계. 100 = 화면 너비에 맞춤(DEC-066). */
export const ZOOMS = [100, 125, 150, 200, 300, 400] as const;
const FALLBACK_WIDTH = 360;

interface Props {
  file: File | null;
  page: number;
  total: number; // 서버가 알려 준 총 쪽수
  engine: PdfEngine;
  onBack: () => void;
}

/** 원본 보기: 로컬 File의 한 쪽을 PDF.js로 그린다. 쪽 이동 컨트롤은 두지 않는다(진입한 쪽만, DEC-066). */
export function OriginalView({ file, page, total, engine, onBack }: Props) {
  const t = useT();
  const [zoomIdx, setZoomIdx] = useState(0);
  const [handle, setHandle] = useState<PdfHandle | null>(null);
  const [loadErr, setLoadErr] = useState(false);
  const [renderErr, setRenderErr] = useState(false);
  const [rendered, setRendered] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [width, setWidth] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const zoom = ZOOMS[zoomIdx];
  const pageOk = validPage(page, total) && (handle === null || validPage(page, handle.numPages));

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    setWidth(Math.floor(el.clientWidth));
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setWidth(Math.floor(el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 로컬 File을 연다. 서버 요청 없음.
  useEffect(() => {
    if (!file || !validPage(page, total)) return;
    let stale = false;
    let h: PdfHandle | null = null;
    setLoadErr(false);
    setHandle(null);
    engine
      .load(file)
      .then((x) => {
        if (stale) x.destroy();
        else setHandle((h = x));
      })
      .catch(() => {
        if (!stale) setLoadErr(true);
      });
    return () => {
      stale = true;
      h?.destroy();
    };
    // page·total은 열기 조건일 뿐이라 다시 열지 않는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, engine, attempt]);

  // 쪽·배율·너비가 바뀌면 새 canvas(key)에 다시 그린다.
  useEffect(() => {
    if (!handle || !pageOk || !canvas.current) return;
    let stale = false;
    setRendered(null);
    setRenderErr(false);
    const job = handle.render(page, canvas.current, (width || FALLBACK_WIDTH) * (zoom / 100));
    job.done
      .then((r) => {
        if (!stale) setRendered(r.page);
      })
      .catch(() => {
        if (!stale) setRenderErr(true);
      });
    return () => {
      stale = true;
      job.cancel();
    };
  }, [handle, page, pageOk, zoom, width, attempt]);

  const retry = () => {
    setRenderErr(false);
    setAttempt((n) => n + 1);
  };
  const vars = { page: String(page), total: String(total) };

  let status: React.ReactNode = null;
  if (!file) status = <p data-testid="original-error" data-kind="no-file">{t("original.noFile")}</p>;
  else if (!validPage(page, total) || (handle && !validPage(page, handle.numPages)))
    status = <p data-testid="original-error" data-kind="bad-page">{t("original.badPage", handle ? { ...vars, total: String(handle.numPages) } : vars)}</p>;
  else if (loadErr || renderErr)
    status = (
      <p data-testid="original-error" data-kind={loadErr ? "load" : "render"}>
        {t(loadErr ? "original.loadError" : "original.renderError", vars)}{" "}
        <button type="button" data-testid="original-retry" onClick={retry}>
          {t("original.retry")}
        </button>
      </p>
    );
  else if (rendered === null) status = <p data-testid="original-loading" role="status">{t("original.loading", vars)}</p>;

  const showCanvas = !!file && pageOk && !loadErr && !renderErr;
  return (
    <section className="original" data-testid="original-view" aria-label={t("screen.original")}>
      <div className="orig-bar">
        <button type="button" data-testid="back-to-reader" onClick={onBack}>
          {t("original.back")}
        </button>
        <span data-testid="original-page">{t("original.pageOf", vars)}</span>
      </div>
      <div className="orig-zoom" role="group" aria-label={t("original.zoom.aria")}>
        <button type="button" data-testid="zoom-out" disabled={zoomIdx === 0} onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}>
          {t("original.zoomOut")}
        </button>
        <span data-testid="zoom-level">{zoom}%</span>
        <button type="button" data-testid="zoom-in" disabled={zoomIdx === ZOOMS.length - 1} onClick={() => setZoomIdx((i) => Math.min(ZOOMS.length - 1, i + 1))}>
          {t("original.zoomIn")}
        </button>
        <button type="button" data-testid="zoom-fit" disabled={zoomIdx === 0} onClick={() => setZoomIdx(0)}>
          {t("original.zoomFit")}
        </button>
      </div>
      {status}
      <div className="orig-scroll" ref={wrap} tabIndex={0} role="region" aria-label={t("original.canvas.aria", vars)}>
        {showCanvas && (
          <canvas
            key={`${page}-${zoom}-${width}-${attempt}-${handle ? 1 : 0}`}
            ref={canvas}
            data-testid="original-canvas"
            data-requested-page={page}
            data-rendered-page={rendered ?? ""}
            role="img"
            aria-label={t("original.canvas.aria", vars)}
          />
        )}
      </div>
    </section>
  );
}
