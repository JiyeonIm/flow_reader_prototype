import { useCallback, useReducer, useRef } from "react";
import { ApiError, createApi, type Api } from "../api/client";
import { FIRST_END, FIRST_START, INITIAL, reduce } from "./session";

const defaultApi = createApi();

/** 파일 선택 → 업로드(변환 아님) → 첫 구간 [1–5] 요청. 이후 구간 요청은 `requestMore`(한 번에 하나). 상태는 메모리에만 둔다. */
export function useOpenDocument(api: Api = defaultApi) {
  const [session, dispatch] = useReducer(reduce, INITIAL);
  const run = useRef(0);
  const busy = useRef(false); // 구간 요청 진행 중(같은 요청을 두 번 보내지 않는다, DEC-071)

  const open = useCallback(
    async (file: File) => {
      const id = ++run.current;
      busy.current = false;
      dispatch({ type: "pick", file });
      try {
        const document = await api.uploadDocument(file);
        if (id !== run.current) return;
        dispatch({ type: "uploaded", document });
        const segment = await api.requestSegment(document.documentId, FIRST_START, FIRST_END);
        if (id !== run.current) return;
        dispatch({ type: "segment", segment });
      } catch (e) {
        if (id !== run.current) return;
        dispatch({ type: "failed", code: e instanceof ApiError ? e.code : "network" });
      }
    },
    [api],
  );

  /** 구간 [start–end] 요청(다음 구간·구간 이동·재시도). 성공하면 true. 이미 요청 중이면 아무것도 보내지 않고 false. */
  const requestMore = useCallback(
    async (documentId: string, start: number, end: number): Promise<boolean> => {
      if (busy.current) return false;
      busy.current = true;
      const id = run.current;
      dispatch({ type: "more-start", start, end });
      try {
        const segment = await api.requestSegment(documentId, start, end);
        if (id !== run.current) return false;
        dispatch({ type: "more-done", segment });
        return true;
      } catch (e) {
        if (id === run.current) dispatch({ type: "more-failed", code: e instanceof ApiError ? e.code : "network" });
        return false;
      } finally {
        if (id === run.current) busy.current = false;
      }
    },
    [api],
  );

  return { session, open, requestMore };
}
