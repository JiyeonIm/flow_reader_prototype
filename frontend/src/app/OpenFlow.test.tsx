// M: 가짜 api로 열기 흐름·상태 문구·오류 표시를 확인한다(인수 증거 아님, 인수는 e2e R).
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test } from "vitest";
import { ApiError, type Api } from "../api/client";
import type { DocumentInfo, Segment } from "../api/types";
import { DOC, segmentFixture } from "../fixtures";
import { SettingsProvider } from "../settings/SettingsContext";
import { AppShell } from "./AppShell";

beforeEach(() => {
  localStorage.clear();
  window.matchMedia = (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((a, b) => ((resolve = a), (reject = b)));
  return { promise, resolve, reject };
}

function setup() {
  const up = deferred<DocumentInfo>();
  const seg = deferred<Segment>();
  const calls: string[] = [];
  const api: Api = {
    uploadDocument: () => (calls.push("upload"), up.promise),
    requestSegment: (_id, s, e) => (calls.push(`segment ${s}-${e}`), seg.promise),
  };
  render(
    <SettingsProvider>
      <AppShell api={api} />
    </SettingsProvider>,
  );
  const pick = () => fireEvent.change(screen.getByTestId("file-input"), { target: { files: [new File(["%PDF"], "sample.pdf", { type: "application/pdf" })] } });
  return { up, seg, calls, pick };
}
const live = () => screen.getByTestId("live-region").textContent;

test("q_fr001_1 mock: upload -> total pages and preparing text -> segment 1-5 -> reader screen with done text", async () => {
  const { up, seg, calls, pick } = setup();
  pick();
  expect(screen.getByTestId("open-status").textContent).toBe("파일을 여는 중");
  expect((screen.getByTestId("choose-file") as HTMLButtonElement).disabled).toBe(true); // 중복 선택 방지
  await act(async () => up.resolve(DOC));
  expect(screen.getByTestId("total-pages").textContent).toBe("총 11쪽");
  expect(screen.getByTestId("open-status").textContent).toBe("1–5쪽 준비 중"); // 색이 아닌 글자
  expect(live()).toBe("1–5쪽 준비 중");
  expect(calls).toEqual(["upload", "segment 1-5"]);
  expect(screen.queryByTestId("screen-reader")).toBeNull();
  await act(async () => seg.resolve(segmentFixture()));
  expect(screen.getByTestId("screen-reader")).toBeTruthy();
  expect(screen.getByTestId("segment-status").textContent).toBe("1–5쪽 준비 완료");
  expect(screen.getByTestId("total-pages").textContent).toBe("총 11쪽");
  expect(live()).toBe("1–5쪽 준비 완료");
  expect(screen.getAllByTestId("page-mark").map((e) => e.textContent)).toEqual(["1쪽", "2쪽", "3쪽", "4쪽"]);
  expect(screen.getByTestId("no-text-notice").textContent).toContain("텍스트층이 없어");
});

test("q_nf_a11y_1 mock: switching language re-translates the status text and the live region", async () => {
  const { up, seg, pick } = setup();
  pick();
  await act(async () => up.resolve(DOC));
  fireEvent.click(screen.getByRole("button", { name: "English" }));
  expect(screen.getByTestId("open-status").textContent).toBe("Pages 1–5 preparing");
  expect(live()).toBe("Pages 1–5 preparing");
  await act(async () => seg.resolve(segmentFixture()));
  expect(live()).toBe("Pages 1–5 ready");
  expect(screen.getByTestId("total-pages").textContent).toBe("11 pages total");
});

const ERRORS: [string, string, string][] = [
  ["unsupported_file", "PDF 파일이 아닙니다", "This is not a PDF file"],
  ["corrupt_pdf", "손상된 PDF", "damaged"],
  ["encrypted_pdf", "암호로 보호된 PDF", "password-protected"],
  ["no_text_layer", "텍스트층이 없는 PDF", "no text layer"],
  ["parse_failed", "변환하지 못했습니다", "Could not convert"],
  ["network", "서버에 연결하지 못했습니다", "Could not reach the server"],
];
for (const [code, ko, en] of ERRORS) {
  test(`q_fr001_3 mock: ${code} shows the ko text (then en), no reading screen, and a way to choose another file`, async () => {
    const { up, seg, pick } = setup();
    pick();
    if (code === "no_text_layer" || code === "parse_failed") {
      await act(async () => up.resolve(DOC));
      await act(async () => seg.reject(new ApiError(code)));
    } else {
      await act(async () => up.reject(new ApiError(code)));
    }
    expect(screen.getByTestId("open-error").textContent).toContain(ko);
    expect(screen.queryByTestId("screen-reader")).toBeNull();
    expect(screen.queryByTestId("segment-status")).toBeNull();
    const choose = screen.getByTestId("choose-file") as HTMLButtonElement;
    expect(choose.textContent).toBe("다른 파일 선택");
    expect(choose.disabled).toBe(false);
    expect(live()).toContain("준비 실패");
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByTestId("open-error").textContent).toContain(en);
    expect(screen.getByTestId("choose-file").textContent).toBe("Choose another file");
    expect(live()).toContain("failed");
  });
}

test("q_fr001_3 mock: error text comes from the code, not from the server message", async () => {
  const { up, pick } = setup();
  pick();
  const e = new ApiError("corrupt_pdf");
  e.message = "SERVER ENGLISH MESSAGE";
  await act(async () => up.reject(e));
  expect(screen.getByTestId("open-error").textContent).not.toContain("SERVER");
});

test("q_fr002_3 mock: reader renders figure with the caption directly below it and the original page on every block", async () => {
  const { up, seg, pick } = setup();
  pick();
  await act(async () => up.resolve(DOC));
  await act(async () => seg.resolve(segmentFixture()));
  const fig = document.querySelector('figure[data-kind="figure"]')!;
  expect(fig.querySelector("img")!.getAttribute("src")).toBe(`/api/documents/${DOC.documentId}/assets/p2f0`);
  expect(fig.lastElementChild!.tagName).toBe("FIGCAPTION");
  expect(fig.lastElementChild!.textContent).toBe("그림 1. 설명");
  for (const el of document.querySelectorAll("[data-block-id]")) expect(el.getAttribute("data-page")).toMatch(/^[1-4]$/);
  fireEvent.error(fig.querySelector("img")!);
  expect(screen.getByTestId("figure-error").textContent).toBe("그림을 불러오지 못했습니다.");
  expect(fig.querySelector("figcaption")).toBeTruthy();
});

test("q_fr001_1 mock: reader screen without a document tells the user to open one", () => {
  setup();
  fireEvent.click(screen.getByRole("button", { name: "한 열 읽기" }));
  expect(screen.getByTestId("reader-empty")).toBeTruthy();
});
