# 프로토타입 보조 인터랙션 라이브화 — 설계

- 날짜: 2026-06-04
- 상태: 확정 (brainstorming 승인 — Approach A)
- 배경: 2026-06-03 실행흐름 트랙 마감 후 "프로토타입 완성도 끌어올리기" 트랙. 탐색 결과 핵심 R0 화면(Flow·Task 작업공간·Detail 흐름 편집·Agents·Result S18·Run S07·Knowledge S08·제안 콘솔 S16·실행 콘솔 S20)은 이미 `live`로 구현됨이 확인됐다. 남은 미완성은 **인터랙션처럼 보이나 동작이 연결되지 않은(`static`) 보조 요소**들이다.
- 관련 파일: `docs/design/project-view.jsx`, `docs/design/screens.jsx`(ApprovalDrawer), `docs/design/app.jsx`(상태·핸들러), `docs/design/screen-catalog.js`(상태 배지)
- 정합 기준: `docs/planning/02-product-definition/06-information-architecture.md` § 프로젝트 내비게이션(Home/Flow/Knowledge + Task 하위 탭) — 본 작업은 이 R0 IA 범위 안에 머문다.

## 1. 목적과 범위

`screen-catalog.js`가 `status: 'static'`으로 표기한 보조 요소 중 **인터랙션 의도가 있으나 미연결**인 것들을, 프로토타입에 이미 존재하는 라이브 메커니즘에 배선해 `live`로 만든다. 데이터 모델·정보구조는 바꾸지 않는다.

**이 문서가 정하는 것**
- 라이브화 대상 인터랙션 인벤토리(7항목)와 각각의 **라이브 동작**·**재사용 지점**·**대상 파일**
- `screen-catalog.js` 상태 배지 동기화
- 검증 방법

**이 문서가 정하지 않는 것 (비범위)**
- **순수 표시(static-display)** 요소 — 집계 수치(S01), `catalogId@version` 배지(S06/S17), Run의 하드코딩 표시 목록(S07 "사용 중 자료" 등). 인터랙션이 아니라 정보 표기이므로 그대로 둔다(§5).
- **Artifacts/Memory 프로젝트 탭** — R0 IA에 없는 추가 탭(코드 주석 "not in scope"). 범위 확장이라 제외.
- 실제 **자료 편집기**(S08 "편집"의 본격 에디터), 외부 파일시스템 picker(S02 폴더 "변경") — R0 외.
- 데이터 모델 변경, 새 화면, 새 컴포넌트 신설.

## 2. 설계 원칙 — 기존 라이브 메커니즘 재사용 (Approach A)

각 정적 인터랙션을 **이미 존재하는 라이브 동작**에 연결한다. 새 데이터 모델·새 패턴을 만들지 않아 회귀 위험이 없고 프로토타입의 기존 인터랙션 어휘와 일관된다.

재사용 가능한 메커니즘:

| 메커니즘 | 출처 | 용도 |
|---|---|---|
| `setApprovalOpen(true)` | `app.jsx:268,518` | S09 승인 드로어 열기 |
| `onResolve(projId, apprId)` | `app.jsx:572`(ApprovalDrawer prop) | 승인 항목 처리(목록에서 제거) |
| `onTab(tabId)` / `handleTabChange` | `app.jsx:380` | 프로젝트 탭 전환 |
| `onDrillTask(taskId)` | `app.jsx:398` | Task 작업공간 드릴인 |
| `knowledge.selected` | `project-view.jsx` KnowledgeView | 자료 선택 표시 |
| `updateProject(fn)` | `app.jsx` | 프로젝트 상태 갱신(충돌 해제 등) |
| 로컬 `useState` | — | 화면 한정 상태(질문 선택·미리보기 토글) |

## 3. 항목별 명세

### 3.1 S03 ProjectHome 승인 대기 카드 버튼
- 위치: `project-view.jsx:254–257` (`a.actions` 버튼, onClick 없음)
- 라이브 동작: 1차(primary) 버튼 = 해당 승인 **즉시 처리** → 목록에서 제거. 카드 본문(또는 2차 버튼) 클릭 = **S09 드로어 열기**.
- 재사용: `ProjectHome`에 `onOpenApprovals`(= `setApprovalOpen(true)`)와 `onResolveApproval`(= 기존 `onResolve` 래핑) prop 주입. `app.jsx`의 `ProjectView`/`ProjectHome` 렌더 지점에서 전달.

### 3.2 S03 ProjectHome 최근 업데이트된 자료 행
- 위치: `project-view.jsx:271–278` (클릭 불가)
- 라이브 동작: 행 클릭 → Knowledge 탭으로 이동하며 해당 파일 선택.
- 재사용: `onTab('knowledge')` + `updateProject(p => ({...p, knowledge: {...p.knowledge, selected: k.id}}))`. 행에 `cursor:pointer` + hover.

### 3.3 S03 ProjectHome 최근 산출물 행
- 위치: `project-view.jsx:281–290` (클릭 불가)
- 라이브 동작: 행 클릭 → Knowledge 탭으로 이동(산출물도 knowledge 트리 거주). 매칭 파일이 있으면 선택까지.
- 재사용: 3.2와 동일 핸들러.

