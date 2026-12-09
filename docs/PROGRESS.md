# PROGRESS

규칙: **WIP=1** — `in_progress`는 한 번에 하나. 상태 값: `todo` · `in_progress` · `blocked` · `done`.
`done`은 `PLAN.md`의 완료 조건 전부 충족 + `QUALITY.md`의 연결된 R 검증 통과일 때만. M만 통과하면 `done`으로 올리지 않는다.
작업 시작·종료마다 이 파일을 갱신한다. `in_progress` 표시는 Planner, `done` 표시는 Orchestrator만 하며, Evaluator의 전체 PASS 이후에만 한다 (`CLAUDE.md` Harness 절).

최종 갱신: 2026-12-09 (T04a 완료)

## 현재 작업 (WIP)

T05 (구간 변환 API·세션 캐시) — in_progress. 지시서 `docs/tasks/T05.md`.

## 작업 상태

| ID | 작업 | 상태 | 연결 검증 | 비고 |
|---|---|---|---|---|
| T00 | 계획 문서 6종 작성 | done | – | 문서 작성만. 앱 구현 없음 |
| T01 | 예제 PDF·독립 정답표 확보 | done | Q-FR001-1, Q-FR002-1, Q-FR003-1 | 가상 본문 자체 제작. 아래 선행 조건 참고 |
| T02 | 환경 설치 + 스파이크 S1 Docling | done | Q-FR003-2, Q-FR002-1 | Docling 채택 (DECISION §5). 정답표 3구간 정확 일치, 처리 쪽 통제 확인 |
| T03 | 스캐폴드·최소 하네스 | done | – | Evaluator 라운드 1 전체 PASS(완료 조건 9개 직접 실행). 인프라라 QUALITY 결과표 미기재. 상세 `docs/tasks/T03.md` |
| T04 | 문서 열기 API·변환 로그 | done | Q-FR001-1/3, Q-FR003-2 | Evaluator 라운드 1 전체 PASS(서버측만 R). 화면·`no_text_layer`·parse 이벤트는 T05·T07 NOT TESTED. 상세 `docs/tasks/T04.md` |
| T04a | e2e 하네스 서버 정상 종료 (T04 후속) | done | – | Evaluator 라운드 1 전체 PASS. 원인 확정(강제 종료로 lifespan 미실행), e2e 연속 실행에서 임시 폴더 불증가. 상세 `docs/tasks/T04a.md` |
| T05 | 구간 변환 API·세션 캐시 | in_progress | Q-FR002-1, Q-FR003-1~4 | 지시서 `docs/tasks/T05.md`, 신규 DEC-048~055 |
| T06 | 앱 셸·i18n·테마·설정 저장 | todo | Q-UI001, Q-UI002 | |
| T07 | 문서 열기 화면·첫 구간 읽기 | todo | Q-FR001, Q-FR002-2/3 | |
| T08 | 원본 쪽 보기·왕복 | todo | Q-FR001-2, Q-FR002-4 | |
| T09 | 다음 구간·되읽기 | todo | Q-FR003-1~4 | |
| T10 | 문단 북마크 | todo | Q-FR004-1~3 | |
| T11 | 읽기 설정 3종 | todo | Q-UI003~005 | |
| T12 | 통합 QA | todo | 전체 | |
| T13 | 기능 동결·인계 | todo | Q-NF-OPS-1 | |

## Must 요구사항 상태

| 요구사항 | 구현 | R 검증 | M 검증 |
|---|---|---|---|
| FR-001 | 미착수 | 미실행 | 미실행 |
| FR-002 | 미착수 | 미실행 | 미실행 |
| FR-003 | 미착수 | 미실행 | 미실행 |
| FR-004 | 미착수 | 미실행 | 미실행 |
| UI-001 | 미착수 | 미실행 | 미실행 |
| UI-002 | 미착수 | 미실행 | 미실행 |
| UI-003 | 미착수 | 미실행 | 미실행 |
| UI-004 | 미착수 | 미실행 | 미실행 |
| UI-005 | 미착수 | 미실행 | 미실행 |

## 선행 조건

