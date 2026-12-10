// M(jsdom): 쪽 머리 버튼·북마크 토글 마크업(T15, DEC-091·092·094). 인수 증거 아님, 인수는 e2e R.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { segmentFixture } from "../fixtures";
import { SettingsProvider } from "../settings/SettingsContext";
import { ReaderView } from "./ReaderView";

beforeEach(() => {
  localStorage.clear();
  window.matchMedia = (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

function draw(lang: "ko" | "en", marked: string[] = []) {
  localStorage.setItem("flowreader.lang", lang);
  const open = vi.fn();
  const toggle = vi.fn();
  render(
    <SettingsProvider>
      <ReaderView segment={segmentFixture()} onOpenOriginal={open} bookmarked={new Set(marked)} onToggleBookmark={toggle} />
    </SettingsProvider>,
  );
  return { open, toggle };
}

test("q_ui_pageentry_1 mock: one page button per text page inside the page head; none on the no-text page; kind and label", () => {
  const { open } = draw("ko");
  const heads = [...document.querySelectorAll(".reader section.page")];
  expect(heads.map((s) => s.getAttribute("data-page"))).toEqual(["1", "2", "3", "4"]);
  const pageBtns = (s: Element) => s.querySelectorAll('[data-entry-kind="page"]');
  expect(heads.map((s) => pageBtns(s).length)).toEqual([1, 1, 0, 1]);
  for (const s of heads) if (pageBtns(s).length) expect(s.querySelector(".page-head")!.contains(pageBtns(s)[0])).toBe(true);
  expect(heads[2].querySelectorAll('[data-entry-kind="no-text"]').length).toBe(1);
  const b = pageBtns(heads[1])[0] as HTMLElement;
  expect(b.textContent).toBe("원본 2쪽 보기");
  expect(b.getAttribute("aria-label")).toBeNull();
  expect(b.hasAttribute("data-for-block")).toBe(false);
  fireEvent.click(b);
  expect(open).toHaveBeenCalledWith({ page: 2, blockId: null, kind: "page" });
  expect(screen.getAllByTestId("page-mark").map((e) => e.textContent)).toEqual(["1쪽", "2쪽", "3쪽", "4쪽"]);
});

test("q_ui_pageentry_1 mock: page button label follows the language (en)", () => {
  draw("en");
  expect(document.querySelector('section.page[data-page="4"] [data-entry-kind="page"]')!.textContent).toBe("View original page 4");
});

test.each([["ko", "북마크 추가", "북마크 해제"], ["en", "Add bookmark", "Remove bookmark"]] as const)("q_ui_bmcompact_1 mock: toggle keeps testid, aria-pressed, aria-label and text; ribbon icon is decorative (%s)", (lang, add, remove) => {
  draw(lang, ["d:p4:b0"]);
  const btns = screen.getAllByTestId("bookmark-toggle-block");
  const off = btns.find((b) => b.getAttribute("data-for-block") === "d:p1:b1")!;
  const on = btns.find((b) => b.getAttribute("data-for-block") === "d:p4:b0")!;
  expect(off.getAttribute("aria-pressed")).toBe("false");
  expect(off.textContent).toBe(add);
  expect(off.getAttribute("aria-label")).toBe(`${add}: 첫 문단`);
  expect(on.getAttribute("aria-pressed")).toBe("true");
  expect(on.textContent).toBe(remove);
  expect(on.getAttribute("aria-label")).toBe(`${remove}: 넷째 쪽 문단`);
  for (const [b, filled] of [[off, "false"], [on, "true"]] as const) {
    const svg = b.querySelector("svg")!;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("focusable")).toBe("false");
    expect(svg.querySelector("title")).toBeNull();
    expect(svg.getAttribute("data-filled")).toBe(filled);
  }
});
