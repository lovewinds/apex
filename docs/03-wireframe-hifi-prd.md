# Wireframe & High-Fidelity PRD

## 1. 문서 목적

이 문서는 AI 개인 프로젝트 워크스페이스 MVP의 와이어프레임과 high-fidelity UI prototype을 만들기 위한 제품/UX 명세다.

앞선 문서에서 정의한 프로젝트 방향과 MVP 제품 정의를 화면 설계로 연결한다. 이 문서는 디자이너, 프론트엔드 개발자, 또는 UI 생성 에이전트가 다음 산출물을 만들 때 기준으로 사용한다.

- Desktop app 와이어프레임
- High-fidelity 주요 화면
- 클릭 가능한 prototype
- 컴포넌트 구조 초안
- 화면별 상태, 빈 상태, 실행 상태, 충돌 상태 설계

이 문서의 목표는 랜딩 페이지가 아니라 실제 사용자가 개인 프로젝트를 만들고, 템플릿을 선택하고, **Phase + Task 캔버스에서 흐름과 Agent를 조율**하고, **Container Loop의 제안을 검토·승인**하고, **Task를 실행하고 Result를 확정**해 프로젝트 지식으로 반영하는 제품 화면을 만드는 것이다.

## 2. 제품 요약

제품 핵심 문장:

> 템플릿으로 개인 프로젝트를 시작하고, Phase + Task 캔버스에서 흐름을 조율하며, 시스템이 제안하는 Agent 구성을 사용자가 승인해 실행하고, 그 결과를 프로젝트 지식으로 누적하는 local-first AI 개인 프로젝트 워크스페이스.

제품은 Electron 기반 desktop app이다. 주요 사용자는 도서 출판, 소설 쓰기, 개인 코딩 프로젝트 같은 장기 개인 프로젝트를 여러 개 진행하는 개인 창작자이자 지식근로자다.

핵심 차별화:

- **Personal Project-first AI**: 채팅 목록이 아니라 개인 프로젝트가 중심.
- **Template-based but Customizable**: 템플릿으로 시작하되 프로젝트별 Phase·Task·Agent를 수정.
- **Phase + Task Canvas with Hidden DAG**: 큰 흐름은 Phase, 실행 단위는 Task. Agent 실행 DAG는 Task 상세에서만.
- **Structured Knowledge Schema**: 프로젝트 유형별 자료 구조를 작업 지식으로 관리.
- **Inherit-then-Customize Agent**: System Catalog의 원본을 상속한 Agent Instance(원본 + delta)로 Task에 배정.
- **Proposal-then-Approve Agentic Loop**: 시스템 제안은 항상 "제안 → 사용자 승인" 모델.
- **Local-first Workspace**: 자료와 실행 이력은 기본적으로 사용자 PC에 저장.

## 3. 디자인 목표

### 3.1 UX Goals

- 사용자는 현재 어떤 개인 프로젝트 맥락에서 작업 중인지 즉시 알 수 있어야 한다.
- 사용자는 프로젝트 유형, **Phase 단위 흐름**, 현재 Task, 다음 Task를 빠르게 파악할 수 있어야 한다.
- 사용자는 캔버스에서 각 Task에 어떤 Agent Instance가 참여하는지 먼저 볼 수 있어야 한다.
- 사용자는 Task를 클릭해 세부 진행 단계(Agent 실행 흐름), 입력 자료, 출력 자료, 산출 Result, 재귀 자식 Task를 확인할 수 있어야 한다.
- 사용자는 Phase / Task 추가, 삭제, 순서 변경, Agent Instance 배정과 가벼운 delta 편집을 어렵지 않게 수행할 수 있어야 한다.
- 사용자는 **Container Loop의 제안을 한 화면에서 검토하고 그대로 받기 / 수정 / 거부**할 수 있어야 한다.
- 사용자는 Agent Instance가 **어떤 원본(versioned)을 상속하고 어떤 delta가 적용되었는지** 명확히 볼 수 있어야 한다.
- 사용자는 프로젝트 자료가 단순 파일 목록이 아니라 작업 단위와 연결된 지식이라는 점을 이해해야 한다.
- 사용자는 외부 파일 변경, 재인덱싱, 충돌 가능 상태를 부담 없이 이해하고 처리할 수 있어야 한다.
- 사용자는 Task Execution 완료 후 **Result(작업 요약 + 자료 변경 changelog + 선택적 결정)**를 확인하고 확정할 수 있어야 한다.

### 3.2 Visual Goals

- 조용하고 밀도 있는 desktop productivity app처럼 보여야 한다.
- 창작 도구와 개발 도구의 중간 성격을 가진다.
- 프로젝트 캔버스는 복잡한 자동화 빌더가 아니라 **Phase + Task 흐름 지도**처럼 보여야 한다.
- 자료와 산출물은 문서 중심으로 읽기 쉬워야 한다.
- Agent는 기술 컴포넌트가 아니라 역할을 가진 작업 참여자처럼 표현한다. Agent Instance의 원본·delta는 가시화하되 시각적으로 무겁지 않게.
- Container Loop의 제안은 "초안(draft)" 톤으로 표시해 확정과 시각적으로 구분한다.
- Result는 changelog 톤으로 표시해 "무엇이 어떻게 바뀌었는지"가 한눈에 읽혀야 한다.
- 색상은 상태와 구조를 구분하는 데 쓰고, 장식적 gradient나 큰 일러스트를 중심에 두지 않는다.
- SaaS marketing page, 채팅앱, 과도한 dashboard, 노드 자동화 툴처럼 보이면 안 된다.

### 3.3 Prototype Goals

High-fidelity prototype은 최소한 다음 흐름을 보여야 한다.

1. 앱 첫 화면에서 개인 프로젝트 목록을 확인한다.
2. 새 프로젝트를 만들고 `도서 출판`, `소설 쓰기`, `개인 코딩 프로젝트` 중 템플릿을 선택한다.
3. 생성된 프로젝트 홈에서 목표, 현재 Phase, 다음 Task를 확인한다.
4. **Phase + Task 캔버스**에서 전체 흐름과 Task별 참여 Agent를 확인한다.
5. Phase 또는 Task에 의도를 입력해 **Container Loop의 제안**을 받는다.
6. **Container Loop Proposal Review** 화면에서 제안된 하위 Task / Agent / 실행 흐름을 검토하고 그대로 받기·수정·거부 중 선택한다.
7. Task를 선택해 상세 패널에서 세부 단계(Agent 실행 흐름), 입력 자료, 출력 자료, Agent Instance를 확인한다.
8. Agent Instance Editor에서 원본(System.X@vN)과 적용된 delta(add/replace/remove)를 본다.
9. Task 실행을 시작하고 Task Execution View에서 실행 상태를 확인한다.
10. **Result View**에서 작업 요약, 자료 변경 changelog, 신규 산출물, (선택) 결정을 확인하고 확정한다.
11. 사용자 전역 메모리 후보 또는 자료 반영 승인 항목을 처리한다.
12. 외부 파일 변경 감지 또는 충돌 가능 상태를 확인하고 처리한다.

## 4. 대상 플랫폼

### 4.1 Primary

- Electron desktop app
- Desktop first
- 기준 해상도: 1440 x 900
- 최소 고려 해상도: 1280 x 800

### 4.2 Secondary

- 넓은 desktop: 1728 x 1117 이상
- 좁은 desktop/tablet급 window: 1024 x 768

### 4.3 Responsive 원칙

- Mobile layout은 MVP 범위가 아니다.
- 1280px 이하에서는 우측 context panel을 접을 수 있어야 한다.
- 1100px 이하에서는 태스크 캔버스와 상세 패널을 split view 대신 tabbed view로 전환할 수 있어야 한다.
- 1024px 이하에서는 좌측 sidebar를 compact mode로 전환할 수 있어야 한다.
- 캔버스 노드, icon button, badge, tab은 hover나 긴 텍스트 때문에 크기가 튀지 않아야 한다.
- Phase 노드는 펼쳤을 때(Task 표시) 캔버스 폭에 자연스럽게 적응해야 한다.

## 5. 사용자와 노출 수준

### 5.1 General User

일반 사용자는 프로젝트, 템플릿, Phase, Task, Agent Instance 배정, 자료 업데이트 중심으로 앱을 사용한다.

볼 수 있는 것:

- 프로젝트 목록
- 프로젝트 생성과 템플릿 선택
- 프로젝트 홈 (Phase 단위 상태 포함)
- Phase + Task 캔버스
- Task 상세 + Agent 실행 흐름 (친화적 시각화)
- Agent Assignment & Instance Panel (원본 + delta)
- 구조화된 프로젝트 자료
- Container Loop 제안 검토 화면
- Task Execution 진행 상태
- Result 산출물 + 자료 변경 changelog + (선택) 결정
- 승인 대기 항목 (제안 / Result / Memory 등)
- 파일 동기화 상태
- 프로젝트 메모리
- 승인된 사용자 메모리

숨겨야 하는 것:

- raw model messages
- Agent 내부 system prompt 원문
- reasoning trace에 가까운 내부 로그
- tool call payload
- MCP 세부 설정
- retry policy
- output schema 직접 편집 UI
- 내부 용어 ("Container Loop", "Execution Loop", "DAG", "Agent Catalog ID" 등)

### 5.2 Advanced User

고급 사용자는 실행 근거와 설정을 더 깊게 볼 수 있다.

추가로 볼 수 있는 것:

- DAG raw structure
- Agent Instance의 base catalog id + version
- step input/output refs
- 사용된 source id
- tool call summary
- 파일 접근 이력
- search/index debug summary
- Agent role 설정 요약
- workflow version
- Container Loop reasoning summary (제안의 근거 요약)

MVP에서는 advanced view를 주요 화면의 접힌 drawer 또는 secondary tab으로만 둔다.

## 6. 화면 목록과 우선순위

| ID | Screen | Priority | Purpose |
|---|---|---|---|
| S01 | Workspace Home | P0 | 프로젝트 목록, 최근 상태, 새 프로젝트 진입 |
| S02 | Project Create / Template Select | P0 | 새 프로젝트 생성과 템플릿 선택 |
| S03 | Project Home | P0 | 현재 프로젝트 상태, 다음 Task, 최근 업데이트 확인 |
| S04 | Phase + Task Flow Canvas | P0 | Phase 단위 흐름과 Task별 Agent 배정 확인/수정 |
| S05 | Task Detail | P0 | 선택 Task의 목표, Agent 실행 흐름, 자료, Agent Instance, 재귀 자식 Task, 실행 이력 |
| S06 | Agent Assignment & Instance Panel | P0 | Task별 Agent Instance 배정 + 원본/delta 가시화 |
| S07 | Task Execution View | P0 | Agent 실행 상태와 진행 중 산출물 후보 확인 |
| S08 | Knowledge View | P0 | 프로젝트 유형별 구조화 자료 조회/수정 |
| S09 | Approval Inbox | P0 | Container Loop 제안 / Result 확정 / 메모리 / 파일 충돌 등 승인 처리 |
| S10 | Artifact Viewer | P1 | 산출물 읽기, 버전, 근거, 반영 대상 확인 |
| S11 | File Sync / Conflict Detail | P1 | 외부 파일 변경, 재인덱싱, 충돌 처리 |
| S12 | Template Detail | P1 | 템플릿의 자료 구조, Phase 구성, 기본 Agent 확인 |
| S13 | Memory Ledger | P1 | Project/User memory 확인과 출처 추적 |
| S14 | Advanced Execution Log | P2 | 고급 사용자용 실행 로그 |
| S15 | Settings | P2 | local storage, file sync, memory, advanced mode 설정 |
| S16 | Container Loop Proposal Review | P0 | Phase/Task/Agent 구성 제안 검토와 승인. 카드 inline 확장 + 자연어 수정 |
| S17 | Agent Instance Editor | P0 | Agent Instance의 원본(versioned) + delta(add/replace/remove) 편집. S16 또는 S06에서 drawer로 진입 |
| S18 | Result View | P0 | Task 완료 시 Result(작업 요약 + 자료 변경 changelog + 결정) 확인·확정 |
| S19 | Project Architect Assistant | P0 | Container Loop 의도 수집 + 자연어 수정 대화 인터페이스. Right Panel의 Assistant tab |