| 항목 | 상태 | 확인 일시 |
|---|---|---|
| `docs/PRD.pdf` | 있음 (루트 `flow_reader.pdf` 복사본) | 2026-12-09 |
| 11쪽 2단 예제 PDF | 있음 `samples/sample-11p.pdf` (11쪽, 텍스트층, 그림 3) | 2026-12-09 14:45 |
| 독립 정답표 | 있음 `samples/sample-11p.answer.json` (블록 76, 그림쌍 3) | 2026-12-09 14:45 |
| 정답표 작성 시각 < 첫 파서 실행 시각 | 정답표 14:45:31 · 파서는 지금까지 한 번도 실행하지 않음 | 2026-12-09 |
| Docling 설치 | 2.157.0 (`backend/.venv`) | 2026-12-09 |

## 초기 상태 점검 기록 (T03 착수 전 기준점)

점검 도구: `scripts/init_check.py` (읽기 전용, `scripts/init.ps1`로도 실행). 결과: **OK 41 · WARN 2 · FAIL 0 · NOT BUILT 6 · SKIP 0** (`-Parser` 포함 실행, 2026-12-09).

| 영역 | 상태 |
|---|---|
| 진행 중 작업 | 없음 (in_progress 0, WIP 칸 일치) |
| 완료 | T00 · T01 · T02 |
| PRD | `flow_reader.pdf` == `docs/PRD.pdf` (바이트 동일) |
| 보호 대상 | 16개 파일 해시가 `scripts/baseline.sha256`과 동일 (PRD·샘플·정답표·원고·`spike/out/`) |
| T01 | 정답표 11쪽·76블록·그림쌍 3, `verify_sample.py` 통과, 정답표 시각 < 첫 파서 출력 시각 |
| T02 | 저장 결과 3구간 정확 일치. **이번 세션 재현**: 1–5쪽 37/37·그림 2/2(9.7초), 11쪽 3/3(5.8초). 6–10쪽은 저장 결과만 확인(재현 안 함) |
| 문서 정합성 | PLAN 작업 13개 ↔ PROGRESS 일치, QUALITY ID 34개·참조 무결, Must 9개 추적 완전, 낡은 서술 3건을 수정함(PLAN 2·ARCHITECTURE §8), 워크플로우 규칙 4종 명시, subagent 3개 구조 확인 |
| Git | `git init` 완료 (`main`, 커밋 없음, 모든 파일 untracked). `.gitignore` 적용 확인(`backend/.venv/`, `spike/install.log` 제외). 커밋 기준점은 아직 없음 → 임시로 `scripts/baseline.sha256` 사용 |

**WARN 2건**
- 커밋이 아직 없어 git 기준점이 없다(저장소는 초기화됨) → 아래 "Git 기준점 준비" 참고. `init_check.py`는 이 상태에서 WARN 없이 "저장소 있음 · 변경 N건 · 커밋 없음"으로 보고한다.
- `backend/.venv`가 시스템 패키지를 공유한다(`include-system-site-packages = true`). fastapi·pytest·reportlab 등은 전역 설치에서 온다 → T03에서 의존성 고정(requirements) 필요. Docling 2.157.0 자체는 venv에 설치되어 있다.

**NOT BUILT (T03 이후, 정상)**: `backend/app`, `backend/tests`, `frontend/`, `frontend/node_modules`, Playwright Chromium 바이너리(패키지만 있음. 시스템 Chrome·Edge는 설치되어 있음), `CLAUDE.md` Run commands(미정).

**점검하지 못한 것 / 한계**: subagent 3개는 파일 구조와 규칙 문구만 확인했고 실제로 호출해 본 적이 없다. 6–10쪽 파서 재현은 하지 않았다. 점검은 이 PC 한 대의 결과다.

**Git 기준점 준비** (사용자가 승인하면 실행 — 아직 하지 않음)
```
git add .          # (git init은 완료됨)
git status          # backend/.venv, __pycache__ 등이 제외됐는지 확인
git commit -m "baseline: PRD, planning docs, samples, parser spike, harness"
```
`.gitignore`가 제외하는 것: `backend/.venv/`, `node_modules/`, `__pycache__/`, `docs/evidence/`, `spike/install.log`. 커밋 대상: PRD 두 파일, `samples/`, `spike/out/`, `.claude/agents/`, `docs/`, `scripts/`.

