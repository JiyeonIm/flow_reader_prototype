import type { DocumentInfo, Segment } from "../api/types";

/** 문서 열기 세션(메모리만 보관. 영속 저장 없음). File은 T08 원본 보기용으로 들고 있는다. */
export type Phase = "idle" | "uploading" | "preparing" | "ready" | "failed";

export interface Session {
  phase: Phase;
  file: File | null;
  document: DocumentInfo | null;
  segment: Segment | null;
  errorCode: string | null;
}

export const INITIAL: Session = { phase: "idle", file: null, document: null, segment: null, errorCode: null };

export type Action =
  | { type: "pick"; file: File }
  | { type: "uploaded"; document: DocumentInfo }
  | { type: "segment"; segment: Segment }
  | { type: "failed"; code: string };

export function reduce(s: Session, a: Action): Session {
  switch (a.type) {
    case "pick":
      return { phase: "uploading", file: a.file, document: null, segment: null, errorCode: null };
    case "uploaded":
      return s.phase === "uploading" ? { ...s, phase: "preparing", document: a.document } : s;
    case "segment":
      return s.phase === "preparing" ? { ...s, phase: "ready", segment: a.segment } : s;
    case "failed":
      return s.phase === "uploading" || s.phase === "preparing" ? { ...s, phase: "failed", errorCode: a.code } : s;
  }
}

/** 첫 구간: 1–5쪽(구간 크기 5). 총 쪽수가 5보다 작으면 표시는 총 쪽수까지(서버도 잘라 처리한다). */
export const FIRST_START = 1;
export const FIRST_END = 5;