High-fidelity prototype은 P0 화면을 우선한다. P1 화면은 drawer, modal, tab, side panel 수준으로 포함해도 된다.

## 7. Global App Shell

앱의 기본 구조는 3-column layout이다.

```txt
┌───────────────────────────────────────────────────────────────┐
│ Top Bar                                                       │
│ Workspace / Search / Approval Alert / Sync / Settings         │
├────────────────┬───────────────────────────────┬──────────────┤
│ Left Sidebar   │ Main Workspace                 │ Right Panel  │
│                │                               │              │
│ Projects       │ Project Home /                 │ Context      │
│ Type filters   │ Phase + Task Canvas            │ Task Detail  │
│ Status filters │ Active Task / Execution        │ Agents       │
│                │ Recent artifacts / Results     │ Knowledge    │
│                │ Waiting approvals (incl.       │ Run / Result │
│                │ Container Loop proposals)      │              │
└────────────────┴───────────────────────────────┴──────────────┘
```

### 7.1 Top Bar

목적:

- 현재 workspace 표시
- 전역 검색
- 승인 대기 알림 (Container Loop 제안 / Result 확정 / Memory 등)
- 파일 동기화 상태 표시
- 설정 접근

구성:

- Workspace name
- Search field
- Approval notification button (badge로 종류별 카운트)
- File sync status indicator
- Advanced mode indicator if enabled
- Settings button

High-fidelity 요구:

- 높이 52-60px
- 하단 border로 본문과 구분
- 검색창은 화면을 지배하지 않게 배치
- 승인 대기 badge는 종류 구분 가능 (제안 / Result / Memory / Sync)
- icon button은 최소 32px 이상, 주요 hit target은 44px 이상 유지

### 7.2 Left Sidebar

목적:

- 프로젝트 탐색과 전환
- 프로젝트 유형/상태 필터
- 새 프로젝트 생성

권장 너비:

- Default: 260-300px
- Compact: 72-88px

구성:

- New Project button
- Project list
- Recent projects
- Favorite projects
- Project type filters
  - 도서 출판
  - 소설 쓰기
  - 개인 코딩
  - 기타
- Status filters
  - 진행 중
  - 제안 검토 대기 (Container Loop proposal)
  - 사용자 답변 대기
  - 승인 대기
  - 완료
  - 보관됨

High-fidelity 요구:

- 프로젝트가 1차 탐색 단위임이 명확해야 한다.
- Execution 목록을 좌측의 주인공으로 만들지 않는다.
- 각 project item에는 title, project type, status dot, waiting count(제안+Result+memory), updated time을 표시한다.
- 긴 프로젝트명은 1줄 ellipsis로 처리한다.
- 프로젝트 유형은 작은 icon+label로 구분하되 색상에만 의존하지 않는다.

### 7.3 Main Workspace

목적:

- 현재 프로젝트 상태 확인
- Phase + Task 캔버스 조작
- 진행 중 Task Execution 확인
- 최근 산출물·Result와 승인 대기 항목 확인

구성:

- Current project header (현재 Phase 표시 포함)
- Project Home summary 또는 Phase + Task Canvas
- View tabs
  - Home
  - Canvas
  - Knowledge
  - Artifacts
  - Memory
- Active Task Execution area
- Waiting approval summary (제안 검토 + Result 확정 + 기타)
- Recent artifact / Result list

High-fidelity 요구:

- 첫 화면에서 "무엇을 할 수 있는지"보다 "이 프로젝트가 어디까지 왔는지(현재 Phase)"가 먼저 보여야 한다.
- Canvas view는 화면의 중심이지만, 상세 패널과 자료 패널을 침범하지 않아야 한다.
- 반복 card를 쓰더라도 card 안에 card를 중첩하지 않는다.
- 주요 action은 화면당 하나가 가장 강하게 보여야 한다.
- Container Loop 제안 대기 항목은 일반 진행 중 항목과 시각적으로 구분된다 (예: dashed border, "초안" 톤).

### 7.4 Right Context Panel

목적:

- 선택한 Task 또는 프로젝트 맥락 표시
- Agent Instance 배정과 자료 연결 확인
- 실행 상태, Result, 승인 대기 처리

권장 너비:

- Default: 360-420px
- Collapsed: 48px icon rail

구성:

- Selected task summary
- Agent Instance list (원본 + delta 미니 표시)
- Input/output knowledge
- Agent 실행 흐름 (간단 표현)
- Recent Execution + Result preview
- Approval items
- File sync warnings

panel 내부 tabs:

- Detail
- Agents
- Knowledge
- Run (현재 실행)
- Result (최근 Result preview)
- History (Execution / Result 이력)
- **Assistant** (Project Architect — Container Loop 의뢰 + 자연어 수정 대화)

Assistant tab은 Container Loop이 진행 중이거나 진행 가능한 컨텍스트(빈 컨테이너 / 자식 제안 가능 Task)에서 default open. 그 외에는 사용자가 명시적으로 열 때 활성.

High-fidelity 요구:

- 우측 panel은 캔버스의 상세 맥락 영역이다. 중앙보다 시각적으로 무거우면 안 된다.
- 긴 내용은 panel 내부 scroll을 사용하되, primary action은 하단 sticky action bar에 둘 수 있다.

## 8. Screen Specifications

## S01. Workspace Home

### Purpose

사용자가 앱을 열었을 때 개인 프로젝트 목록, 최근 진행 상황, 처리해야 할 승인 항목을 즉시 확인한다.

### Primary Content

- 좌측 프로젝트 목록
- 중앙 최근 프로젝트 요약
- 진행 중 Task
- Container Loop 제안 검토 대기
- 승인 대기 항목 (Result / Memory / Sync)
- 최근 산출물 / Result
- 파일 sync warning
- 새 프로젝트 생성 진입

### Wireframe Requirements

- 3-column layout을 사용한다.
- 좌측에서 프로젝트를 선택하면 중앙과 우측이 해당 프로젝트로 갱신되는 구조를 보여준다.
- 중앙 상단에는 최근 선택 프로젝트 또는 pinned project summary가 있다. 현재 Phase가 명시되어야 한다.
- 중앙 하단에는 active task, waiting approval(종류별), recent artifact/result group이 있다.
- 승인 대기와 파일 충돌은 빠르게 눈에 띄어야 한다.

### High-Fidelity Requirements

- 실제 생산성 도구처럼 차분한 시각 톤을 사용한다.
- 프로젝트 list item은 작은 상태 badge와 유형 icon을 포함한다.
- 최근 진행 중 Task는 현재 단계와 참여 Agent가 빠르게 읽혀야 한다.
- 제안 검토 대기 항목은 "초안" 톤으로 명확히 구분한다.
- 빈 프로젝트 상태에서는 템플릿 선택으로 바로 이동할 수 있어야 한다.

### Empty State

프로젝트가 없을 때:

- 중앙에는 "새 프로젝트 만들기" primary action
- 바로 선택 가능한 starter template 3개
  - 도서 출판
  - 소설 쓰기
  - 개인 코딩 프로젝트
- 마케팅 문구가 아니라 실제 생성 가능한 템플릿 카드로 보여준다.

## S02. Project Create / Template Select

### Purpose

새 개인 프로젝트를 만들고 프로젝트 유형 템플릿을 선택한다.

### Primary Content

- Project name
- Project goal
- Template selector
- Template preview (Phase 구성 포함)
- Initial knowledge/files
- Local storage indication

### Wireframe Requirements

- full-page setup 또는 large modal 모두 가능하다.
- MVP high-fidelity에서는 large modal보다 dedicated setup screen이 적합하다. 템플릿 preview와 생성 결과를 충분히 보여줘야 하기 때문이다.
- 좌측에는 템플릿 목록, 우측에는 선택 템플릿의 preview를 둔다.
- 사용자가 선택 전후로 기본 자료 구조, **Phase 구성과 Phase별 초기 Task**, 기본 Agent를 볼 수 있어야 한다.

### Fields

- 프로젝트 이름
- 프로젝트 목표
- 프로젝트 유형 템플릿
- 초기 자료 첨부 또는 생성할 기본 자료 선택
- 프로젝트 폴더 위치

### Template Preview

템플릿 preview는 다음 정보를 보여준다.

- 적합한 사용 사례
- 기본 자료 구조
- **기본 Phase 구성 (선형 stepper로 표시)**
- 각 Phase의 초기 Task 예
- 기본 Agent 목록 (System.X@vN 명시)
- 대표 산출물

### High-Fidelity Requirements

- 템플릿 카드 3개가 동등한 레벨로 보여야 한다.
- 선택된 템플릿은 명확하지만 과도하게 장식적이지 않아야 한다.
- Phase 구성은 compact stepper로 표현한다.
- local-first 메시지는 짧게 표시한다.

Example copy:

```txt
이 프로젝트의 자료와 실행 이력은 기본적으로 이 기기에 저장됩니다.
```

## S03. Project Home

### Purpose

현재 프로젝트의 상태와 다음 작업을 빠르게 파악한다.

### Primary Content

- Project title
- Project type
- Project goal
- **Current Phase** (현재 진행 중인 Phase)
- Next recommended Task
- Active Task / Active Execution
- Container Loop 제안 검토 대기
- Result 확정 대기
- Recent knowledge updates (Result 기반)
- Recent artifacts / Results
- File sync state

### Wireframe Requirements

- 프로젝트 title과 유형, 현재 Phase가 상단에 고정되어야 한다.
- "다음 할 일"이 명확해야 한다.
- Phase, Task, 자료, 산출물, 메모리가 서로 연결되어 보이게 한다.
- 정보는 panel과 list로 표현하되 nested card 구조를 피한다.

### High-Fidelity Requirements

- 프로젝트 상태는 Phase progress + status badge로 표시한다.
- Next task는 primary action으로 "실행" 또는 "캔버스에서 보기" action을 제공한다.
- 제안 검토 대기와 Result 확정 대기는 종류별로 구분되어 표시된다.
- 최근 업데이트된 knowledge는 Result의 작업 요약 기반으로 한 줄 표시한다.
- 파일 sync warning은 무시되지 않도록 top-level status로 표시한다.