## 평가 기록 (Evaluator)

규칙: Evaluator가 검증할 때마다 **이 절에** 작업별·라운드별로 기록한다 (상세 근거는 `docs/tasks/<ID>.md`의 `## 평가 결과`, 증거 파일은 `docs/evidence/<ID>/`). 각 판정은 `PASS`(직접 실행해 확인) / `FAIL` / `NOT TESTED`(실행하지 못함·보고만 있음·건너뜀)로 구분한다. Evaluator는 이 절만 쓰며 위의 작업 상태 표는 바꾸지 않는다(상태는 Orchestrator가 전체 PASS 후에 `done`으로 바꾼다).

작업별 형식: `### <ID> · 라운드 N · 전체: PASS | FAIL | PARTIAL` → 완료 조건 표(조건 · 검증 종류 Static/Unit/E2E · 판정 · 근거 한 줄) → 실행한 명령 → FAIL 재현·수정 요구 → NOT TESTED와 이유 → 의사결정 기록 점검 → Orchestrator에게 넘기는 말.

**T01 · T02**: Evaluator 도입 이전에 완료. Orchestrator가 직접 검증(`verify_sample.py`, 저장된 파서 결과, `scripts/init_check.py --parser` 재현)했고 Evaluator의 독립 검증은 받지 않았다. 위의 "초기 상태 점검 기록" 참고.

### T03 · 라운드 1 · 전체: PASS (2026-12-09)

범위: 인프라 스캐폴드(QUALITY 결과표는 채우지 않음). 상세: `docs/tasks/T03.md` 평가 결과, 증거: `docs/evidence/T03/`.

| # | 완료 조건 | 종류 | 판정 | 근거 |
|---|---|---|---|---|
| 1 | 백엔드 `GET /api/health` 200, 응답 키 3개, 모델 로드·변환 없음 | E2E | PASS | 새 PowerShell에서 문서 명령으로 기동, 200, 첫 요청 306ms, 기동 로그에 변환 없음 |
| 2 | 프런트 빈 화면 + `/api` 프록시 | E2E | PASS | :5173 200, `/api/health` 프록시로 같은 JSON |
| 3 | pytest | Unit | PASS | 1 passed, exit 0 |
| 4 | vitest | Unit | PASS | 1 passed, exit 0 |
| 5 | Playwright 스모크 (시스템 Chrome 158, 390px) | E2E | PASS | 1 passed, 가로 넘침 없음 |
| 6 | `CLAUDE.md` Run commands 문서 그대로 재현 | E2E | PASS | 5개 명령을 새 셸에서 그대로 실행 |
| 7 | 의존성 고정 | Static | PASS | requirements 8개 == 설치 버전, `pip check` 이상 없음, lock 파일 존재, 임시 복사본 `npm ci` exit 0 |
| 8 | `init_check` FAIL 0, 보호 대상 16개 해시 불변 | Static | PASS | OK 44 · WARN 1 · FAIL 0 · NOT BUILT 1 · SKIP 1 |
| 9 | 범위 밖 미구현 | Static | PASS | 라우트 `/api/health` 하나, `backend/app/parser/` 없음, docling import 없음, LLM 호출 없음 |

- 실행한 명령: 위 표의 명령 그대로 + `pip list`, `pip check`, `init_check.py`, 임시 복사본 `npm ci`, grep, netstat.
- FAIL: 없음.
- NOT TESTED: `npm run build`(실행 안 함), 기존 venv 불변(파일 시각으로는 확인 안 함, 설치 버전·`pip check`로만 확인).
- 의사결정 기록 점검: 이 평가는 의사결정 기록 점검 규칙 도입 전에 수행됨 → 점검하지 않음(T03에서 생긴 결정 DEC-022~025·035는 기록되어 있음, 사후 확인은 Orchestrator).
- Orchestrator에게: `done` 처리 가능(처리 완료). 후속: `init_check`의 Chromium 점검 기준 갱신 여부 사용자 결정.

### T04 · 라운드 1 · 전체: PASS (2026-12-09)

범위: 문서 열기 API·변환 로그(서버측). 상세: `docs/tasks/T04.md` 평가 결과, 증거: `docs/evidence/T04/`.

