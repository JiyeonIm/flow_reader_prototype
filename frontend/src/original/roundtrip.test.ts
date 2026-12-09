// M(jsdom, 가짜 DOM): 왕복 상태 로직. 인수 증거가 아니다(인수는 e2e R).
import { afterEach, expect, test } from "vitest";
import { findReturnTarget, makeTrip, topBlock, validPage } from "./roundtrip";
import { outputScale, MAX_CANVAS_PIXELS } from "./pdfjsEngine";

afterEach(() => (document.body.innerHTML = ""));

function body(tops: Record<string, number>) {
  // id → 요소의 아래 끝(bottom). 가짜 getBoundingClientRect로 뷰포트 위치를 흉내 낸다.
  document.body.innerHTML = `<div data-testid="reader-body">
    <section class="page" data-page="1"><p data-block-id="a" data-page="1"></p><p data-block-id="b" data-page="1"></p></section>
    <section class="page" data-page="3"><p data-block-id="c" data-page="3"></p></section></div>`;
  for (const el of document.querySelectorAll<HTMLElement>("[data-block-id]"))
    el.getBoundingClientRect = () => ({ bottom: tops[el.dataset.blockId!] }) as DOMRect;
}

test("q_fr001_2 unit: validPage accepts only integers 1..total", () => {
  expect([1, 4, 11].map((p) => validPage(p, 11))).toEqual([true, true, true]);
  for (const bad of [0, -1, 12, 1.5, NaN, Number.POSITIVE_INFINITY, "4", null, undefined]) expect(validPage(bad, 11)).toBe(false);
  expect(validPage(1, 0)).toBe(false);
});

test("q_fr001_2 unit: topBlock is the first block whose bottom is below the viewport top", () => {
  body({ a: -50, b: 120, c: 900 });
  expect(topBlock(document)).toEqual({ blockId: "b", page: 1 });
  body({ a: -50, b: -10, c: -5 });
  expect(topBlock(document)).toBeNull();
});

test("q_fr001_2 unit: trip remembers entry block, page and reading block; return prefers the entry block", () => {
  body({ a: -50, b: 120, c: 900 });
  const trip = makeTrip({ page: 3, blockId: "c" }, document);
  expect(trip).toEqual({ page: 3, blockId: "c", readingBlockId: "b" });
  expect(findReturnTarget(document, trip)?.dataset.blockId).toBe("c");
});

test("q_fr002_4 unit: an entry without a block (no-text page) returns to that page section; missing target falls back to the reading block", () => {
  body({ a: -50, b: 120, c: 900 });
  const noText = makeTrip({ page: 3, blockId: null }, document);
  expect(findReturnTarget(document, noText)?.matches('section.page[data-page="3"]')).toBe(true);
  const gone = makeTrip({ page: 9, blockId: "zzz" }, document);
  expect(findReturnTarget(document, gone)?.dataset.blockId).toBe("b");
  expect(findReturnTarget(document, { page: 9, blockId: null, readingBlockId: null })).toBeNull();
});

test("q_fr001_2 unit: outputScale never drops below 1 and caps canvas pixels", () => {
  expect(outputScale(0, 366, 500)).toBe(1);
  expect(outputScale(3, 366, 500)).toBe(3);
  const k = outputScale(3, 1464, 2000);
  expect(k).toBeGreaterThanOrEqual(1);
  expect(1464 * k * 2000 * k).toBeLessThanOrEqual(MAX_CANVAS_PIXELS + 1);
});