## S04. Phase + Task Flow Canvas

### Purpose

프로젝트의 **Phase 단위 흐름**과 각 Phase 안의 **Task별 참여 Agent**를 그래프 형태로 확인하고 수정한다.

### Primary Content

- Phase nodes (1차 시각 단위)
- Phase 간 선형 연결
- Phase 안의 Task nodes (펼침/접힘)
- Task status
- Assigned Agent Instance chips (원본 + delta hint)
- Task 간 단순 의존성 표시
- 재귀 자식 Task 카운트 표시
- 입력/출력 자료 indicator
- Approval / Container Loop proposal / Sync warning markers
- Canvas toolbar
- Selected Task side panel

### Wireframe Requirements

- 중앙은 캔버스, 우측은 선택 항목(Phase 또는 Task) 상세로 구성한다.
- **Phase 노드**는 캔버스 상단에서 하단으로 선형 배치된다. Phase 헤더에 이름·상태·펼침 버튼·진척 표시.
- Phase를 펼치면 내부에 Task 노드들이 카드로 표시된다.
- Task 노드는 이름, 상태, 참여 Agent Instance chip, 주요 자료 수를 포함한다.
- 재귀 자식 Task가 있을 때 노드에 child count badge ("+N children" 또는 작은 트리 아이콘)를 표시한다. 클릭 시 자식 Task 탐색으로 진입.
- 연결선은 Phase 간 선형 + Task 간 단순 의존성 정도만 표시. 복잡한 DAG는 캔버스에서 노출하지 않는다.
- 캔버스 상단 toolbar에는 보기 전환, zoom, fit, add Phase, add Task, layout action을 둔다.
- 캔버스 하단 또는 좌상단에 legend를 둘 수 있다.

### MVP Canvas Interaction

- Phase 선택 / 펼침 / 접힘
- **Phase 추가 = 단순 form** (이름·설명·위치). Container Loop 미사용.
- Phase 삭제 / 이름·설명 수정 / 순서 변경
- Phase 수동 완료 확정
- Task 선택
- **Task 추가 = 두 진입점**
  - **(a) 직접 추가** — 단순 form (이름·설명·Agent 직접 선택)
  - **(b) 구성 제안 받기** — Container Loop (Project Architect Assistant → S16)
- Task 삭제 / 이름·설명 수정 / 순서 변경
- Task 간 단순 의존성 추가/제거
- Task별 Agent Instance 배정 (직접 picker 또는 Container Loop 제안 활용)
- 재귀 자식 Task 진입
- 입력/출력 자료 연결 확인

### Phase Add Form

Phase 추가는 작은 inline form 또는 modal로 처리한다.

- 이름 (required)
- 설명 (선택)
- 삽입 위치 (앞 / 뒤 또는 drag로 배치 후 확정)
- [추가] / [취소]

Phase 자체는 Container Loop을 의뢰하지 않는다 — Phase 안의 Task에서 Container Loop을 의뢰하는 것이 MVP의 기본 경로.

### Container Loop 트리거 (Task 단위)

- Task 노드 또는 Task Detail의 [+ 구성 제안 받기] 액션이 진입점이다.
- 빈 Phase에서 "Task 추가" 메뉴를 열면 두 옵션 — [+ 직접 Task 추가] / [+ 구성 제안 받기] — 가 표시된다.
- [+ 구성 제안 받기] 클릭 시:
  1. 우측 Right Panel의 Assistant tab(S19)이 활성, 의도 입력란에 포커스.
  2. 캔버스의 해당 Task는 "제안 대기 중" (dashed border) 상태로 표시.
  3. 제안 생성 완료 시 Main이 S16 Proposal Review로 전환.
- 확정 시 정식 Task(또는 자식 Task들)로 캔버스에 반영.

### High-Fidelity Requirements

- Phase 노드는 캔버스 폭에 맞춰 자연스럽게 확장된다 (펼침 상태).
- Task 노드는 220-280px 너비를 기준으로 안정적인 크기를 가진다.
- Agent Instance chip은 2-3개까지 직접 표시하고 초과분은 `+N`으로 표시한다. delta가 있는 Instance는 chip에 작은 마커(점 또는 "변형됨" 표시).
- 상태는 색상과 텍스트/아이콘을 함께 사용한다.
- 선택된 노드는 border, background, focus ring으로 명확히 구분한다.
- running Task는 subtle progress indicator를 포함한다.
- waiting approval Task는 action이 필요하다는 것을 badge로 표시한다.
- 제안 대기 Phase/Task는 dashed border 또는 "초안" 톤으로 표시한다.
- 파일 충돌이 있는 Task는 sync warning marker를 표시한다.

### Phase Node Example

```txt
┌─────────────────────────────────────────────────────────────┐
│ ▼ Phase 1: 기획 정리                              진행 중   │
│   Task 2/4 완료 · 제안 대기 1 · 승인 대기 0                  │
│                                                             │
│   ┌───────────────────┐ ┌───────────────────┐               │
│   │ 주제 선정         │ │ 글의 흐름 정하기  │               │
│   │ ready             │ │ proposal_pending  │               │
│   │ [인터뷰] [조사*]  │ │ —                 │               │
│   │ children +3       │ │                   │               │
│   └───────────────────┘ └───────────────────┘               │
└─────────────────────────────────────────────────────────────┘
```

`*` 는 Agent Instance에 delta가 있음을 의미한다.

## S05. Task Detail

### Purpose

선택한 Task의 목표, **Agent 실행 흐름**, 입력 자료, 출력 자료, 참여 Agent Instance, 재귀 자식 Task, Task Execution 이력을 확인한다.

### Primary Content

- Task title
- Task objective
- Status
- Assigned Agent Instances (원본 + delta 요약)
- **Agent 실행 흐름** (DAG의 친화적 시각화)
- Input knowledge
- Output knowledge
- Current or recent Task Execution
- 재귀 자식 Task 목록 (있을 때)
- Recent Result preview
- Approval items
- History

### Wireframe Requirements

- 우측 panel 또는 full detail page로 표현할 수 있다.
- MVP prototype에서는 캔버스 우측 panel이 적합하다.
- 상단에는 Task 제목, 상태, 주요 action(실행 / 제안 받기)이 있다.
- 중앙에는 **Agent 실행 흐름**이 친화적 다이어그램으로 표시된다. 기본 선형, 분기/병렬이 있을 때만 분기 표시.
- 하단에는 입력/출력 자료와 최근 Execution / Result preview가 있다.
- 재귀 자식 Task는 별도 섹션에 list로 표시되고, 클릭하면 해당 자식 Task Detail로 전환된다.

### High-Fidelity Requirements

- "대화"보다 "Task 실행 준비와 상태"가 주인공이어야 한다.
- Agent 실행 흐름은 사용자에게 "Agent 실행 흐름" 또는 "단계"로 표시한다. "DAG"라는 용어는 노출하지 않는다.
- 각 step에는 담당 Agent Instance와 input/output hint를 표시한다.
- delta가 적용된 Agent Instance는 step에서도 표시된다 (예: "조사 에이전트* — 메이저 언론사 출처").
- 실행 가능 여부가 명확해야 한다.
- 자료 부족, 승인 대기, 충돌 상태는 원인과 action을 함께 보여준다.

### Example Detail

```txt
Task: 주제 선정을 위한 인터뷰
Status: ready

Agents (Instances):
  - 인터뷰 에이전트 (System.Interview@v0.1)
  - 조사 에이전트 (System.Search@v0.2 + delta)
      추가: 검색 출처 지침 — 메이저 언론사 위주
  - 검증 에이전트 (System.Verify@v0.1)

Agent 실행 흐름:
  ① 인터뷰 → ② 조사 → ③ 검증 → ④ 결과 정리

Inputs:
  · 프로젝트 목표
  · 기획 의도

Outputs:
  · 주제 후보 정리 메모
  · (선택) 결정: 최종 주제 텍스트

자식 Task:
  · (없음)

최근 Result:
  · (아직 실행되지 않음)
```

## S06. Agent Assignment & Instance Panel

### Purpose

Task에 참여하는 Agent Instance를 배정하고, 각 Instance의 **원본 + delta**를 확인한다.

### Primary Content

- Current assigned Agent Instances
  - 원본 (System.X@vN)
  - 적용된 delta 요약
- Available agents in System Catalog
- Container Loop 제안 흔적 (시스템 제안으로 배정되었는지)
- Agent role summary
- Template default marker
- Add/remove controls
- Execution order (DAG 기반)
- Edit delta → S17 Agent Instance Editor로 진입
- 자식 Task 자동 상속 표시

### Wireframe Requirements

- Task Detail의 `Agents` tab 또는 side drawer로 제공한다.
- 각 Agent Instance는 "원본 칩 + delta 요약" 형태로 표시한다.
- 새 Agent 추가는 카탈로그에서 검색/선택하는 작은 picker로 제공한다.
- 사용자는 checkbox, toggle, drag handle, add button 같은 익숙한 컨트롤로 배정한다.
- 새 원본을 카탈로그에 등록하는 entry는 P2 placeholder로 둔다.

### High-Fidelity Requirements

- Agent Instance row는 짧고 명확해야 한다.
  - 1줄: 역할 이름 (원본 카탈로그 ID + 버전)
  - 보조줄: 적용된 delta 요약 (없으면 "변경 없음")
- `템플릿 기본`, `제안에서 배정`, `사용자 추가` 같은 출처 라벨을 작은 chip으로 표시한다.
- 원본 버전 갱신 알림이 있을 때 row에 "v0.3 가능" badge 표시. 클릭 시 비교/적용 UI.
- remove action은 작은 icon button으로 제공하고 tooltip을 둔다.
- 실행 순서가 중요한 경우 numbered list 또는 drag handle을 사용한다.
- Agent 내부 prompt 편집으로 사용자를 끌고 가지 않는다.

### Empty State

프로젝트에 배정된 Agent Instance가 없을 때:

```txt
이 Task에는 아직 Agent가 배정되지 않았습니다.
시스템에 구성 제안을 요청하거나, System Catalog에서 직접 추가할 수 있습니다.

[제안 받기]   [Catalog에서 추가]
```

## S07. Task Execution View

### Purpose

Task의 1회 실행 인스턴스에서 Agent들이 어떤 단계로 실행 중인지, 어떤 산출물 후보를 만들고 있는지 확인한다.

> 이전 명세의 "Task Execution Session"은 **Task Execution**으로 정정한다.

### Primary Content

- Execution objective
- Current step (Agent 실행 흐름의 어느 노드)
- Active Agent (Instance)
- Used input knowledge (버전/시각 포함)
- Generated output candidate
- User action request
- Completion report
- Result candidate preview (확정 전)

### Wireframe Requirements