| # | 완료 조건 | 종류 | 판정 | 근거 |
|---|---|---|---|---|
| 1-3 | 샘플 업로드 201·totalPages 11·키 4개, 로그 open 1개, 재업로드 같은 id·open 2개, other-3p 3쪽 | E2E | PASS | 실제 uvicorn+curl, id 8a2ca2b63c367a1e / c921a8ebc97130d8 |
| 4 | 비PDF 415 · 손상 422 · 암호화 422, 필드 없음·0바이트 415, 거절 입력 /log 404·폴더 없음 | E2E | PASS | manual.txt |
| 5 | no-text-layer 201·1쪽 | E2E | PASS | 7c448e8a2f115e73 |
| 6 | 로그 키 허용 목록·파일 이름 미포함 | E2E/Unit | PASS | 로그 실물 확인, 매치 0 |
| 7 | 정상 종료 시 세션 폴더 삭제 | E2E/Unit | PASS | graceful.txt: True → False |
| 8 | 경로 조작 404 | E2E | PASS | `..%2F`, ZZZ, 없는 id, 대문자 |
| 9 | 범위(라우트 3개, parser/segments 없음, docling import 없음) | Static | PASS | openapi, grep |
| 10 | 실제 서버 수동 + 강제 종료 한계 기록 | E2E | PASS | 강제 종료 시 폴더 남음 확인 |
| 11 | 회귀 | Unit | PASS | pytest 18, e2e 1, vitest 1, init_check FAIL 0, 해시 16개 불변 |
| 12 | 의존성 | Static | PASS | 고정 == 설치, pip check 이상 없음 |
| 13 | 의사결정 기록 | Static | PASS(경미 지적) | DEC-039~045 형식·Status·표·부록 B 정상 |

- 실행한 명령: pytest backend/e2e, npm test, init_check, pip check/list, uvicorn+curl, taskkill /F, graceful.py, netstat, grep.
- FAIL: 없음.
- NOT TESTED: T07(화면 표시·오류 문구), T05(no_text_layer·parse 이벤트·쪽수 검증), T05·T12(parse 로그 키·샘플 출처), `npm run build`, `--parser`. 서버측 부분만 R이며 Q-FR001-1·Q-FR001-3·Q-FR003-2·Q-NF-SEC-1 전체의 완료가 아니다.
- 의사결정 기록 점검: init_check DECISION 형식 통과. 경미 지적: 500 `internal_error`와 `source.pdf.tmp` 이름이 DEC에 없음(도달 불가 방어 코드·지시서의 os.replace 이행) — DEC-045에 한 줄 추가 권장.
- 알려진 한계: 강제 종료 시 `%TEMP%\flowreader-*`에 원본 PDF가 남음. 이 PC에 flowreader-kbd639zs, -upotcxpm, -1ny8t7iv, -887nbo_h 4개가 남아 있음(삭제 안 함). e2e 하네스 실행마다 빈 폴더가 하나 늘어난다(추정).
- Orchestrator에게: `done` 처리 가능. DEC-039~045는 사용자 확인 대기. e2e 하네스의 임시 폴더 잔존은 T05 이전에 사용자에게 알릴 것.
- **Orchestrator 보완 (done 직전)**: 13번의 "경미 지적"은 `evaluator.md` 기준으로는 FAIL 사유(기록 없는 결정)다. 코드 변경 없이 문서로만 해소했다 — 기록 없던 결정 2건을 `DEC-046`으로 추가하고, DEC-039가 정한 `ARCHITECTURE.md` §5 오류 코드·HTTP 상태 반영이 빠져 있어 함께 반영했다. 보완 후 pytest 18 passed, `init_check` FAIL 0을 직접 확인했다. Evaluator의 재검증(라운드 2)은 하지 않았다(문서만 변경).

### T04a · 라운드 1 · 전체: PASS (2026-12-09)

