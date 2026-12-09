import { useCallback, useReducer, useRef } from "react";
import { ApiError, createApi, type Api } from "../api/client";
import { FIRST_END, FIRST_START, INITIAL, reduce } from "./session";

const defaultApi = createApi();

/** 파일 선택 → 업로드(변환 아님) → 첫 구간 [1–5] 요청. 상태는 메모리에만 둔다. */
export function useOpenDocument(api: Api = defaultApi) {
  const [session, dispatch] = useReducer(reduce, INITIAL);
  const run = useRef(0);

  const open = useCallback(
    async (file: File) => {
      const id = ++run.current;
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

  return { session, open };
}