- 실행 화면은 Task Detail 내부의 `Run` tab 또는 중앙 하단 drawer로 표현한다.
- 현재 단계가 가장 잘 보여야 한다.
- 사용 중인 자료와 생성 중인 산출물은 별도 summary row로 보여준다.
- 사용자 승인 또는 답변이 필요하면 해당 위치에서 바로 처리할 수 있어야 한다.
- 완료 시 S18 Result View로 자연스럽게 전환된다.

### High-Fidelity Requirements

- spinner만 보여주지 않는다.
- 현재 수행 중인 작업을 사람이 이해할 수 있는 문장으로 표시한다.
- Agent Instance(원본 + delta 요약)는 보조 metadata로 보여준다.
- 완료 후에는 `생성된 산출물`, `업데이트될 자료`, `메모리 후보`, `남은 질문`을 함께 보여준다.

Example running state:

```txt
"1장 초안 작성" 진행 중
글 작성 에이전트(System.Writer@v0.3)가 전체 구성과 1장 세부 내용을 바탕으로 초안을 만들고 있습니다.

사용 자료:
- 전체 도서 구성 (last modified 2026-05-25)
- 1장 세부 내용 (last modified 2026-05-26)
- 독자와 기획 의도 (last modified 2026-05-20)

Agent 실행 흐름:
  ① 자료 확인 ✓
  ② 초안 작성 ◀ 진행 중
  ③ 비평 검토 (대기)
  ④ 수정안 제안 (대기)
```

## S08. Knowledge View

### Purpose

프로젝트 유형별 구조화된 자료를 조회하고 Task / Result와의 연결을 확인한다.

### Primary Content

- Knowledge tree
- Knowledge type filters
- Selected knowledge content
- Related Tasks
- Related Task Executions / Results (Last update가 어느 Result에서 왔는지)
- Related artifacts
- Last updated (Result 참조)
- File sync state
- Edit action

### Wireframe Requirements

- 좌측 또는 상단에 자료 트리/필터를 둔다.
- 중앙은 선택한 자료의 읽기/편집 영역이다.
- 우측 또는 하단에는 related Task / Execution / Result / artifact / source metadata를 둔다.
- 프로젝트 유형별로 자료 구조가 다르게 보여야 한다.

### Project-specific Structures

도서 출판:

```txt
도서 개요
독자와 기획 의도
전체 도서 구성
챕터
  1장
  2장
비평 메모
퇴고 이력
출판 준비
```

소설 쓰기:

```txt
작품 기획
세계관
인물
플롯
장면
문체 가이드
수정 메모
```

개인 코딩 프로젝트:

```txt
프로젝트 개요
요구사항
기술 결정
마일스톤
구현 점검
리뷰
디버깅
릴리스 노트
```

### High-Fidelity Requirements

- 파일 탐색기처럼만 보이면 안 된다. 자료 유형과 작업 맥락이 같이 보여야 한다.
- 각 자료에 최근 갱신을 만든 Task Execution/Result 링크가 함께 표시된다.
- 외부 파일 변경 상태는 자료 row 또는 detail header에 표시한다.
- 편집 모드는 명확히 구분한다.
- 앱 내부 편집을 기본으로 하되 외부 파일 직접 편집을 권장하는 문구는 넣지 않는다.

## S09. Approval Inbox

### Purpose

사용자가 답변하거나 승인해야 하는 항목을 한곳에서 처리한다.

### Primary Content

- Approval list
- Approval type
- Risk or impact level
- Proposed action
- Reason
- Source refs (Execution / Result / Task)
- Alternatives
- Action buttons

### Approval Types

- **Container Loop 제안 검토** (Phase / Task / Agent 구성)
- **Result 확정** (Task 완료를 위한 사용자 확인)
- 사용자 답변 요청
- 사용자 전역 메모리 저장
- 프로젝트 자료 반영
- 프로젝트 자료 덮어쓰기
- 외부 파일 변경 충돌 처리
- 위험한 파일 쓰기 작업
- 템플릿 개선 제안

### Wireframe Requirements

- 승인 항목은 list/detail 구조가 적합하다.
- 좌측 list, 우측 detail 또는 modal detail을 사용할 수 있다.
- detail에는 proposed action, reason, source refs, alternatives가 있어야 한다.
- 항목별 영향 범위가 명확해야 한다.
- Container Loop 제안 항목은 detail에서 S16 Proposal Review로 진입하거나 inline에서 가벼운 승인이 가능해야 한다.
- Result 확정 항목은 detail에서 S18 Result View로 진입한다.

### High-Fidelity Requirements

- 승인 버튼은 명확해야 한다.
- 위험도가 높은 action은 색상과 문구로 구분한다.
- "승인", "이번 프로젝트에만 저장", "거부", "수정 후 승인" 같은 대안을 표시한다.
- memory 저장 승인 항목은 실제 저장될 문장을 그대로 보여줘야 한다.
- 파일 충돌 항목은 어떤 파일이 언제 바뀌었고 앱의 편집 상태와 어떻게 충돌하는지 보여줘야 한다.

Example memory approval:

```txt
사용자 메모리로 저장할까요?

"사용자는 챕터 초안을 받을 때 핵심 주장과 독자 기대효과를 먼저 요약받는 것을 선호합니다."

근거:
개인 에세이 출판 프로젝트의 1장/2장 초안 Task Execution에서 동일한 피드백을 제공했습니다.

[승인] [이번 프로젝트에만 저장] [거부]
```

## S10. Artifact Viewer

### Purpose

Task 결과 산출물, 초안, 리뷰 결과, 완료 보고를 읽고 연결된 자료와 반영 상태를 확인한다.

### Primary Content

- Artifact list
- Artifact content
- Version selector
- Source/knowledge map
- Related Task / Execution / Result
- Review findings
- Apply/export actions

### Wireframe Requirements

- 문서 content가 주인공인 넓은 reading/editing area가 필요하다.
- 우측 또는 하단에 source/knowledge panel을 둔다.
- draft/final/revision version을 전환할 수 있어야 한다.
- 산출물이 어떤 knowledge item에 반영될 수 있는지 보여준다.
- 각 artifact의 "어느 Result에서 왔는지" 링크가 명시되어야 한다.

### High-Fidelity Requirements

- 문서 영역은 깨끗하고 읽기 좋아야 한다.
- 본문과 시스템 metadata를 시각적으로 분리한다.
- 산출물 status를 표시한다.
  - draft
  - proposed
  - applied
  - superseded
- review finding은 본문 옆 comment 또는 별도 panel에 표시한다.

## S11. File Sync / Conflict Detail

### Purpose

외부 파일 변경, 재인덱싱, 충돌 가능 상태를 사용자가 이해하고 처리한다.

### Primary Content

- Changed file
- Knowledge item
- Change source
- Last indexed time
- External modified time
- App editing state
- Conflict summary
- Available actions

### Sync States

- 최신 상태
- 재인덱싱 중
- 외부 변경 감지됨
- 충돌 가능
- 재인덱싱 실패

### Wireframe Requirements

- Top Bar 또는 Knowledge View에서 sync warning을 볼 수 있어야 한다.
- 상세는 drawer 또는 Approval Inbox detail로 열 수 있다.
- 충돌 가능 상태에서는 자동 덮어쓰기를 하지 않는다.

### High-Fidelity Requirements

- 경고는 과하게 불안하게 만들지 않는다.
- 사용자가 해야 할 action을 짧게 보여준다.
- diff view가 없더라도 변경 시각, 대상 파일, 관련 자료, 선택지를 보여준다.
- primary actions:
  - 다시 불러오기
  - 현재 편집 유지
  - 비교 후 반영

## S12. Template Detail

### Purpose

프로젝트 유형 템플릿의 자료 구조, Phase 구성, Phase별 초기 Task, 기본 Agent, 산출물 유형을 확인한다.

### Primary Content

- Template name
- Suitable use cases
- Knowledge schema
- **Default Phase structure** (선형 stepper)
- Phase별 초기 Task 예
- Default Agent set (System.X@vN 명시)
- Artifact types
- Customization note

### Wireframe Requirements

- Project Create 화면의 preview로 먼저 제공한다.
- 별도 detail page는 P1로 둔다.
- 자료 구조, Phase 구성, 기본 Agent가 한 화면에서 비교 가능해야 한다.

### High-Fidelity Requirements

- 템플릿은 rigid preset이 아니라 시작점이라는 메시지가 명확해야 한다.
- "프로젝트 생성 후 자유롭게 수정 가능"을 보조 문구로 둔다.
- 세 템플릿은 같은 레벨로 보이게 한다.

## S13. Memory Ledger

### Purpose

Project Memory와 User Memory를 확인하고 출처를 추적한다.

### Primary Content

- Project memory
- User memory proposals
- Approved user memory
- Memory source refs (Execution / Result / Task)
- Confidence
- Status
- Related Tasks / artifacts

### Wireframe Requirements

- memory는 단순 노트가 아니라 출처와 상태가 있는 ledger처럼 보여야 한다.
- scope별 tab이 필요하다.
  - Project
  - User
- 각 memory entry는 source execution, source task, updated time을 표시한다.

### High-Fidelity Requirements

- 자동 저장된 Project Memory와 승인된 User Memory를 label로 구분한다.
- 오래된 memory나 superseded memory는 낮은 강조도로 표시한다.
- "왜 저장되었는지"를 확인할 수 있는 source link를 제공한다 (해당 Result로 점프).

## S14. Advanced Execution Log

### Purpose

고급 사용자가 Agent 실행의 상세 근거와 내부 로그 요약을 확인한다.

### Primary Content

- DAG raw structure (Task 내부)
- Step input refs
- Step output refs
- Tool call summary
- File access
- Search/index summary
- Errors/retries
- Container Loop reasoning summary (제안 근거)

### Wireframe Requirements

- 일반 화면에 기본 노출하지 않는다.
- Task Execution View 또는 Container Loop Proposal Review 안의 collapsible section 또는 별도 drawer로 둔다.
- raw payload는 기본적으로 접는다.

### High-Fidelity Requirements

- 권한이 필요한 기능임을 lock icon 또는 advanced label로 표현한다.
- technical log는 monospace와 table을 부분적으로 사용할 수 있다.
- 민감 정보는 masking된 예시로 표시한다.

## S15. Settings

### Purpose

앱 storage, file sync, memory, advanced mode 설정을 관리한다.

### Primary Content

- Local storage path
- Project folder policy
- File sync policy
- Memory approval policy
- Advanced log visibility
- Agent Catalog placeholder (사용자 신규 등록 — P2)

### Wireframe Requirements

- MVP high-fidelity에서는 전체 settings보다 필요한 일부 panel만 표현해도 된다.
- 설정은 일반 사용자에게 과도하게 기술적으로 보이면 안 된다.

## S16. Container Loop Proposal Review

### Purpose

Container Loop이 산출한 **하위 구조 제안**(Task / Agent 구성 / 실행 흐름)을 검토하고 그대로 받기 / 수정 / 거부한다. 우측 Project Architect Assistant(S19)와 함께 동작 — 대화는 의도 수렴과 자연어 수정, 이 화면은 정형화된 제안의 **single source of truth**.

### Primary Content

