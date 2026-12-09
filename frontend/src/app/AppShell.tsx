import { useEffect, useLayoutEffect, useState } from "react";
import type { Api } from "../api/client";
import { errorKey } from "../api/client";
import { useT, type DictKey } from "../i18n";
import type { PdfEngine } from "../original/engine";
import { OriginalView } from "../original/OriginalView";
import { pdfjsEngine } from "../original/pdfjsEngine";
import { findReturnTarget, makeTrip, topBlock, type Entry, type Trip } from "../original/roundtrip";
import { ReaderView } from "../reader/ReaderView";
import { rangeLabel } from "../reader/labels";
import { useOpenDocument } from "../reader/useOpenDocument";
import { SettingsControls } from "../settings/SettingsControls";
import { OpenScreen } from "./OpenScreen";

export type Screen = "open" | "reader" | "original";
const SCREENS: Screen[] = ["open", "reader", "original"];

// 화면 전환은 라우터 없이 메모리 상태로 한다(DEC-060). 원본 왕복 상태(trip)도 메모리에만 둔다(DEC-065).
export function AppShell({ api, pdf = pdfjsEngine }: { api?: Api; pdf?: PdfEngine } = {}) {
  const t = useT();
  const [screen, setScreen] = useState<Screen>("open");
  // 알림 문구는 상태에서 매번 계산한다: 언어를 바꾸면 알림도 선택 언어로 바뀐다
  const [source, setSource] = useState<"none" | "screen" | "session">("none");
  const { session, open } = useOpenDocument(api);
  const [trip, setTrip] = useState<Trip | null>(null); // 원본으로 나가기 전 읽던 블록·원본 쪽

  const go = (s: Screen) => {
    setScreen(s);
    setSource("screen");
  };
  // 한 열 읽기에서 원본으로: 읽던 블록과 진입 쪽을 기억한다. 구간·세션 상태는 그대로 둔다(서버 요청 없음).
  const openOriginal = (entry: Entry) => {
    setTrip(makeTrip(entry, document));
    go("original");
  };
  const navTo = (s: Screen) => {
    if (s === "original" && !trip) {
      const top = screen === "reader" ? topBlock(document) : null; // 메뉴로 들어가면 뷰포트 상단 블록의 쪽을 연다
      openOriginal(top ? { page: top.page, blockId: top.blockId } : { page: 1, blockId: null });
    } else go(s);
  };

  useEffect(() => {
    if (session.phase === "idle") return;
    setSource("session");
    if (session.phase === "ready") setScreen("reader"); // 읽기 화면은 첫 구간이 준비된 뒤에만 연다
  }, [session.phase]);

  useEffect(() => setTrip(null), [session.file]); // 새 문서를 열면 이전 문서의 복귀 지점은 버린다
  useLayoutEffect(() => {
    if (screen === "original") window.scrollTo(0, 0);
  }, [screen]);
  // 읽기 화면으로 돌아오면(버튼·메뉴 모두) 기억한 블록으로 스크롤하고 복귀 지점을 비운다
  useLayoutEffect(() => {
    if (screen !== "reader" || !trip) return;
    const el = findReturnTarget(document, trip);
    if (!el) return;
    el.scrollIntoView({ block: "start" });
    setTrip(null);
  }, [screen, trip]);

  const seg = session.segment;
  const total = session.document?.totalPages;
  const preparingEnd = total ? Math.min(5, total) : 5;
  let announce = "";
  if (source === "screen") announce = t("announce.screen", { name: t(`screen.${screen}` as DictKey) });
  else if (source === "session") {
    if (session.phase === "uploading") announce = t("open.uploading");
    else if (session.phase === "preparing") announce = t("segment.preparing", { range: rangeLabel(t, 1, preparingEnd) });
    else if (session.phase === "ready" && seg) announce = t("segment.done", { range: rangeLabel(t, seg.startPage, seg.endPage) });
    else if (session.phase === "failed" && session.errorCode)
      announce = `${t("segment.failed", { range: rangeLabel(t, 1, preparingEnd) })} ${t(errorKey(session.errorCode))}`;
  }

  return (
    <div className="app" data-testid="app-root">
      <header className="app-header">
        <h1>{t("app.name")}</h1>
        <SettingsControls />
        <nav aria-label={t("nav.aria")} className="nav">
          {SCREENS.map((s) => (
            <button key={s} type="button" data-screen={s} aria-current={screen === s ? "page" : undefined} onClick={() => navTo(s)}>
              {t(`screen.${s}`)}
            </button>
          ))}
        </nav>
      </header>
      <main data-testid={`screen-${screen}`}>
        <h2>{t(`screen.${screen}`)}</h2>
        {screen === "open" && <OpenScreen session={session} onPick={open} />}
        {(screen === "reader" || (screen === "original" && trip && session.phase === "ready")) && (
          <div hidden={screen !== "reader"} data-testid="reader-pane">
            {session.phase === "ready" && seg && session.document ? (
              <>
                <p data-testid="doc-info">
                  <span data-testid="doc-name">{session.document.fileName}</span> · <span data-testid="total-pages">{t("open.total", { n: String(session.document.totalPages) })}</span>
                </p>
                <p data-testid="segment-status">{t("segment.done", { range: rangeLabel(t, seg.startPage, seg.endPage) })}</p>
                <ReaderView segment={seg} onOpenOriginal={openOriginal} />
              </>
            ) : (
              <p data-testid="reader-empty">{t("reader.empty")}</p>
            )}
          </div>
        )}
        {screen === "original" && (
          <OriginalView file={session.document ? session.file : null} page={trip?.page ?? 1} total={session.document?.totalPages ?? 0} engine={pdf} onBack={() => go("reader")} />
        )}
      </main>
      {/* 상태 문구는 색이 아니라 글자로, 선택 언어로 보조기기에 알린다 */}
      <div role="status" aria-live="polite" aria-label={t("status.aria")} data-testid="live-region" className="live">
        {announce}
      </div>
    </div>
  );
}