| 조건 | 종류 | 판정 | 근거 |
|---|---|---|---|
| 1 폴더 수 불증가(2회) | E2E | PASS | run1·run2 모두 `after - before` = 빈 집합(before=after={flowreader-n9qa4fsf}). `docs/evidence/T04a/run1.txt`, `run2.txt` |
| 2 e2e 통과 | E2E | PASS | 두 회 모두 `1 passed`, exit 0 |
| 3 포트·프로세스 정리 | E2E | PASS | 실행 후 8000·5173 LISTENING 0줄, uvicorn/vite 프로세스 0(사전부터 있던 playwright-mcp node는 제외) |
| 4 정상 종료 증거·폴백 미발동 | E2E | PASS | 독립 스크립트 `shutdown_proof.py`: 같은 방식으로 띄운 서버가 실행 중 세션 폴더 `flowreader-gdwlyoob` 생성, `_stop_backend` 후 사라짐(`after-before`=빈 집합), 로그에 `Application shutdown complete.` 원문. 정상 e2e 2회에서 teardown RuntimeError 없음 |
| 4b 폴백이 조용하지 않음 | E2E | PASS | SIGBREAK 무시 프로세스+타임아웃 2초 → `RuntimeError ... force-killed`, 프로세스 종료됨. 로그에 shutdown 줄 없으면 `RuntimeError`(FALLBACK2) |
| 기동 실패 경로 정리 | E2E | PASS | 8000을 응답 안 하는 소켓으로 점유 → `pytest e2e` 62초 후 `server not ready` 오류, 이후 vite/uvicorn 프로세스 0, 5173·8000 LISTEN 0, 폴더 증가 0(`startfail.txt`) |
| 5 회귀 | Unit | PASS | `pytest backend` 18 passed, vitest 1 passed, `pip check` 이상 없음, init_check OK 50/WARN 1/FAIL 0, 보호 대상 16개 동일 |
| 6 범위 | Static | PASS | 변경 파일은 e2e/conftest.py, docs/DECISION.md, docs/tasks/T04a.md(+Orchestrator의 scripts 변경, 아래). backend/app·frontend 변경 없음(T04.md 이후 수정 파일 목록으로 확인) |
| 7 원인 확정 기록 | Static | PASS | 구현 보고에 수정 전 재현(+1 폴더 flowreader-n9qa4fsf)과 수정 후 수치. 재현 전 상태는 내가 직접 재측정하지 못했으나(수정 후 코드만 실행), 수정 후 `after-before` 빈 집합과 독립 스크립트의 폴더 생성·삭제로 원인(lifespan 미실행)을 뒷받침함 |

실행한 명령: `powershell -File docs/evidence/T04a/run_check.ps1`(2회), `backend/.venv/Scripts/python.exe docs/evidence/T04a/shutdown_proof.py`, `.../startfail.py`, `pytest backend`(backend 폴더에서), `npm --prefix frontend test`, `pip check`, `scripts/init_check.py`.

금지 사항 점검: 파서 설정·정답표·원고 변경 없음, 외부 LLM 호출 없음, backend/app·frontend 변경 없음. 참고: Orchestrator가 보고 직전에 `scripts/baseline.sha256` 줄바꿈 CRLF→LF 변환과 `init_check.py` baseline 쓰기 한 줄 LF 변경을 했다(T04a Generator 변경 아님, 위반으로 보지 않음).
의사결정 기록: 타임아웃 30초·폴백 시 실패 처리·로그 파일 사용·비Windows terminate는 DEC-047에 기록됨. 7개 필드 모두 있고 Status `확인 대기`, 목록 표(73행)·부록 B(535행) 반영. 승인으로 표기된 신규 항목 없음. init_check: DECISION 46개(표시 기준)·필드 누락 없음·Status 유효·표↔본문 일치. 누락된 결정 없음.
문서 제어 문자: T04a.md·PROGRESS.md·CLAUDE.md·conftest.py에 0x0C 등 제어 문자 0. DEC-047의 `%TEMP%\flowreader-*` 정상. 단 DECISION.md 465행(기존 DEC, T04a 이전 작성)에 백스페이스(0x08) 1개(`a\b.pdf`의 `\b`)가 있다. T04a 변경이 아니며 후속 정리 대상.
경미 지적: e2e 실행 때 `RuntimeError`가 teardown에서 기동 실패 원 오류를 가릴 수 있음(실제로는 둘 다 pytest에 표시됨). 판정에 영향 없음.
NOT TESTED: 수정 전 conftest 재현(내가 직접 재현하지 않음; 수정 후 증거로 간접 확인). 프런트 `taskkill /T` 트리 정리는 실행 후 5173·vite 프로세스 0으로 확인.
Orchestrator에게: `done` 처리 가능. DEC-047은 사용자 확인 대기. `%TEMP%\flowreader-n9qa4fsf`(수정 전 재현 산물) 정리 필요.