- Proposal context (어떤 컨테이너에서 어떤 의도로 만들어졌는지)
- Proposed nodes (Task card list)
- 각 카드의 정보 (compact 모드)
  - Task 이름
  - 제안된 Agent Instance chip 목록 (원본 + delta marker)
  - 제안된 실행 흐름 한 줄 요약
  - 카드 액션: [수정] / [제외]
- 화면 단위 액션
  - 모두 그대로 받기
  - 수정 후 확정
  - 다시 제안 요청
  - 전부 거부
- Reasoning summary (advanced에서만 펼침, 일반 사용자에게는 한 줄 요약)

### Wireframe Requirements

- Main의 view로 표시 (modal 아님). 우측 Assistant tab(S19)이 함께 보이도록 한다.
- 제안된 항목은 카드 list 형태로 표시한다.
- 각 카드는 compact 모드와 inline 확장(form) 모드 두 가지를 갖는다.
- compact 모드에서 [수정] → 같은 자리에서 카드 확장.
- compact 모드에서 [제외] → 해당 카드 회색 처리 또는 제거.
- 화면 상단 컨텍스트 라인: "{컨테이너 이름}의 자식 구성 제안 (초안)".
- 화면 하단 sticky action bar: [모두 그대로 받기] / [수정 후 확정] / [다시 제안 요청] / [전부 거부].
- 제안은 데이터로 확정되기 전에는 캔버스에 "초안" 상태로만 표시된다.

### Inline Expand (Edit) Mode

카드의 [수정]을 누르면 그 자리에서 카드가 확장되어 form 모드가 된다. 다른 카드는 compact 유지.

inline 편집 가능 항목:

- **이름** (text input, required)
- **목표 / 설명** (textarea, 선택)
- **Agents (실행 순서)** — drag handle로 순서 변경
  - 각 row: 역할 이름 + 원본 (System.X@vN) + [원본+delta 편집] + [제거]
  - delta가 있을 때 row에 delta 요약 한 줄 표시
- **+ Catalog에서 Agent 추가** — dropdown picker (MVP)
- **실행 흐름** — Agent 순서 기반 자동 표시. 병렬/분기 명시는 P1 (MVP는 선형).
- **입력 자료 / 출력 자료 연결** (선택, 기본 비어 있음 — 확정 후 Task Detail에서 채울 수 있음)
- 카드 단위 액션: [완료] / [취소]

[원본+delta 편집]은 카드 안에서 호출되며 우측에 S17 Agent Instance Editor (drawer)를 슬라이드한다. S16 카드는 그대로 유지.

### Natural Language Edit (Assistant 연동)

우측 Assistant tab에서 자연어 수정 요청이 오면:

1. 시스템이 요청을 해석해 해당 카드/항목에 변경 적용.
2. S16 화면의 해당 항목이 즉시 갱신.
3. 변경된 항목에 **짧은 highlight pulse** (1.5초 정도 강조 후 페이드).
4. Assistant 응답 메시지에 변경 요약 한 줄 (예: "②번 Task 조사 Agent의 추가 지침에 '메이저 언론사 위주' 가 반영됐어요.").

자연어 요청이 모호하거나 적용 불가능하면 Assistant 응답으로 명확화 질문을 던지고 S16은 변경하지 않는다.

### High-Fidelity Requirements

- 제안 항목은 **"초안(draft)" 톤**으로 표시 — 대시 보더, 약간 옅은 배경.
- compact 모드 카드는 220px 정도의 high-density. 확장 모드는 padding 16-24px 의 form-friendly density.
- 항목 내부 Agent Instance chip은 원본(System.X@vN)과 delta marker(`*` 또는 점)를 함께 보여준다.
- 실행 흐름은 step list 또는 가벼운 다이어그램으로 표현한다.
- "수정 후 확정" 버튼은 사용자가 검토를 마쳤다는 명시적 액션이며, 항상 강조 표시된다.
- highlight pulse는 부드러운 background flash로 (모션 감도 고려 — `prefers-reduced-motion` 시 짧은 outline만).

### Example (Compact)

```txt
"주제 선정" Task의 자식 구성 제안 (초안)

[1] 주제 선정을 위한 인터뷰                                  [수정] [제외]
    Agents: ・인터뷰 (Interview@v0.1) ・조사 (Search@v0.2)
            ・검증 (Verify@v0.1)
    흐름:   인터뷰 → 조사 → 검증 → 결과 정리

[2] 소재 검색                                                [수정] [제외]
    Agents: ・조사* (Search@v0.2 +delta) ・리뷰 (Reviewer@v0.2)
    흐름:   조사 → 리뷰 → 결과 정리

[3] 최종 주제 선정                                           [수정] [제외]
    Agents: ・인터뷰 (Interview@v0.1)
    흐름:   인터뷰 → 결정 작성

──────────────────────────────────────────────────────────────────
[모두 그대로 받기] [수정 후 확정] [다시 제안 요청] [전부 거부]
```

### Example (Inline Expand)

```txt
[1] 편집 중                                            [완료] [취소]
─────────────────────────────────────────────────────────────────
이름:    [ 주제 선정을 위한 인터뷰                              ]
목표:    [ 사용자의 관심사를 인터뷰로 정리하고 후보를 좁힌다. ]

Agents (실행 순서):
  ⋮⋮ ① 인터뷰 (Interview@v0.1)        [원본+delta 편집] [제거]
  ⋮⋮ ② 조사   (Search@v0.2)           [원본+delta 편집] [제거]
  ⋮⋮ ③ 검증   (Verify@v0.1)           [원본+delta 편집] [제거]
  [+ Catalog에서 Agent 추가]

실행 흐름: 인터뷰 → 조사 → 검증 → 결과 정리
  ▸ 병렬/분기로 바꾸기 (P1)

입력 자료: (선택, 비어 있음)
출력 자료: (선택, 비어 있음)
```

## S17. Agent Instance Editor

### Purpose

Agent Instance의 **원본(versioned)** + **delta(add / replace / remove)** 를 확인하고 가볍게 편집한다.

### Entry Points

- **S16 카드의 [원본+delta 편집]** — Container Loop 제안 검토 중 Agent별 delta 편집
- **S06 Agent Assignment & Instance Panel** — 이미 확정된 Task의 Agent Instance 편집
- 진입 시 **side drawer**로 슬라이드. 호출한 화면(S16 카드 또는 S06 panel)은 그대로 유지되어 사용자가 검토/배정 컨텍스트를 잃지 않는다.

### Primary Content

- Base 원본 정보 (System catalog id + version)
- 원본 role summary (사용자 친화 설명)
- 적용된 delta
  - **Add** — 추가 지침 / 추가 도구 / 추가 출처 정책 등
  - **Replace** — 도구 교체 / 출력 형식 교체 등
  - **Remove** — 제외 항목
- 원본 버전 갱신 알림 (있을 때)
- 자식 Task로 자동 상속될 여부
- 사용 중인 Task 표시
- 적용/취소 actions

### Wireframe Requirements

- modal 또는 side drawer로 제공한다.
- 상단에 원본 정보가 명확히 표시된다.
- 본문은 add / replace / remove 세 섹션으로 분할된다.
- 각 delta 항목은 inline 편집이 가능한 form (선택지 + 자유 텍스트 혼합).
- 원본 갱신 알림이 있으면 "v0.3 비교" 액션을 제공한다.

### High-Fidelity Requirements

- delta 섹션은 시각적으로 구분된다 (옅은 배경 + 라벨).
- 사용자 친화 라벨로 표시: "추가 지침", "도구 교체", "제외 항목" — 내부 키워드(add/replace/remove)는 보조 텍스트로만.
- 도구 교체는 사용 가능한 도구 목록에서 선택. (MVP에서는 사전 정의된 도구 카탈로그 기준.)
- "사용자 신규 원본 등록"은 P2 placeholder로 buttom에 둔다 — "새 에이전트 만들기는 다음 버전에서 제공됩니다."
- 자식 Task에 자동 상속되는 항목은 명시된다 ("이 변경은 자식 Task에 자동 적용됩니다").

### Example

```txt
Agent Instance — 조사 에이전트

Base: System.SearchAgent @ v0.2
Role: 사용자 질문에 대한 자료 조사 담당

추가 지침:
  · 검색 출처 — 메이저 언론사 위주

도구 교체:
  · search → naver-news-mcp (대신 default search 사용 안 함)

제외 항목:
  · (없음)

자식 Task 자동 상속: 활성

[적용] [취소]   |   원본 v0.3 가능 [비교 보기]
```

## S18. Result View

### Purpose

Task Execution이 만든 **Result**(작업 요약 + 자료 변경 changelog + 신규 산출물 + 선택적 결정)를 사용자가 확인하고 확정해 Task를 완료한다.

### Primary Content

- Result summary (사람이 읽을 한두 단락)
- **자료 변경 목록 (changelog)**
  - target (knowledge item / file)
  - operation (create / update / append / delete)
  - diff 또는 내용 요약
- 신규 산출물 목록 (artifact 링크)
- (선택) 명시적 결정 텍스트
- 반영 대상 자료 (Project Knowledge에 어떻게 반영될지 미리 보기)
- Memory 후보 (Project / User memory)
- Source Execution 메타 (어떤 Execution / 언제 / 어떤 Agent Instance / 어떤 입력 자료)
- Action
  - 확정 (Task completed)
  - 항목별 부분 승인
  - 거부 (Result 폐기 또는 재실행)

### Wireframe Requirements

- 우측 panel의 `Result` tab 또는 별도 detail page로 표현한다.
- changelog는 자료별 row로 표시하고 operation badge를 둔다.
- diff view는 P1 — MVP에서는 변경 요약 텍스트로 충분.
- 신규 산출물은 클릭 시 S10 Artifact Viewer로 진입한다.
- "확정" 액션은 명시적이며 강조된다 — 사용자 확정 전에는 Task가 completed로 전환되지 않는다.

### High-Fidelity Requirements

- 작업 요약은 본문 도큐먼트 톤으로 표시한다 (15-16px reading).
- changelog row는 compact list로 표시한다 (12-13px dense list).
- operation별 시각 구분:
  - create — soft green badge
  - update — soft blue badge
  - append — soft cyan badge
  - delete — soft red badge
- 명시적 결정은 callout box로 시각적으로 강조한다.
- 사용자가 확정하지 않은 Result는 "확정 대기" 톤으로 표시된다.

### Example

```txt
Task: "최종 주제 선정" — Execution #1 완료

작업 요약:
인터뷰 결과와 사례 조사를 종합해 도서의 주제를 결정했습니다.
시대적 관심사(AI 도입과 직장인 변화)와 사용자 의도(개인 경험 기반 에세이)를
모두 반영할 수 있는 후보를 추렸으며, 그중 가장 구체적이고 독자 공감대가 넓은
"AI 시대에 적응하기 위한 직장인 생존기"를 최종 주제로 채택했습니다.

자료 변경:
  [update] knowledge/topic.md — 주제 후보 3개 정리 후 최종 결정 추가
  [create] knowledge/decisions/topic-decision.md — 결정 근거와 폐기 후보 기록

결정:
  주제 — "AI 시대에 적응하기 위한 직장인 생존기"

Memory 후보:
  · Project Memory (자동) — "이 프로젝트의 주제는 ..."
  · User Memory (승인 필요) — "사용자는 주제 선정 시 시대성과 개인 경험의 교집합을 우선한다."

[확정 (Task 완료)] [부분 승인] [거부]
```

