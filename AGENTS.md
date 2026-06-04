# myspace — 개인 AI 프로젝트 워크스페이스

책 출판, 소설 집필, 개인 코딩처럼 **장기간 이어가는 개인 프로젝트**를 중심으로 동작하는 AI 워크스페이스. 채팅 한 턴이 아닌 프로젝트 단위로 맥락·산출물·메모리를 누적해 작업을 끌고 간다.

이 디렉토리는 myspace의 기획·제품 정의·디자인을 담고 있다. 아래 문서들이 단계별 상세를 다루므로, 필요한 깊이에 맞춰 진입하면 된다.

각 번호 문서(01·02·03·05)는 **anchor**(요약 + 섹션 목차 + 링크)이고, 상세는 같은 이름의 하위 폴더(`docs/01-project-overview/`, `docs/02-product-definition/`, `docs/03-wireframe-hifi-prd/` — 화면 스펙은 `03-wireframe-hifi-prd/screens/` —, `docs/05-data-model/`)에 섹션별 문서로 분리되어 있다. anchor에서 전체 흐름을 훑고 필요한 섹션 문서만 펼쳐 보면 된다.

## 문서 안내

| 파일 | 다루는 범위 | 언제 본다 |
| --- | --- | --- |
| [`01-project-overview.md`](./docs/01-project-overview.md) | 비전, 1차 사용자, 핵심 문제, 제품 목표/비목표, 핵심 개념(Project / Phase / Task / Result / Agent Instance, 그리고 내부 구현 개념인 Container·Execution Loop), 내부↔사용자 용어 매핑 단일 출처(§7.9), 차별화 전략, 대표 MVP 시나리오 | 프로젝트가 **무엇이고 왜 만드는지** 이해하고 싶을 때 |
| [`02-product-definition.md`](./docs/02-product-definition.md) | 제품 단계(Release, **R0=MVP**) 정의, R0 범위, 정보 구조, 화면별 역할, 템플릿·Task·Memory 정책, Task 제안·실행 lifecycle(내부: Container/Execution Loop), 기능 로드맵(R0/R1/R2), 사용자 흐름, UX 원칙 | 제품(특히 **R0/MVP**)에서 **무엇을 만들고 어떻게 동작시킬지** 정해야 할 때 |
| [`03-wireframe-hifi-prd.md`](./docs/03-wireframe-hifi-prd.md) | 화면 스펙(S01–S20, 제안 콘솔(S16, 구 S16+S19 통합) / 에이전트 편집 / Result View / Task 실행 콘솔 포함), 핵심 컴포넌트, 상태/빈 화면, hi-fi 비주얼 방향, 프로토타입 콘텐츠·인터랙션 요구, 접근성, Quality Gate | **UI를 그리거나 프로토타입을 만들 때** |
| [`04-changelog-concepts.md`](./docs/04-changelog-concepts.md) | 2026-05-26 개념 모델 개편(Phase 신설, Task 재귀, Result 1급, Agent Instance 상속, Container/Execution Loop) + 2026-05-31 개정(실행 진행자 신설, Task 실행 콘솔 S20, Hidden Flow→Layered Disclosure) + 2026-06-02 개정(드릴다운 내비게이션, **제안 콘솔 S16/S19 통합**) 변경 사항 정리 | **이전 정의와 무엇이 어떻게 달라졌는지** 빠르게 확인하고 싶을 때. 본문 정합성 검토용. |
| [`05-data-model.md`](./docs/05-data-model.md) | 현재 개념 모델을 저장 가능한 데이터로 옮긴 **단일 출처**. 모델링 원칙·소유 구조, Enum, **핵심 체인(Phase → Task → Agent: Phase/Task 재귀/Agent Instance 집합·Flow(DAG) 순서/Task Execution/Result 2계층/ExecutionEvent)**, 자료·메모리·승인·동기화, 워크스페이스·템플릿·프로젝트, 저장 레이아웃·불변조건·legacy v0.1 매핑. 앵커+하위폴더(`05-data-model/`). 프로토타입 명명 매핑은 각 엔티티 절 "프로토타입 매핑" 노트 | **엔티티·필드·관계·불변조건**을 확인하거나 구현 데이터 구조를 설계할 때 |
| [`06-runtime-execution.md`](./docs/06-runtime-execution.md) | 05의 정적 엔티티를 **시간 축 데이터 흐름**으로 엮은 단일 출처. Phase 생성(루프 없음) → **Container Loop**(Task 제안: 후보 Task·AgentInstance·Flow 산출, `proposal_pending`) → 확정(정식 Task·AgentInstance·Flow, `ready`) → **Execution Loop**(TaskExecution·AgentResult·ExecutionEvent·TaskResult draft) → **Result 확정**(자료·메모리·결정·승인 반영, Phase `in_review`). 각 단계의 **API touchpoint는 논리 시그니처만 표시**(`createProposal`·`confirmProposal`·`startExecution`·`executeAgentStep`(=실제 Agent 실행 경계)·`confirmResult` 등; 페이로드/엔드포인트 스펙은 범위 밖). 다이어그램은 복잡도에 따라 Mermaid(flowchart·sequenceDiagram·stateDiagram) 사용. 앵커+하위폴더(`06-runtime-execution/`: 01 Container Loop, 02 Execution Loop, 03 Result 반영). 프로토타입의 스크립트 지점(`PROPOSAL_DEMO`·`buildConsoleEvents`·`buildResultFor`)이 실제 API 치환 자리임을 각 절에 매핑 | **Phase→제안→실행까지 데이터가 어떻게 생성·전이되고 어디서 API가 호출되는지** 확인할 때 |
| [`design/`](./docs/design/) | 위 PRD를 구현한 React/JSX 컴포넌트, 디자인 시스템 토큰이 적용된 `styles.css`, `apex-myspace.html` 프로토타입(JSX·CSS는 외부 파일로 로드) | 실제 **동작하는 화면**을 보거나 디자인을 수정할 때. 브라우저로 `design/apex-myspace.html`을 열어 확인. 2026-06-02 **드릴다운 내비게이션** 개편을 반영했다 — 프로젝트 내부는 `nav={tab,taskPath,mode}`(`app.jsx`) 기반 드릴다운이다. **Flow**(구 "Canvas", S04)는 `PhaseFlowCanvas` 전체폭 **Phase+Task 지도**(우측 패널 없음)이고, Task 카드를 클릭하면 그 Task **안으로 드릴인**해 전체폭 **Task 작업공간**(`TaskWorkspace`, 구 `RightPanel` 승격, S05/S06/S07/S18)으로 전환된다. 상단 `Breadcrumb`(`프로젝트 ▸ Phase ▸ Task ▸ 자식…`)가 위치 표시·복귀 경로다. 기존 자유 드래그 캔버스는 향후 Task 내부 Agent 배치용으로 `AgentFlowCanvas`로 보존(미연결). R0 화면 전체 반영: **제안 콘솔**(S16, 구 S16 제안 카드 + S19 Architect Assistant **통합**)은 `proposal.jsx`의 `ProposalConsole`(가운데 Project Architect 대화 스트림 + 우측 컨펌 컬럼, S20형 포커스 모드; `mode:'proposal'`). Task 제안 받기로 진입하며 요청한 컨테이너(Phase/Task)에 종속(빵부스러기 `… ▸ 제안 검토`). 에이전트 편집(S17)은 `modals.jsx`의 `AgentEditor` drawer, Result View(S18)는 작업공간 `Result` 탭, Agent 원본+수정 모델(S06)·실행 흐름·자식 Task(S05)는 `project-view.jsx`. 제안 콘솔의 자연어 수정은 정적 프로토타입이라 스크립트 데모(미리 정한 프롬프트 chip→정해진 편집)로 동작. S20 Task 실행 콘솔은 `project-view.jsx`의 `ExecutionConsoleView`(포커스 모드 — 중앙 이벤트 스트림 + 우측 실행 중 에이전트 레일, 에이전트 드릴인·실행 요청/완료 응답·인라인 허용·실행 진행자 조율 입력)로, Task 작업공간에 종속된 하위 모드(`mode:'console'`, 빵부스러기 유지)로 열리고 작업공간 헤더·실행 탭에서 진입한다(이벤트 스트림도 스크립트). CSS는 인라인하지 않고 `styles.css`를 `<link>`로 로드(단일 출처). **스크린 카탈로그** — `design/apex-screens.html`은 `design-reference`의 Figma식 캔버스(`design-canvas.jsx` 복사·확장)를 재사용해 구현된 R0 화면 전체를 영역별 아트보드로 펼친다. 각 아트보드는 `App({initialState, embedded})`로 해당 화면에 딥링크된 **라이브** 앱이고(정확한 S번호 라벨), 하단 캡션과 포커스(확대) 시 우측 패널에 화면별 인터랙션 목록 + 상태 배지(live/scripted/static)를 보여준다. 매니페스트는 `screen-catalog.js`, 렌더러는 `screens-catalog.jsx`. 정적 서버로 열기(`cd docs/design && python3 -m http.server`). |

## 읽는 순서

- 처음 보는 사람: `01` → `02` → `03` 순서로 읽으면 비전 → 제품 정의 → 화면 스펙 흐름이 자연스럽다.
- 디자인을 만지려는 사람: `03`과 `docs/design/`을 함께 본다.
- 데이터 구조(엔티티·필드)를 다루려는 사람: `05`(특히 [§3 Phase→Task→Agent](./docs/05-data-model/03-phase-task-agent.md))와 `docs/design/data.js`를 함께 본다.
- 런타임 데이터 흐름(제안→실행→반영, API 호출 지점)을 보려는 사람: `05`로 엔티티를 익힌 뒤 [`06`](./docs/06-runtime-execution.md)으로 흐름을 본다.
- R0(MVP) 범위·로드맵만 빠르게 확인: [`02` R0 범위](./docs/02-product-definition/02-mvp-scope.md)와 [기능 로드맵](./docs/02-product-definition/11-feature-priority.md) 문서.