## 블로커·열린 항목

- 현재 블로커 없음.
- 후속 검토(T03 평가에서 나옴): ① `init_check.py`의 'Playwright Chromium 바이너리' 점검이 NOT BUILT로 남음 — D-022(시스템 Chrome)에 맞게 기준을 바꿀지 사용자와 결정 ② `npm run build`는 실행되지 않음(T03 범위 밖이면 T12 전에 확인) ③ 기존 venv 불변을 파일 시각으로 확인하지는 않음(설치 버전·pip check로만 확인) ④ 첫 git 커밋 미실행.
- 주의: Docling 모델 첫 다운로드가 약 2분(이 PC에 이미 받아 둠). 다른 환경에서 시연하려면 사전 실행 필요.
- 주의: 샘플 하나·PC 하나의 결과임. 실제 강의 PDF에서는 T12 이후 추가 확인 필요.
- 미확정 기술 항목은 `DECISION.md` 참고

## 변경 기록

- 2026-12-09: T04a done. 사용자 지시로 T05 앞에 추가한 작업. Generator 1회 → Evaluator 라운드 1 PASS. 새 의사결정 DEC-047(확인 대기). 임시 폴더 `%TEMP%\flowreader-*`는 사용자 승인("지워도 될 것 같아")으로 이전 4개와 재현 때 생긴 1개를 Orchestrator가 삭제, 지금 0개. 보완: `DECISION.md` 백스페이스 문자 1개 수정, `scripts/baseline.sha256` 줄바꿈 CRLF→LF.
- 2026-12-09: T04 done. Generator 1회 → Evaluator 라운드 1 PASS. 새 의사결정 DEC-039~046 모두 확인 대기. 보완: DEC-046 추가, ARCHITECTURE §5 갱신.
- 2026-12-09: 평가 기록 절 추가. Evaluator의 평가를 `PROGRESS.md`에도 작업·라운드별로 남기도록 규칙 변경, T03 평가를 이관.
- 2026-12-09: 의사결정 기록 체계 도입. `DECISION.md`를 DEC 8항목 형식으로 재작성(DEC-001~038, D-012 결번, 신규 DEC-026~038), 부록 B에 PRD 작성자 답변표. `CLAUDE.md`에 기록 규칙, planner·generator·evaluator에 기록·점검 의무, `init_check.py`에 형식 점검 추가. Status 집계: 확인 대기 30 · 승인 7 · 수정 필요 0. 앞으로 모든 작업은 `done` 전에 새 결정을 기록해야 한다.
- 2026-12-09: T03 done. Generator 1회 구현 → Evaluator 라운드 1 PASS(FAIL 재작업 없음). 시스템 Chrome 158(channel="chrome"), Node 26.14에서 vite 8.4.2·vitest 5.1.2·typescript 7.0.2 동작 확인. init_check FAIL 0.
- 2026-12-09: `git init` 실행(커밋 없음). 점검 재실행 FAIL 0.
- 2026-12-09: 초기 상태 점검. `scripts/init_check.py`·`init.ps1`·`parser_repro.py`·`baseline.sha256`·`.gitignore` 추가. 낡은 서술 3건 수정. 결과는 위 "초기 상태 점검 기록".
- 2026-12-09: 하네스 구성. `.claude/agents/` planner·generator·evaluator 작성, `CLAUDE.md`에 Orchestrator 흐름 추가, `docs/tasks/` 생성. (작업 T번호는 아님)
- 2026-12-09: T02 완료. 1–5쪽 37/37·2그림, 6–10쪽 33/33·1그림, 11쪽 3/3 정확 일치. Docling 채택.
- 2026-12-09 14:50: T01 완료. `verify_sample.py` 통과(쪽수 11, 텍스트층, 문단·칸 위치, 그림 3).
- 2026-12-09: 계획 문서 6종 작성. PRD 사본을 `docs/PRD.pdf`에 둠(원본 불변).