## S19. Project Architect Assistant

### Purpose

Container Loop의 **의도 수집과 자연어 수정**을 담당하는 대화형 인터페이스. 사용자가 자연어로 의도/수정을 던지면 시스템이 명확화 질문이나 즉시 적용으로 응답한다. S16 Proposal Review와 함께 동작 — Assistant는 의도와 수정 채널, S16은 정형화된 제안의 single source of truth.

### Location

- 우측 Right Panel의 `Assistant` tab.
- Container Loop이 진행 중이거나 진행 가능한 컨텍스트(빈 컨테이너 / 자식 제안 가능 Task)에서 default open.
- 그 외에는 사용자가 명시적으로 열 때 활성.

### Primary Content

- 페르소나 표시 — "Project Architect" + 컨텍스트(현재 Phase / Task)
- 대화 메시지 영역 (사용자 ↔ 시스템)
- 시스템 진행 중 표시 (예: "Agent 구성을 검토하는 중...")
- 의도 입력 영역 (textarea + 전송)
- 대화 안의 anchor link (S16의 카드/항목을 가리킴)

### Persona

- **Project Architect** — Task definition, Agent 구성, 실행 흐름을 짜는 데 특화된 어시스턴트 역할.
- 일반 대화봇이 아님. Container Loop 의뢰 처리에 집중되어 있음을 카피로 명확히 한다.
- 제품 컨텍스트(Project / Phase / 현재 Task / 자료)를 기본 인지하며 매번 설명할 필요가 없다.

### Flow

```txt
1. 의도 수집
   사용자: 자연어 의도 입력
   시스템: (a) 명확화 질문 1~3개 (모호한 경우) 또는 (b) 바로 제안 생성

2. 제안 생성 통지
   시스템 메시지:
     "n개의 자식 Task를 제안했어요. 왼쪽에서 검토하세요."
     - 핵심 요약 1~3줄
   Main → S16 자동 표시

3. 자연어 수정
   사용자: "②번 Task의 조사 Agent에 검색 출처 — 메이저 언론사 위주 추가해줘."
   시스템:
     - S16의 해당 항목 즉시 갱신 + highlight pulse
     - 응답: "적용했어요. ②번 Task 조사 Agent의 추가 지침에 'X' 가 반영됐어요."

4. 확정 후 종료
   사용자가 S16에서 [수정 후 확정] / [모두 그대로 받기] 시
   시스템: "확정했어요. 캔버스에서 확인하세요."
   세션 archived.
```

### Wireframe Requirements

- panel 내부에서 message list + bottom input의 단순 chat 레이아웃.
- 메시지 영역은 panel 내부 scroll. 최신 메시지가 하단 고정.
- 사용자 / 시스템 메시지는 가벼운 시각 구분 (강한 채팅 bubble은 피한다 — 가벼운 흐름 톤).
- 시스템 진행 중일 때 inline status indicator (예: spinner + 한 줄 설명).
- 메시지 안의 anchor (예: "②번 Task")는 클릭 시 S16의 해당 카드로 scroll/highlight.
- 의도 입력 영역은 textarea (Enter = 줄바꿈, Shift+Enter 또는 Send button = 전송 — MVP에서는 단순 Enter=전송도 허용).

### High-Fidelity Requirements

- panel 폭은 Right Panel 기준 (360-420px).
- typography는 본문 14px, 메시지 timestamp 12px.
- 시스템 메시지 안의 핵심 요약 1~3줄은 list 형태로 가독성 확보.
- 진행 중 상태는 subtle progress (pulsing dot 또는 짧은 progress bar) — sparkle/요란한 모션은 피한다.
- 대화 메시지가 길어질 때 collapse/접기 가능 (advanced).

### MVP 제약

- 대화 세션은 **컨테이너(Task) 단위**로 분리. 한 Task의 Container Loop 의뢰가 끝나면 세션 archived.
- 멀티 세션 동시 진행은 MVP 제외 (한 번에 한 컨테이너의 의뢰).
- 자연어 수정 처리 범위: S16에서 클릭으로 가능한 모든 편집 + Agent Instance delta 까지. 그 외 동작은 거부 또는 "캔버스에서 직접 해주세요" 응답.
- 일반 채팅(프로젝트 무관 잡담, deep research)은 MVP 범위 외. Assistant는 "Container Loop 의뢰 처리에 집중되어 있습니다" 정도로 응답.

### Example

```txt
Project Architect  ·  Task: 주제 선정
──────────────────────────────────────

You:
  책의 주제를 결정하고 싶어요.
  AI와 직장인 관련.

Architect:
  좋아요. 다음과 같이 자식 Task 3개를 제안했어요.
  왼쪽에서 검토하세요.
    · ①번: 인터뷰로 사용자 의도 정리
    · ②번: 사례 조사 + 검토
    · ③번: 최종 주제 선정

You:
  2번 Task 조사 Agent에 "검색 출처: 메이저
  언론사 위주" 추가해줘.

Architect:
  적용했어요. ②번 Task 조사 Agent의 추가
  지침에 '검색 출처 — 메이저 언론사 위주'
  가 반영됐어요.

  다른 수정 있나요?
──────────────────────────────────────
[                                    ]
[ 메시지 입력                         ]
[                                    ]
                            [전송]
```

## 9. 핵심 컴포넌트

### 9.1 Project List Item

정보:

- Project title
- Project type
- Status
- Waiting count (proposal + result + memory + sync)
- Sync warning
- Last updated
- Favorite indicator

상태:

- selected
- active
- proposal_pending
- waiting_user
- waiting_approval
- sync_warning
- completed
- archived

### 9.2 Template Card

정보:

- Template name
- Short description
- Knowledge schema summary
- Phase structure summary (stepper)
- Initial task examples
- Agent count
- Artifact types

상태:

- default
- hover
- selected
- disabled

### 9.3 Phase Node

정보:

- Phase title
- Status (in_progress / done / not_started)
- Phase progress (task 완료 카운트)
- Expand/collapse 상태
- Proposal pending count
- Approval pending count
- Sync warning

상태:

- collapsed
- expanded
- selected
- in_progress
- done
- has_proposal
- has_approval

### 9.4 Task Node

정보:

- Task title
- Status
- Short objective
- Assigned Agent Instance chips (delta marker 포함)
- Input/output count
- Children count (재귀)
- Approval / proposal marker
- Sync warning

상태:

- default
- selected
- hover
- not_started
- proposal_pending
- ready
- running
- waiting_user_input
- waiting_approval
- blocked
- completed
- has_children
- sync_warning

### 9.5 Agent Instance Chip

정보:

- Role name
- Base (System.X@vN) — chip 안에 작게 또는 tooltip
- Delta marker (delta가 있을 때 작은 점 또는 별표)
- Source origin (template default / proposal / user added)
- Execution order

상태:

- assigned
- available
- disabled
- with_delta
- version_update_available

### 9.6 Agent Flow Step

(기존 9.5 Linear Step Row를 대체 — DAG의 사용자 친화 표현 단위)

정보:

- Step name (사용자 친화 — 예: "조사", "비평")
- Agent Instance ref
- Status
- Input refs
- Output refs
- Summary

상태:

- pending
- running
- blocked
- completed
- failed
- skipped

병렬 또는 분기 step은 시각적으로 묶어 표현한다 (예: 두 step을 같은 stage에 나란히).

### 9.7 Knowledge Item Row

정보:

- Knowledge title
- Type
- Status
- Related Tasks
- Last updated (Result ref)
- Sync state
- Source path

상태:

- clean
- editing
- external_changed
- reindexing
- conflict_possible
- reindex_failed

### 9.8 Proposal Card

(신규 — Container Loop 산출물 표시 단위. S16에서 사용.)

#### Compact 모드

정보:

- Proposed node title (Task)
- Proposed Agent Instance chip 목록 (delta marker 포함)
- Proposed agent flow 한 줄 요약
- Reason hint (advanced)
- Per-item actions: [수정] / [제외]

#### Expand (Edit) 모드 — 카드 inline 확장

정보:

- 이름 input (text)
- 목표 / 설명 textarea (선택)
- Agents list (실행 순서) + drag handle + [원본+delta 편집] / [제거]
- + Catalog에서 Agent 추가 (dropdown picker)
- 실행 흐름 자동 표시 (Agent 순서 기반, MVP는 선형)
- 입출력 자료 연결 (선택, 비어 있음 default)
- 카드 액션: [완료] / [취소]

전환은 같은 자리에서 height 변화. 다른 카드는 compact 유지.

#### 상태

- draft
- editing (inline expand)
- accepted
- rejected
- modified (자연어 또는 클릭 수정 후)
- highlight_pulse (자연어 수정 직후 짧은 시각 강조)

시각 톤: "초안(draft)" — dashed border, 옅은 배경. 확정 시 정식 톤(solid border)으로 전환.

### 9.8.1 Inline Edit Form (Proposal Card용)

(신규 — Proposal Card의 expand 모드를 구성하는 form 블록. 다른 곳에서 재사용 가능.)

특징:

- input, textarea, drag-reorderable list, dropdown picker, optional sections (입출력 자료) 의 조합
- 카드 안에 자연스럽게 fit. floating modal 톤 아님.
- 펼침/접힘 transition 160-220ms.

### 9.8.2 Assistant Conversation Block

(신규 — S19 Project Architect Assistant 의 메시지 영역과 입력 영역.)

정보:

- Persona header (페르소나 이름 + 현재 컨텍스트 — Phase / Task)
- Message list (user / system 구분)
- Inline status indicator (시스템 처리 중일 때)
- Anchor link (메시지 안에서 S16 항목을 가리킴, 클릭 시 scroll/highlight)
- Input area (textarea + 전송)

상태:

- idle
- collecting (의도 수렴 중)
- generating (제안 생성 중)
- editing (자연어 수정 처리 중)
- finished (확정 후 archived)

시각 톤: 가벼운 흐름. 강한 채팅 bubble은 피한다.

### 9.9 Agent Instance Detail Block

(신규 — S17과 panel 양쪽에서 사용)

정보:

- Base catalog id + version
- Role summary
- Add list
- Replace list
- Remove list
- Version update notice
- Source origin

### 9.10 Approval Card

정보:

- Approval type (proposal / result / memory / sync / file write 등)
- Impact level
- Proposed action
- Reason
- Source refs (Execution / Result / Task)
- Alternatives

Actions:

- Approve
- Approve selected items (Result 부분 승인)
- Save to project only
- Reload
- Keep current edit
- Compare
- Reject

### 9.11 Result Card / Changelog Item

(신규 — Result View 와 Project Home / Recent Result 양쪽에서 사용)

Result Card 정보:

- Result summary (요약 텍스트)
- Source Execution
- Changelog items (요약)
- New artifacts count
- Decision (있을 때)
- Confirmation state (확정 / 대기)

Changelog Item 정보:

- target (knowledge item / file)
- operation (create / update / append / delete)
- short summary or diff snippet