### 3.4 S07 TabRun 남은 질문 선택지
- 위치: `project-view.jsx:1321–1322` (선택 버튼, onClick 없음)
- 라이브 동작: 선택 클릭 → 질문 블록이 "기록됨: <선택>"으로 접히고 해당 버튼이 selected 상태.
- 재사용: `TabRun` 내부 로컬 `useState`(예: `answeredQuestion`). 데이터 모델 무변경.

### 3.5 S08 KnowledgeView 충돌 배너 버튼 ×3
- 위치: `project-view.jsx:1919–1921` ("다시 불러오기"/"비교 후 반영"/"현재 편집 유지", onClick 없음)
- 라이브 동작: 클릭 → 해당 자료의 `detail.sync`를 `synced`로 바꿔 **배너 해제**. 세 버튼 모두 같은 해제 결과(프로토타입 — 분기 결과 차이는 미세하여 생략).
- 재사용: `updateProject`로 `knowledge.detail[selected].sync` 갱신. 프로젝트 레벨 `syncWarning` 배지(존재 시)도 동기화.

### 3.6 S08 KnowledgeView 미리보기/편집·관련 항목 — **유지(라이브화 안 함)**
- 위치: `project-view.jsx:1934–1955`
- **구현 시 판단**: 본문(`kview__doc-body`)이 이미 항상 표시돼 "미리보기" 토글이 잉여이고, 본격 에디터는 R0 외다. "관련 태스크/산출물"은 시드에서 **ID 없는 문자열**이라 신뢰할 내비 타깃이 없다. 실제 에디터/ID 없이 배선하면 가짜 인터랙션이 되므로 **`static` 유지**(§5와 같은 선상). 카탈로그 L152 유지.

### 3.7 S09 ApprovalDrawer 목록 항목 액션 — **이미 live (변경 없음)**
- 위치: `screens.jsx:304–310`
- **구현 시 확인**: 항목별 액션 버튼은 이미 `onClick={() => onResolve(p.id, a.id)}`로 배선돼 **이미 라이브**다(카탈로그 L230 "각 항목 액션 버튼 → 해당 승인 해소"가 별도 `live` 라벨). `static`인 L229는 "영향도 배지·근거"라는 **순수 표시**를 가리키므로 §5에 따라 유지. **코드 변경 없음.**

## 4. 카탈로그 동기화

라이브화한 인터랙션(5개 / 카탈로그 라벨 4곳)의 `status`를 `'static'` → `'live'`로 갱신한다. 3.2·3.3은 L86 한 라벨에 묶이고, 3.6·3.7은 위 판단에 따라 `static` 유지:

| 카탈로그 라벨 | 위치 | 대응 §3 항목 | 결과 |
|---|---|---|---|
| 승인 대기 카드 액션 버튼 | `screen-catalog.js:85` | 3.1 | → live |
| 최근 업데이트 자료 · 최근 산출물 | `:86` | 3.2 · 3.3 | → live |
| 남은 질문 선택지 | `:139` | 3.4 | → live |
| 외부 변경 충돌 배너 | `:151` | 3.5 | → live |
| 미리보기 / 편집 · 관련 항목 | `:152` | 3.6 | static 유지 |
| 전체 승인 항목 목록(영향도·근거) | `:229` | 3.7 | static 유지(액션은 L230서 이미 live) |

라이브화한 라벨 문구는 동작을 반영해 보정한다.

## 5. 비범위로 남기는 static 항목 (의도적 유지)

다음은 인터랙션이 아니라 **정보 표기**이므로 `static`을 유지한다. 카탈로그에서도 그대로 둔다.

- S01 진행 중 태스크/승인 **집계 표시**(`screen-catalog.js:53`)
- S06 배정 에이전트 `catalogId@version` + 수정 요약 **표시**(L124)
- S07 현재 단계/사용 중 자료/생성 중 산출물/완료 후 업데이트 자료 **표시**(L138) — 하드코딩 표시이며 데이터 구동화는 별도(Approach B, 미채택)
- S17 Base `catalogId@version` + 원본 업데이트 가능 **배지**(L185)
- S02 폴더 경로 "변경"(L64) — 외부 FS picker, R0 외

## 6. 검증

1. 정적 서버 기동: `cd docs/design && python3 -m http.server`.
2. `apex-myspace.html` — 각 인터랙션을 실제 클릭해 동작 확인:
   - S03 승인 카드 버튼(처리/드로어), 최근 자료·산출물 행(Knowledge 이동·선택)
   - S07 남은 질문 선택(접힘·selected)
   - S08 충돌 배너(배너 해제), 미리보기 토글, 관련 항목 내비
   - S09 드로어 항목 액션(목록에서 제거)
3. `apex-screens.html` — 갱신한 7개 라벨이 `live` 배지로 표기되고 설명이 동작과 일치하는지 확인.
4. 회귀 확인: 데이터 모델·기존 라이브 흐름(실행→Result, Flow 드릴인 등)이 영향 없는지 스모크.