상태:

- proposed (확정 대기)
- confirmed
- partially_confirmed
- rejected

### 9.12 Artifact Link / Artifact Card

정보:

- Artifact title
- Type
- Status
- Version
- Created by Task / Execution / Result ref
- Source count
- Applied target

Artifact types:

- Project brief
- Book outline
- Chapter draft
- Critique report
- Revision draft
- Plot outline
- Scene draft
- Implementation check
- Review report
- Debugging report
- Release note
- Completion report

### 9.13 Context Panel Tabs

Tabs:

- Detail
- Agents
- Knowledge
- Run
- Result
- History

규칙:

- tab label은 짧게 유지한다.
- badge count를 사용할 수 있다.
- panel이 좁아질 때 icon-only mode를 지원한다.
- 현재 tab은 text, border, background를 함께 사용해 구분한다.

## 10. 상태와 빈 화면

### 10.1 Loading States

- 프로젝트 생성 중
- 템플릿 적용 중
- 자료 인덱싱 중
- Container Loop 제안 생성 중
- Task Execution 중
- 산출물 생성 중
- Result 정리 중
- 프로젝트 자료 업데이트 중
- memory update 중

Loading UI 원칙:

- spinner만 보여주지 않는다.
- 현재 수행 중인 업무 단계와 예상 output을 짧게 표시한다.
- 진행 중인 Agent Instance와 사용 자료를 함께 표시한다.

Example:

```txt
"주제 선정" Task의 자식 구성을 제안하는 중
프로젝트 맥락과 의도를 바탕으로 인터뷰 / 조사 / 검증 단계로 나눠 봅니다.
```

### 10.2 Empty States

프로젝트 없음:

- 새 프로젝트 생성 CTA
- starter template 3개

Phase 없음:

- Phase 추가 CTA
- 템플릿 기본 Phase 다시 불러오기 action

Task 없음 (Phase 안):

- Task 추가 CTA
- Container Loop 제안 받기 CTA

Agent 없음 (Task 안):

- "이 Task에 배정된 Agent가 없습니다"
- Container Loop 제안 받기 CTA
- Catalog에서 직접 추가 CTA
- 새 에이전트 만들기 placeholder (P2)

Result 없음:

- "이 Task는 아직 실행되지 않았습니다"
- 실행 시작 CTA

자료 없음:

- 템플릿 기본 자료 생성 CTA
- 초기 자료 첨부 CTA

memory 없음:

- "Task를 실행하면 Result로부터 프로젝트 메모리가 여기에 축적됩니다"

### 10.3 Error States

- 프로젝트 생성 실패
- 템플릿 적용 실패
- 파일 파싱 실패
- 재인덱싱 실패
- Container Loop 제안 생성 실패
- Task Execution 실패
- 산출물 생성 실패
- Result 정리 실패
- memory 저장 실패

Error UI 원칙:

- 실패 원인을 사람이 이해할 수 있게 설명한다.
- 다시 시도, 건너뛰기, 사용자에게 질문하기 등 복구 action을 제공한다.
- 기술 로그는 일반 사용자에게 먼저 보여주지 않는다.

### 10.4 Waiting States

사용자 답변 대기:

- 필요한 질문을 명확히 표시한다.
- 답변 입력 field를 가까이 둔다.

Container Loop 제안 검토 대기:

- 제안 카드가 "초안" 톤으로 표시된다.
- "검토 시작" action 제공.

Result 확정 대기:

- Result 요약 + changelog 미리 보기를 inline으로 표시.
- "확정" 또는 "검토 후 확정" action 제공.

승인 대기:

- 승인 대상과 영향 범위를 표시한다.
- 위험도와 대안을 표시한다.

파일 충돌 대기:

- 파일명, 수정 시각, 관련 자료, 가능한 action을 표시한다.
- 자동 덮어쓰기를 하지 않는다.

## 11. High-Fidelity Visual Direction

### 11.1 Tone

시각 톤:

- 조용한 개인 생산성 앱
- 문서와 흐름 중심
- 창작 프로젝트와 개발 프로젝트를 모두 담을 수 있는 중립성
- 정보 밀도는 높지만 복잡해 보이지 않음
- Agent가 도구가 아니라 역할 단위로 읽힘
- Container Loop의 제안은 "초안(draft)" 톤, 확정된 항목은 "정식" 톤으로 명확히 구분
- Result는 changelog 톤으로 표현되어 변경의 양과 성격이 한눈에 읽힘

피해야 할 것:

- 마케팅 hero layout
- 큰 일러스트 중심 화면
- 장식용 gradient blob
- 카드 안에 카드가 반복되는 구조
- 채팅 bubble 중심 화면
- 자동화 builder처럼 과도하게 복잡한 node graph
- 지나치게 어두운 dashboard
- 한 가지 색상 계열만 반복하는 palette

### 11.2 Layout Density

- 정보 밀도는 높게 유지한다.
- section 간 간격은 16-24px 범위로 둔다.
- 반복 list item 높이는 48-76px 범위가 적합하다.
- Phase 노드는 펼침 상태에서 충분한 내부 패딩(16-24px).
- Task 노드는 고정 폭과 안정적인 내부 grid를 사용한다.
- 주요 panel은 명확히 나누되 floating card를 남발하지 않는다.
- page section은 full-width band 또는 unframed layout로 구성한다.
- 버튼과 chip은 텍스트 길이 때문에 layout을 밀어내지 않아야 한다.

### 11.3 Typography

권장:

- System font stack
- Body: 14px
- Secondary text: 12-13px
- Section title: 13-15px semibold
- Page title: 20-24px
- Dense table/list: 12-13px
- Document reading area (Result summary 포함): 15-16px

규칙:

- viewport width에 따라 font-size를 scale하지 않는다.
- letter spacing은 0을 기본으로 한다.
- button text가 넘치지 않도록 min-width와 ellipsis를 사용한다.
- 캔버스 노드 안의 긴 task명은 1-2줄 clamp를 사용한다.

### 11.4 Color Tokens

권장 light theme token:

```txt
Background: #F6F7F8
Surface: #FFFFFF
Surface Subtle: #F1F3F5
Surface Warm: #FBFAF7
Border: #DDE1E6
Border Strong: #C6CCD4
Border Draft: #C6CCD4 (dashed)
Text Primary: #20242A
Text Secondary: #606975
Text Muted: #8A94A3

Accent: #2563EB
Accent Soft: #E8F0FF
Accent Strong: #1D4ED8

Creative Accent: #7C3AED
Build Accent: #0F766E
Publishing Accent: #B45309

Success: #2F8A5B
Success Soft: #E7F5EE
Warning: #B7791F
Warning Soft: #FFF7E6
Error: #C2413B
Error Soft: #FDECEC
Info: #2563EB
Info Soft: #E8F0FF
```

Changelog operation 색상:

```txt
Create badge:  Success Soft + Text Success
Update badge:  Info Soft + Text Info
Append badge:  #DCEEF7 + Text #0E7490
Delete badge:  Error Soft + Text Error
```

사용 원칙:

- 기본 UI는 neutral 중심으로 구성한다.
- 프로젝트 유형 색상은 작은 badge, icon, selected accent 정도에만 사용한다.
- 상태 색상은 텍스트/아이콘/label과 함께 사용한다.
- 전체 화면이 하나의 색상 계열로 읽히지 않게 한다.
- Container Loop 제안은 dashed border + 옅은 배경으로 확정 항목과 구분한다.

### 11.5 Icons

권장:

- lucide icon 계열 사용
- 프로젝트 유형, Phase 상태, Task 상태, sync 상태, 승인 상태에 icon을 사용
- 버튼은 가능하면 icon 또는 icon+text 조합 사용

예:

- BookOpen: 도서 출판
- Feather 또는 PenLine: 소설 쓰기
- Code2: 개인 코딩 프로젝트
- Layers: Phase
- ListTree: 재귀 Task
- GitBranch 또는 Workflow: Agent 실행 흐름
- Bot: Agent
- Sparkles: Container Loop 제안
- FileText: 자료/산출물
- FileDiff: Result changelog
- AlertTriangle: 충돌/주의
- CheckCircle: 완료
- Clock: 대기

### 11.6 Motion

- 캔버스 zoom/pan은 부드럽지만 과하지 않게 한다.
- panel open/close는 160-220ms 범위의 짧은 transition을 사용한다.
- Phase 펼침/접힘은 160-220ms의 height transition.
- running 상태는 과도한 animation보다 subtle progress를 우선한다.
- Container Loop 생성 중 상태는 subtle pulsing 또는 progress, sparkle 형태는 피한다 (요란하지 않게).
- `prefers-reduced-motion`을 존중한다.

## 12. Prototype Content Requirements

Prototype은 실제 제품 흐름을 설명할 수 있는 구체적인 예시 데이터를 사용한다.

### 12.1 Example Projects

도서 출판:

- 프로젝트명: 개인 에세이 출판
- 목표: 일과 창작을 병행하는 경험을 바탕으로 에세이 초고를 완성한다.
- 현재 상태: Phase "기획 정리" — Task "주제 선정" 진행 중 (자식 Task 3개 중 2개 완료)

소설 쓰기:

- 프로젝트명: 도시 판타지 중편
- 목표: 세계관과 인물 설정을 고정하고 1막 장면 초안을 작성한다.
- 현재 상태: Phase "플롯 설계" — Task "플롯 점검" 제안 대기

개인 코딩:

- 프로젝트명: 로컬 노트 자동 정리 앱
- 목표: Markdown 노트를 태그와 요약 기준으로 정리하는 desktop utility를 만든다.
- 현재 상태: Phase "마일스톤 구현" — Task "마일스톤 1 구현 점검" 실행 중

### 12.2 Example Phases & Tasks

도서 출판 — Phase "기획 정리"의 Task와 자식 Task 예:

```
Phase: 기획 정리
  Task: 주제 선정
    └ 자식 Task: 주제 선정을 위한 인터뷰   [completed]
    └ 자식 Task: 소재 검색                 [completed]
    └ 자식 Task: 최종 주제 선정            [running]
  Task: 글의 흐름 정하기                   [proposal_pending]
```

개인 코딩 — Phase "마일스톤 구현"의 Task:

- 마일스톤 1 구현
- 마일스톤 1 구현 점검
- 마일스톤 1 리뷰
- 마일스톤 1 디버깅

### 12.3 Example Agents (System Catalog 일부)

- 글 작성 에이전트 (System.Writer@v0.3)
- 비평 에이전트 (System.Critic@v0.2)
- 퇴고 에이전트 (System.Editor@v0.3)
- 인터뷰 에이전트 (System.Interview@v0.1)
- 조사 에이전트 (System.Search@v0.2)
- 검증 에이전트 (System.Verify@v0.1)
- 리뷰 에이전트 (System.Reviewer@v0.2)
- 플롯 설계 에이전트 (System.Plot@v0.1)
- 장면 작성 에이전트 (System.Scene@v0.1)
- 캐릭터 점검 에이전트 (System.Character@v0.1)
- 문체 퇴고 에이전트 (System.Style@v0.1)
- 코딩 에이전트 (System.Coder@v0.3)
- 디버깅 에이전트 (System.Debugger@v0.2)

### 12.4 Example Agent Instance with Delta

```
Task: "소재 검색"
Instance: 조사 에이전트
  Base: System.Search@v0.2
  Add:
    - 검색 출처 지침: 메이저 언론사 위주
  Replace:
    - tool.search: naver-news-mcp
  Remove: (없음)
```

### 12.5 Example Container Loop Proposal

```
Container: "주제 선정" Task (자식 Task 제안)
Proposed tasks:
  - 주제 선정을 위한 인터뷰
      agents: [Interview, Search, Verify]
      flow: 인터뷰 → 조사 → 검증 → 결과 정리
  - 소재 검색
      agents: [Search (+delta: 메이저 언론사 위주), Reviewer]
      flow: 조사 → 리뷰 → 결과 정리
  - 최종 주제 선정
      agents: [Interview]
      flow: 인터뷰 → 결정 작성
```

### 12.6 Example Result

```
Task: 최종 주제 선정 — Execution #1 (2026-05-26)
Summary: "조사·인터뷰 결과를 종합해 도서 주제로 'AI 시대에 적응하기 위한 직장인 생존기' 선택"
Changes:
  - update knowledge/topic.md
  - create knowledge/decisions/topic-decision.md
Decision: "AI 시대에 적응하기 위한 직장인 생존기"
Memory candidates:
  - project: "주제 결정"
  - user: "주제 선정 시 시대성과 개인 경험의 교집합을 선호"
```

### 12.7 Example Approval Items

- Container Loop 제안 검토 — "주제 선정" Task의 자식 구성 3개
- Result 확정 — "최종 주제 선정" Task의 Result
- 사용자 전역 메모리 저장 제안
- 1장 초안 자료 반영 승인
- 외부에서 변경된 `chapter-01.md` 충돌 처리
- 마일스톤 구현 점검 결과를 `milestones/m1.md`에 반영 승인

## 13. Prototype Interaction Requirements

클릭 가능한 high-fidelity prototype은 다음 상호작용을 최소 지원한다.

- 프로젝트 선택 시 Main Workspace와 Right Panel 갱신
- 새 프로젝트 버튼 클릭 시 Project Create 화면 표시
- 템플릿 선택 시 preview 갱신 (Phase 구성 포함)
- 프로젝트 생성 후 Project Home으로 이동
- Home/Canvas/Knowledge/Artifacts/Memory view tab 전환
- 캔버스에서 Phase 펼침/접힘
- Phase 추가 form 트리거 (단순 modal 또는 inline)
- 캔버스 Task 선택 시 Right Panel의 Task Detail 갱신
- 재귀 자식 Task 진입 (Task Detail 또는 nested view)
- Task Detail의 Detail/Agents/Knowledge/Run/Result/History/Assistant tab 전환
- Task 추가 두 진입점: "직접 추가" (form) / "구성 제안 받기" (Container Loop)
- **"구성 제안 받기"** 클릭 → Right Panel Assistant tab(S19) 활성 + 의도 입력 영역에 포커스
- **Assistant tab** 에서 의도 입력 → mock 명확화 질문 1-2회 → mock 제안 생성 → Main이 S16 Proposal Review로 전환
- **S16 카드** [수정] 클릭 → 카드 inline 확장 (form 모드) — 다른 카드는 compact 유지
- **S16 카드** [제외] 클릭 → 해당 카드 회색 처리/제거
- **S16 카드 안의** [원본+delta 편집] 클릭 → S17 Agent Instance Editor (drawer slide-in)
- **S17** 에서 delta 편집 + [적용] → drawer 닫힘 + S16 카드의 Agent row 갱신 (highlight pulse)
- **Assistant tab** 에서 자연어 수정 요청 (mock) → S16 해당 항목 즉시 갱신 + highlight pulse + Assistant 응답에 변경 요약
- **S16** 의 [수정 후 확정] / [모두 그대로 받기] 클릭 → proposal → 정식 Task로 캔버스 반영, Assistant 메시지 "확정했어요" + 세션 종료
- Agent Assignment에서 Agent Instance 추가/제거
- Agent Instance Editor (S17) 진입 (S06에서도 동일하게 drawer)
- Run 버튼 클릭 시 Task Execution View 표시 (running state)
- running state에서 completed로 전환하는 demo action → Result View (S18) 표시
- Result View에서 "확정" 액션 → Task completed로 전환
- Approval Inbox에서 승인/거부/프로젝트에만 저장 액션 처리
- Knowledge View에서 자료 선택 시 content와 metadata 갱신
- File Sync warning 클릭 시 conflict detail 표시
- 우측 panel collapse/expand

Prototype에서 실제 AI 실행은 필요하지 않다. 단, state transition은 사용자가 제품 흐름을 이해할 정도로 동작해야 한다.

## 14. 접근성 요구

- 모든 interactive element는 keyboard focus가 가능해야 한다.
- focus-visible 상태를 제거하지 않는다.
- icon-only button에는 accessible name과 tooltip이 필요하다.
- status는 색상만으로 구분하지 않는다.
- 텍스트 대비는 WCAG AA 기준을 맞춘다.
- Phase 펼침/접힘은 keyboard로 토글 가능해야 한다.
- 캔버스 노드(Phase / Task)는 keyboard selection에 대응할 수 있어야 한다.
- panel과 modal은 Escape로 닫을 수 있어야 한다.
- running/loading 상태와 Container Loop 진행 상태는 screen reader가 읽을 수 있는 live region을 고려한다.
- changelog operation badge는 텍스트도 함께 제공한다.
- 긴 Task명, 프로젝트명, 파일명은 ellipsis와 tooltip을 함께 사용한다.

## 15. Quality Gate

High-fidelity prototype 완료 전 확인할 항목:

- 1440 x 900에서 주요 화면이 겹치지 않는다.
- 1280 x 800에서 우측 panel collapse 또는 layout 전환이 정상이다.
- 1024 x 768에서 좌측 sidebar compact mode가 가능하다.
- 캔버스 Phase / Task 노드 텍스트와 Agent Instance chip이 노드 밖으로 넘치지 않는다.
- 버튼 텍스트가 줄바꿈으로 깨지지 않는다.
- 상태 badge가 색상만으로 의미를 전달하지 않는다.
- Container Loop 제안이 확정 항목과 시각적으로 명확히 구분된다.
- S16 카드의 compact 모드 ↔ inline expand 모드 전환이 부드럽고 다른 카드를 흔들지 않는다.
- S17 Agent Instance Editor drawer가 S16 카드를 가리지 않고 동시에 보인다.
- Assistant tab과 S16의 자연어 수정 연동이 mock 시나리오에서 자연스럽게 동작한다 (highlight pulse + Assistant 응답).
- Agent Instance의 base + delta가 한눈에 읽힌다.
- Result의 changelog가 변경 종류별로 명확히 구분된다.
- 프로젝트 생성 흐름이 3분 안에 이해 가능하다.
- 캔버스에서 Phase 흐름과 Task별 참여 Agent가 5초 안에 파악된다.
- Container Loop 의뢰 흐름 (의도 입력 → 제안 → 검토 → 확정) 이 첫 사용자에게도 이해된다.
- Knowledge View가 단순 파일 트리가 아니라 작업 자료 구조로 보인다.
- 파일 충돌 상태가 어디서 발생했고 무엇을 해야 하는지 명확하다.
- Approval Inbox의 승인 대상(제안 / Result / Memory / Sync)이 종류별로 구분된다.
- 콘솔 에러가 없다.

## 16. MVP Prototype Success Criteria

프로토타입이 성공했다고 판단할 수 있는 기준:

- 사용자가 세 템플릿이 동등한 프로젝트 시작점임을 이해한다.
- 사용자가 템플릿 선택 후 어떤 자료/Phase/Task/Agent가 생성되는지 이해한다.
- 사용자가 캔버스에서 Phase 단위 흐름과 Task 단위 실행을 함께 설명할 수 있다.
- 사용자가 Container Loop 제안을 받아 검토하고 그대로 받기 / 수정 / 거부를 자연스럽게 사용한다.
- 사용자가 Task별 참여 Agent Instance를 확인하고 변경할 수 있다.
- 사용자가 Agent Instance의 원본 + delta를 이해하고 가벼운 delta를 적용할 수 있다.
- 사용자가 Task에 재귀 자식 Task가 있다는 것을 캔버스에서 인지하고 자식 화면으로 진입할 수 있다.
- 사용자가 Task 상세에서 실행 전 필요한 자료, 단계, Agent 흐름을 확인할 수 있다.
- 사용자가 Task를 실행하고 Result(작업 요약 + changelog + 결정)를 확인 후 확정한다.
- 사용자가 Result가 어떤 프로젝트 자료에 반영되는지 이해한다.
- 사용자가 Knowledge View에서 프로젝트 유형별 자료 구조를 구분한다.
- 사용자가 파일 변경/충돌 상태를 보고 다음 action을 선택할 수 있다.
- 사용자가 승인 대기 항목에서 제안 / Result / Memory / Sync를 구분하고 처리한다.

## 17. 열린 질문

현재 남은 주요 열린 질문은 다음과 같다.

- 첫 high-fidelity prototype의 primary scenario를 도서 출판으로 둘지, 개인 코딩 프로젝트로 둘지.
- 캔버스에서 Phase를 항상 펼쳐 두는 default를 둘지, 사용자가 명시적으로 펼치게 할지.
- Phase 간 연결을 stage column 구조로 갈지, 좌우/상하 linear graph 구조로 갈지.
- Task 노드 안에 입력/출력 자료를 얼마나 노출할지.
- Agent Instance chip의 delta 표시 방식 — 작은 점 / 별표 / 변경 카운트 중 어느 것이 가장 직관적인지.
- Container Loop 제안의 reasoning summary를 일반 사용자에게 어디까지 노출할지.
- Container Loop Assistant 대화 세션의 시각적 archived 처리 (Task 단위 분리 / 이전 세션 복귀 가능 여부).
- Assistant tab의 default open 정책 — 매번 열어둘지, 의뢰 가능한 컨텍스트에서만 열지.
- 자연어 수정 시 S16 highlight pulse의 강도와 지속 시간.
- Result View의 changelog에서 inline diff view를 MVP에 포함할지, P1로 둘지.
- Result 확정의 "부분 승인" 입자 — 자료별 / changelog 항목별 / Decision 단독.
- 재귀 자식 Task 노출 — UI 기본 2단계 외 3단계 이상을 어떤 진입 패턴(breadcrumb / drill-down / tree)으로 노출할지.
- Knowledge View는 tree+document layout으로 갈지, type별 board layout으로 갈지.
- 파일 충돌 처리에서 diff view를 실제로 보여줄지, summary action만 보여줄지.
- Project Home과 Phase + Task Canvas를 별도 tab으로 둘지, Home 안에 compact canvas preview를 둘지.
- prototype에서 세 템플릿을 모두 같은 깊이로 구현할지, 하나는 깊게 두고 나머지는 비교 가능한 수준으로 둘지.
