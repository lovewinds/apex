# Wireframe & High-Fidelity PRD

## 1. 문서 목적

이 문서는 AI 개인 프로젝트 워크스페이스 MVP의 와이어프레임과 high-fidelity UI prototype을 만들기 위한 제품/UX 명세다.

앞선 문서에서 정의한 프로젝트 방향과 MVP 제품 정의를 화면 설계로 연결한다. 이 문서는 디자이너, 프론트엔드 개발자, 또는 UI 생성 에이전트가 다음 산출물을 만들 때 기준으로 사용한다.

- Desktop app 와이어프레임
- High-fidelity 주요 화면
- 클릭 가능한 prototype
- 컴포넌트 구조 초안
- 화면별 상태, 빈 상태, 실행 상태, 충돌 상태 설계

이 문서의 목표는 랜딩 페이지가 아니라 실제 사용자가 개인 프로젝트를 만들고, 템플릿을 선택하고, 태스크 캔버스에서 흐름과 에이전트를 조율하고, 태스크를 실행하고, 결과를 프로젝트 지식으로 반영하는 제품 화면을 만드는 것이다.

## 2. 제품 요약

제품 핵심 문장:

> 템플릿으로 개인 프로젝트를 시작하고, 캔버스에서 태스크와 에이전트를 조율하며, 실행 결과를 프로젝트 지식으로 누적하는 local-first AI 개인 프로젝트 워크스페이스.

제품은 Electron 기반 desktop app이다. 주요 사용자는 도서 출판, 소설 쓰기, 개인 코딩 프로젝트 같은 장기 개인 프로젝트를 여러 개 진행하는 개인 창작자이자 지식근로자다.

핵심 차별화:

- Personal Project-first AI: 채팅 목록이 아니라 개인 프로젝트가 중심이다.
- Template-based but Customizable: 템플릿으로 시작하되 프로젝트별 태스크와 에이전트를 수정한다.
- Canvas-based Task Orchestration: 태스크 흐름과 참여 에이전트를 캔버스에서 조율한다.
- Structured Knowledge Schema: 프로젝트 유형별 자료 구조를 작업 지식으로 관리한다.
- Project-local Agent Set: 에이전트는 프로젝트와 태스크 맥락 안에서 배정된다.
- Local-first Workspace: 자료와 실행 이력은 기본적으로 사용자 PC에 저장된다.

## 3. 디자인 목표

### 3.1 UX Goals

- 사용자는 현재 어떤 개인 프로젝트 맥락에서 작업 중인지 즉시 알 수 있어야 한다.
- 사용자는 프로젝트 유형, 전체 흐름, 현재 태스크, 다음 태스크를 빠르게 파악할 수 있어야 한다.
- 사용자는 태스크 캔버스에서 각 태스크에 어떤 에이전트가 참여하는지 먼저 볼 수 있어야 한다.
- 사용자는 태스크를 클릭해 세부 진행 단계, 입력 자료, 출력 자료, 실행 에이전트를 확인할 수 있어야 한다.
- 사용자는 태스크 추가, 삭제, 순서 변경, 에이전트 배정을 어렵지 않게 수행할 수 있어야 한다.
- 사용자는 프로젝트 자료가 단순 파일 목록이 아니라 작업 단위와 연결된 지식이라는 점을 이해해야 한다.
- 사용자는 외부 파일 변경, 재인덱싱, 충돌 가능 상태를 부담 없이 이해하고 처리할 수 있어야 한다.
- 사용자는 작업 완료 후 어떤 자료와 메모리가 업데이트되었는지 확인할 수 있어야 한다.

### 3.2 Visual Goals

- 조용하고 밀도 있는 desktop productivity app처럼 보여야 한다.
- 창작 도구와 개발 도구의 중간 성격을 가진다.
- 프로젝트 캔버스는 복잡한 자동화 빌더가 아니라 작업 흐름 지도처럼 보여야 한다.
- 자료와 산출물은 문서 중심으로 읽기 쉬워야 한다.
- 에이전트는 기술 컴포넌트가 아니라 역할을 가진 작업 참여자처럼 표현한다.
- 색상은 상태와 구조를 구분하는 데 쓰고, 장식적 gradient나 큰 일러스트를 중심에 두지 않는다.
- SaaS marketing page, 채팅앱, 과도한 dashboard, 노드 자동화 툴처럼 보이면 안 된다.

### 3.3 Prototype Goals

High-fidelity prototype은 최소한 다음 흐름을 보여야 한다.

1. 앱 첫 화면에서 개인 프로젝트 목록을 확인한다.
2. 새 프로젝트를 만들고 `도서 출판`, `소설 쓰기`, `개인 코딩 프로젝트` 중 템플릿을 선택한다.
3. 생성된 프로젝트 홈에서 목표, 현재 상태, 다음 태스크를 확인한다.
4. 태스크 캔버스에서 전체 흐름과 태스크별 참여 에이전트를 확인한다.
5. 태스크를 선택해 상세 패널에서 세부 단계, 입력 자료, 출력 자료, 에이전트를 확인한다.
6. 태스크별 에이전트 배정을 수정한다.
7. 태스크 실행을 시작하고 실행 상태를 확인한다.
8. 실행 결과 산출물과 업데이트될 프로젝트 자료를 확인한다.
9. 사용자 전역 메모리 후보 또는 자료 반영 승인 항목을 처리한다.
10. 외부 파일 변경 감지 또는 충돌 가능 상태를 확인하고 처리한다.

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

## 5. 사용자와 노출 수준

### 5.1 General User

일반 사용자는 프로젝트, 템플릿, 태스크, 에이전트 배정, 자료 업데이트 중심으로 앱을 사용한다.

볼 수 있는 것:

- 프로젝트 목록
- 프로젝트 생성과 템플릿 선택
- 프로젝트 홈
- 태스크 캔버스
- 태스크 상세
- 에이전트 배정 패널
- 구조화된 프로젝트 자료
- 실행 세션 진행 상태
- 산출물
- 승인 대기 항목
- 파일 동기화 상태
- 프로젝트 메모리
- 승인된 사용자 메모리

숨겨야 하는 것:

- raw model messages
- agent 내부 prompt
- reasoning trace에 가까운 내부 로그
- tool call payload
- MCP 세부 설정
- retry policy
- output schema 직접 편집 UI

### 5.2 Advanced User

고급 사용자는 실행 근거와 설정을 더 깊게 볼 수 있다.

추가로 볼 수 있는 것:

- step input/output refs
- 사용된 source id
- tool call summary
- 파일 접근 이력
- search/index debug summary
- agent role 설정 요약
- workflow version

MVP에서는 advanced view를 주요 화면의 접힌 drawer 또는 secondary tab으로만 둔다.

## 6. 화면 목록과 우선순위

| ID | Screen | Priority | Purpose |
|---|---|---|---|
| S01 | Workspace Home | P0 | 프로젝트 목록, 최근 상태, 새 프로젝트 진입 |
| S02 | Project Create / Template Select | P0 | 새 프로젝트 생성과 템플릿 선택 |
| S03 | Project Home | P0 | 현재 프로젝트 상태, 다음 태스크, 최근 업데이트 확인 |
| S04 | Task Flow Canvas | P0 | 태스크 흐름과 태스크별 에이전트 배정 확인/수정 |
| S05 | Task Detail | P0 | 선택 태스크의 목표, 단계, 자료, 에이전트, 실행 세션 확인 |
| S06 | Agent Assignment Panel | P0 | 태스크별 참여 에이전트 배정/해제 |
| S07 | Task Execution Session | P0 | 에이전트 실행 상태와 결과 후보 확인 |
| S08 | Knowledge View | P0 | 프로젝트 유형별 구조화 자료 조회/수정 |
| S09 | Approval Inbox | P0 | 메모리 저장, 자료 반영, 파일 충돌 승인 처리 |
| S10 | Artifact Viewer | P1 | 산출물 읽기, 버전, 근거, 반영 대상 확인 |
| S11 | File Sync / Conflict Detail | P1 | 외부 파일 변경, 재인덱싱, 충돌 처리 |
| S12 | Template Detail | P1 | 템플릿의 자료 구조, 태스크 흐름, 기본 에이전트 확인 |
| S13 | Memory Ledger | P1 | Project/User memory 확인과 출처 추적 |
| S14 | Advanced Execution Log | P2 | 고급 사용자용 실행 로그 |
| S15 | Settings | P2 | local storage, file sync, memory, advanced mode 설정 |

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
│ Projects       │ Project Home / Task Canvas     │ Context      │
│ Type filters   │ Active task / Run state        │ Task Detail  │
│ Status filters │ Recent artifacts               │ Agents       │
│                │ Waiting approvals              │ Knowledge    │
└────────────────┴───────────────────────────────┴──────────────┘
```

### 7.1 Top Bar

목적:

- 현재 workspace 표시
- 전역 검색
- 승인 대기 알림
- 파일 동기화 상태 표시
- 설정 접근

구성:

- Workspace name
- Search field
- Approval notification button
- File sync status indicator
- Advanced mode indicator if enabled
- Settings button

High-fidelity 요구:

- 높이 52-60px
- 하단 border로 본문과 구분
- 검색창은 화면을 지배하지 않게 배치
- 승인 대기와 파일 sync 상태는 badge 또는 small status pill로 표시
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
  - 사용자 답변 대기
  - 승인 대기
  - 완료
  - 보관됨

High-fidelity 요구:

- 프로젝트가 1차 탐색 단위임이 명확해야 한다.
- 세션 목록을 좌측의 주인공으로 만들지 않는다.
- 각 project item에는 title, project type, status dot, waiting count, updated time을 표시한다.
- 긴 프로젝트명은 1줄 ellipsis로 처리한다.
- 프로젝트 유형은 작은 icon+label로 구분하되 색상에만 의존하지 않는다.

### 7.3 Main Workspace

목적:

- 현재 프로젝트 상태 확인
- 태스크 캔버스 조작
- 진행 중 task session 확인
- 최근 산출물과 승인 대기 항목 확인

구성:

- Current project header
- Project Home summary 또는 Task Flow Canvas
- View tabs
  - Home
  - Canvas
  - Knowledge
  - Artifacts
  - Memory
- Active task session area
- Waiting approval summary
- Recent artifact list

High-fidelity 요구:

- 첫 화면에서 "무엇을 할 수 있는지"보다 "이 프로젝트가 어디까지 왔는지"가 먼저 보여야 한다.
- Canvas view는 화면의 중심이지만, 상세 패널과 자료 패널을 침범하지 않아야 한다.
- 반복 card를 쓰더라도 card 안에 card를 중첩하지 않는다.
- 주요 action은 화면당 하나가 가장 강하게 보여야 한다.

### 7.4 Right Context Panel

목적:

- 선택한 태스크 또는 프로젝트 맥락 표시
- 에이전트 배정과 자료 연결 확인
- 실행 상태와 승인 대기 처리

권장 너비:

- Default: 360-420px
- Collapsed: 48px icon rail

구성:

- Selected task summary
- Agent assignment
- Input/output knowledge
- Execution steps
- Recent session result
- Approval items
- File sync warnings

High-fidelity 요구:

- 우측 panel은 캔버스의 상세 맥락 영역이다. 중앙보다 시각적으로 무거우면 안 된다.
- panel 내부는 tabs 또는 segmented control로 전환한다.
  - Detail
  - Agents
  - Knowledge
  - Run
  - History
- 긴 내용은 panel 내부 scroll을 사용하되, primary action은 하단 sticky action bar에 둘 수 있다.

## 8. Screen Specifications

## S01. Workspace Home

### Purpose

사용자가 앱을 열었을 때 개인 프로젝트 목록, 최근 진행 상황, 처리해야 할 승인 항목을 즉시 확인한다.

### Primary Content

- 좌측 프로젝트 목록
- 중앙 최근 프로젝트 요약
- 진행 중 태스크
- 승인 대기 항목
- 최근 산출물
- 파일 sync warning
- 새 프로젝트 생성 진입

### Wireframe Requirements

- 3-column layout을 사용한다.
- 좌측에서 프로젝트를 선택하면 중앙과 우측이 해당 프로젝트로 갱신되는 구조를 보여준다.
- 중앙 상단에는 최근 선택 프로젝트 또는 pinned project summary가 있다.
- 중앙 하단에는 active task, waiting approval, recent artifact group이 있다.
- 승인 대기와 파일 충돌은 빠르게 눈에 띄어야 한다.

### High-Fidelity Requirements

- 실제 생산성 도구처럼 차분한 시각 톤을 사용한다.
- 프로젝트 list item은 작은 상태 badge와 유형 icon을 포함한다.
- 최근 진행 중 태스크는 현재 단계와 참여 에이전트가 빠르게 읽혀야 한다.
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
- Template preview
- Initial knowledge/files
- Local storage indication

### Wireframe Requirements

- full-page setup 또는 large modal 모두 가능하다.
- MVP high-fidelity에서는 large modal보다 dedicated setup screen이 적합하다. 템플릿 preview와 생성 결과를 충분히 보여줘야 하기 때문이다.
- 좌측에는 템플릿 목록, 우측에는 선택 템플릿의 preview를 둔다.
- 사용자가 선택 전후로 기본 자료 구조, 태스크 흐름, 에이전트를 볼 수 있어야 한다.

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
- 기본 태스크 흐름
- 기본 에이전트 목록
- 대표 산출물

### High-Fidelity Requirements

- 템플릿 카드 3개가 동등한 레벨로 보여야 한다.
- 선택된 템플릿은 명확하지만 과도하게 장식적이지 않아야 한다.
- 기본 태스크 흐름은 작은 linear graph 또는 compact stepper로 표현한다.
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
- Current stage
- Next recommended task
- Active task
- Waiting approval
- Recent knowledge updates
- Recent artifacts
- File sync state

### Wireframe Requirements

- 프로젝트 title과 유형이 상단에 고정되어야 한다.
- "다음 할 일"이 명확해야 한다.
- 태스크, 자료, 산출물, 메모리가 서로 연결되어 보이게 한다.
- 정보는 panel과 list로 표현하되 nested card 구조를 피한다.

### High-Fidelity Requirements

- 프로젝트 상태는 status badge와 progress summary로 표시한다.
- Next task는 primary action으로 실행 또는 캔버스에서 보기 action을 제공한다.
- 최근 업데이트된 knowledge는 작지만 눈에 띄어야 한다.
- 파일 sync warning은 무시되지 않도록 top-level status로 표시한다.

## S04. Task Flow Canvas

### Purpose

프로젝트의 태스크 흐름과 태스크별 참여 에이전트를 그래프 형태로 확인하고 수정한다.

### Primary Content

- Task nodes
- Task connections
- Task status
- Assigned agent chips
- Input/output knowledge indicators
- Approval/sync warning markers
- Canvas toolbar
- Selected task side panel

### Wireframe Requirements

- 중앙은 캔버스, 우측은 선택 태스크 상세로 구성한다.
- 노드는 태스크 이름, 상태, 참여 에이전트, 주요 자료 수를 포함한다.
- 연결선은 선후 관계를 보여주되 복잡한 DAG처럼 보이지 않게 한다.
- 캔버스 상단 toolbar에는 보기 전환, zoom, fit, add task, layout action을 둔다.
- 캔버스 하단 또는 좌상단에 legend를 둘 수 있다.

### MVP Canvas Interaction

- 태스크 선택
- 태스크 추가
- 태스크 삭제
- 태스크 이름/설명 수정
- 태스크 순서 변경
- 단순 연결 변경
- 태스크별 에이전트 배정
- 태스크별 입력/출력 자료 확인

### High-Fidelity Requirements

- 노드는 220-280px 너비를 기준으로 안정적인 크기를 가진다.
- agent chip은 2-3개까지 직접 표시하고 초과분은 `+N`으로 표시한다.
- 상태는 색상과 텍스트/아이콘을 함께 사용한다.
- 선택된 노드는 border, background, focus ring으로 명확히 구분한다.
- running 태스크는 subtle progress indicator를 포함한다.
- waiting approval 태스크는 action이 필요하다는 것을 badge로 표시한다.
- 파일 충돌이 있는 태스크는 sync warning marker를 표시한다.

### Canvas Node Example

```txt
┌─────────────────────────────┐
│ 1장 초안 작성        진행 중 │
│ 전체 구성과 1장 메모 기반    │
│                             │
│ [글 작성] [비평] [+1]        │
│ 입력 3 · 출력 2 · 승인 1     │
└─────────────────────────────┘
```

## S05. Task Detail

### Purpose

선택한 태스크의 목표, 세부 단계, 입력 자료, 출력 자료, 참여 에이전트, 실행 세션을 확인한다.

### Primary Content

- Task title
- Task objective
- Status
- Assigned agents
- Linear step list
- Input knowledge
- Output knowledge
- Current or recent task session
- Approval items
- History

### Wireframe Requirements

- 우측 panel 또는 full detail page로 표현할 수 있다.
- MVP prototype에서는 캔버스 우측 panel이 적합하다.
- 상단에는 태스크 제목, 상태, 주요 action이 있다.
- 중앙에는 세부 단계 목록이 있다.
- 하단에는 입력/출력 자료와 최근 실행 결과가 있다.

### High-Fidelity Requirements

- "대화"보다 "태스크 실행 준비와 상태"가 주인공이어야 한다.
- 세부 단계는 linear step list로 표현한다.
- 각 step에는 담당 에이전트와 output hint를 표시한다.
- 실행 가능 여부가 명확해야 한다.
- 자료 부족, 승인 대기, 충돌 상태는 원인과 action을 함께 보여준다.

### Example Detail

```txt
Task: 1장 초안 작성
Status: ready

Steps:
1. 전체 도서 구성 확인 - 글 작성 에이전트
2. 1장 세부 내용 확인 - 글 작성 에이전트
3. 초안 작성 - 글 작성 에이전트
4. 논리와 독자 적합성 검토 - 비평 에이전트
5. 수정안 제안 - 퇴고 에이전트
6. chapter-01 자료 업데이트 - 시스템 승인 필요
```

## S06. Agent Assignment Panel

### Purpose

태스크에 참여하는 에이전트를 배정하고 실행 순서를 확인한다.

### Primary Content

- Current assigned agents
- Available project agents
- Agent role summary
- Template default marker
- Add/remove controls
- Execution order
- Missing agent entry point

### Wireframe Requirements

- Task Detail의 `Agents` tab 또는 side drawer로 제공한다.
- 에이전트는 역할과 능력 중심으로 보여준다.
- 사용자는 checkbox, toggle, drag handle, add button 같은 익숙한 컨트롤로 배정한다.
- 없는 에이전트는 "새 에이전트 만들기" entry point로 안내하되 MVP에서는 placeholder다.

### High-Fidelity Requirements

- 에이전트 chip은 짧고 명확해야 한다.
- `템플릿 기본`, `프로젝트 추가`, `미사용` 상태를 구분한다.
- remove action은 작은 icon button으로 제공하고 tooltip을 둔다.
- 실행 순서가 중요한 경우 numbered list 또는 drag handle을 사용한다.
- 에이전트 내부 prompt 편집으로 사용자를 끌고 가지 않는다.

### Empty State

프로젝트에 배정 가능한 에이전트가 없을 때:

```txt
이 프로젝트에 사용할 수 있는 에이전트가 아직 없습니다.
새 에이전트 만들기는 다음 버전에서 제공됩니다.
```

## S07. Task Execution Session

### Purpose

태스크 안에서 에이전트가 어떤 단계로 실행 중인지, 어떤 산출물 후보를 만들었는지 확인한다.

### Primary Content

- Execution objective
- Current step
- Active agent
- Used input knowledge
- Generated output candidate
- User action request
- Completion report
- Updated knowledge preview

### Wireframe Requirements

- 실행 화면은 Task Detail 내부의 `Run` tab 또는 중앙 하단 drawer로 표현한다.
- 현재 단계가 가장 잘 보여야 한다.
- 사용 중인 자료와 생성 중인 산출물은 별도 summary row로 보여준다.
- 사용자 승인 또는 답변이 필요하면 해당 위치에서 바로 처리할 수 있어야 한다.

### High-Fidelity Requirements

- spinner만 보여주지 않는다.
- 현재 수행 중인 작업을 사람이 이해할 수 있는 문장으로 표시한다.
- agent role은 보조 metadata로 보여준다.
- 완료 후에는 `생성된 산출물`, `업데이트될 자료`, `메모리 후보`, `남은 질문`을 함께 보여준다.

Example running state:

```txt
1장 초안 작성 중
글 작성 에이전트가 전체 구성과 1장 세부 내용을 바탕으로 초안을 만들고 있습니다.

사용 자료:
- 전체 도서 구성
- 1장 세부 내용
- 독자와 기획 의도
```

## S08. Knowledge View

### Purpose

프로젝트 유형별 구조화된 자료를 조회하고 태스크/산출물과의 연결을 확인한다.

### Primary Content

- Knowledge tree
- Knowledge type filters
- Selected knowledge content
- Related tasks
- Related artifacts
- Last updated
- File sync state
- Edit action

### Wireframe Requirements

- 좌측 또는 상단에 자료 트리/필터를 둔다.
- 중앙은 선택한 자료의 읽기/편집 영역이다.
- 우측 또는 하단에는 related task/artifact/source metadata를 둔다.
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
- 자료의 연결된 태스크와 최근 사용 이력을 표시한다.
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
- Source refs
- Alternatives
- Action buttons

### Approval Types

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

### High-Fidelity Requirements

- 승인 버튼은 명확해야 한다.
- 위험도가 높은 action은 색상과 문구로 구분한다.
- "승인", "이번 프로젝트에만 저장", "거부" 같은 대안을 표시한다.
- memory 저장 승인 항목은 실제 저장될 문장을 그대로 보여줘야 한다.
- 파일 충돌 항목은 어떤 파일이 언제 바뀌었고 앱의 편집 상태와 어떻게 충돌하는지 보여줘야 한다.

Example memory approval:

```txt
사용자 메모리로 저장할까요?

"사용자는 챕터 초안을 받을 때 핵심 주장과 독자 기대효과를 먼저 요약받는 것을 선호합니다."

근거:
개인 에세이 출판 프로젝트의 1장/2장 초안 태스크에서 동일한 피드백을 제공했습니다.

[승인] [이번 프로젝트에만 저장] [거부]
```

## S10. Artifact Viewer

### Purpose

태스크 결과 산출물, 초안, 리뷰 결과, 완료 보고를 읽고 연결된 자료와 반영 상태를 확인한다.

### Primary Content

- Artifact list
- Artifact content
- Version selector
- Source/knowledge map
- Related task
- Review findings
- Apply/export actions

### Wireframe Requirements

- 문서 content가 주인공인 넓은 reading/editing area가 필요하다.
- 우측 또는 하단에 source/knowledge panel을 둔다.
- draft/final/revision version을 전환할 수 있어야 한다.
- 산출물이 어떤 knowledge item에 반영될 수 있는지 보여준다.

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

프로젝트 유형 템플릿의 자료 구조, 태스크 흐름, 기본 에이전트, 산출물 유형을 확인한다.

### Primary Content

- Template name
- Suitable use cases
- Knowledge schema
- Default task flow
- Default agent set
- Artifact types
- Customization note

### Wireframe Requirements

- Project Create 화면의 preview로 먼저 제공한다.
- 별도 detail page는 P1로 둔다.
- 자료 구조, 태스크 흐름, 에이전트가 한 화면에서 비교 가능해야 한다.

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
- Memory source refs
- Confidence
- Status
- Related tasks/artifacts

### Wireframe Requirements

- memory는 단순 노트가 아니라 출처와 상태가 있는 ledger처럼 보여야 한다.
- scope별 tab이 필요하다.
  - Project
  - User
- 각 memory entry는 source session, source task, updated time을 표시한다.

### High-Fidelity Requirements

- 자동 저장된 Project Memory와 승인된 User Memory를 label로 구분한다.
- 오래된 memory나 superseded memory는 낮은 강조도로 표시한다.
- "왜 저장되었는지"를 확인할 수 있는 source link를 제공한다.

## S14. Advanced Execution Log

### Purpose

고급 사용자가 에이전트 실행의 상세 근거와 내부 로그 요약을 확인한다.

### Primary Content

- Step input refs
- Step output refs
- Tool call summary
- File access
- Search/index summary
- Errors/retries

### Wireframe Requirements

- 일반 화면에 기본 노출하지 않는다.
- Task Execution Session 안의 collapsible section 또는 별도 drawer로 둔다.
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
- Agent library placeholder

### Wireframe Requirements

- MVP high-fidelity에서는 전체 settings보다 필요한 일부 panel만 표현해도 된다.
- 설정은 일반 사용자에게 과도하게 기술적으로 보이면 안 된다.

## 9. 핵심 컴포넌트

### 9.1 Project List Item

정보:

- Project title
- Project type
- Status
- Waiting count
- Sync warning
- Last updated
- Favorite indicator

상태:

- selected
- active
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
- Task flow summary
- Agent count
- Artifact types

상태:

- default
- hover
- selected
- disabled

### 9.3 Task Node

정보:

- Task title
- Status
- Short objective
- Assigned agent chips
- Input/output count
- Approval count
- Sync warning

상태:

- default
- selected
- hover
- ready
- running
- waiting_user_input
- waiting_approval
- blocked
- completed
- sync_warning

### 9.4 Agent Chip / Agent Row

정보:

- Agent name
- Role
- Template default 여부
- Assigned 여부
- Execution order

상태:

- assigned
- available
- disabled
- template_default
- project_added

### 9.5 Linear Step Row

정보:

- Step name
- Agent role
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

### 9.6 Knowledge Item Row

정보:

- Knowledge title
- Type
- Status
- Related tasks
- Last updated
- Sync state
- Source path

상태:

- clean
- editing
- external_changed
- reindexing
- conflict_possible
- reindex_failed

### 9.7 Approval Card

정보:

- Approval type
- Impact level
- Proposed action
- Reason
- Source refs
- Alternatives

Actions:

- Approve
- Save to project only
- Reload
- Keep current edit
- Compare
- Reject

### 9.8 Artifact Link / Artifact Card

정보:

- Artifact title
- Type
- Status
- Version
- Created by task/session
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

### 9.9 Context Panel Tabs

Tabs:

- Detail
- Agents
- Knowledge
- Run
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
- 태스크 실행 중
- 산출물 생성 중
- 프로젝트 자료 업데이트 중
- memory update 중

Loading UI 원칙:

- spinner만 보여주지 않는다.
- 현재 수행 중인 업무 단계와 예상 output을 짧게 표시한다.
- 진행 중인 에이전트와 사용 자료를 함께 표시한다.

Example:

```txt
템플릿을 적용하는 중
도서 출판 프로젝트의 기본 자료 구조, 태스크 흐름, 에이전트 배정을 만들고 있습니다.
```

### 10.2 Empty States

프로젝트 없음:

- 새 프로젝트 생성 CTA
- starter template 3개

태스크 없음:

- 태스크 추가 CTA
- 선택한 템플릿의 기본 태스크 다시 불러오기 action

에이전트 없음:

- "이 프로젝트에 배정된 에이전트가 없습니다"
- 새 에이전트 만들기 placeholder

자료 없음:

- 템플릿 기본 자료 생성 CTA
- 초기 자료 첨부 CTA

memory 없음:

- "태스크를 실행하면 프로젝트 메모리가 여기에 축적됩니다"

### 10.3 Error States

- 프로젝트 생성 실패
- 템플릿 적용 실패
- 파일 파싱 실패
- 재인덱싱 실패
- 태스크 실행 실패
- 산출물 생성 실패
- memory 저장 실패

Error UI 원칙:

- 실패 원인을 사람이 이해할 수 있게 설명한다.
- 다시 시도, 건너뛰기, 사용자에게 질문하기 등 복구 action을 제공한다.
- 기술 로그는 일반 사용자에게 먼저 보여주지 않는다.

### 10.4 Waiting States

사용자 답변 대기:

- 필요한 질문을 명확히 표시한다.
- 답변 입력 field를 가까이 둔다.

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
- 에이전트가 도구가 아니라 역할 단위로 읽힘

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
- Task node는 고정 폭과 안정적인 내부 grid를 사용한다.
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
- Document reading area: 15-16px

규칙:

- viewport width에 따라 font-size를 scale하지 않는다.
- letter spacing은 0을 기본으로 한다.
- button text가 넘치지 않도록 min-width와 ellipsis를 사용한다.
- 캔버스 노드 안의 긴 태스크명은 1-2줄 clamp를 사용한다.

### 11.4 Color Tokens

권장 light theme token:

```txt
Background: #F6F7F8
Surface: #FFFFFF
Surface Subtle: #F1F3F5
Surface Warm: #FBFAF7
Border: #DDE1E6
Border Strong: #C6CCD4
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

사용 원칙:

- 기본 UI는 neutral 중심으로 구성한다.
- 프로젝트 유형 색상은 작은 badge, icon, selected accent 정도에만 사용한다.
- 상태 색상은 텍스트/아이콘/label과 함께 사용한다.
- 전체 화면이 하나의 색상 계열로 읽히지 않게 한다.

### 11.5 Icons

권장:

- lucide icon 계열 사용
- 프로젝트 유형, 태스크 상태, sync 상태, 승인 상태에 icon을 사용
- 버튼은 가능하면 icon 또는 icon+text 조합 사용

예:

- BookOpen: 도서 출판
- Feather 또는 PenLine: 소설 쓰기
- Code2: 개인 코딩 프로젝트
- GitBranch 또는 Workflow: 태스크 흐름
- Bot: 에이전트
- FileText: 자료/산출물
- AlertTriangle: 충돌/주의
- CheckCircle: 완료
- Clock: 대기

### 11.6 Motion

- 캔버스 zoom/pan은 부드럽지만 과하지 않게 한다.
- panel open/close는 160-220ms 범위의 짧은 transition을 사용한다.
- running 상태는 과도한 animation보다 subtle progress를 우선한다.
- `prefers-reduced-motion`을 존중한다.

## 12. Prototype Content Requirements

Prototype은 실제 제품 흐름을 설명할 수 있는 구체적인 예시 데이터를 사용한다.

### 12.1 Example Projects

도서 출판:

- 프로젝트명: 개인 에세이 출판
- 목표: 일과 창작을 병행하는 경험을 바탕으로 에세이 초고를 완성한다.
- 현재 상태: 1장 초안 작성 중

소설 쓰기:

- 프로젝트명: 도시 판타지 중편
- 목표: 세계관과 인물 설정을 고정하고 1막 장면 초안을 작성한다.
- 현재 상태: 플롯 점검 대기

개인 코딩:

- 프로젝트명: 로컬 노트 자동 정리 앱
- 목표: Markdown 노트를 태그와 요약 기준으로 정리하는 desktop utility를 만든다.
- 현재 상태: 마일스톤 1 구현 점검 중

### 12.2 Example Tasks

도서 출판:

- 기획 정리
- 전체 구성 설계
- 1장 초안 작성
- 1장 비평
- 1장 퇴고
- 출판 준비 체크리스트 작성

소설 쓰기:

- 작품 기획 정리
- 세계관과 인물 설정
- 플롯 설계
- 장면 초안 작성
- 플롯/캐릭터 점검
- 문체 퇴고

개인 코딩:

- 요구사항 정리
- 기술 설계
- 마일스톤 1 구현
- 코드 리뷰
- 디버깅
- 릴리스 정리

### 12.3 Example Agents

- 글 작성 에이전트
- 비평 에이전트
- 퇴고 에이전트
- 플롯 설계 에이전트
- 장면 작성 에이전트
- 캐릭터 점검 에이전트
- 문체 퇴고 에이전트
- 코딩 에이전트
- 리뷰 에이전트
- 디버깅 에이전트

### 12.4 Example Approval Items

- 사용자 전역 메모리 저장 제안
- 1장 초안 자료 반영 승인
- 외부에서 변경된 `chapter-01.md` 충돌 처리
- 마일스톤 구현 점검 결과를 `milestones/m1.md`에 반영 승인

## 13. Prototype Interaction Requirements

클릭 가능한 high-fidelity prototype은 다음 상호작용을 최소 지원한다.

- 프로젝트 선택 시 Main Workspace와 Right Panel 갱신
- 새 프로젝트 버튼 클릭 시 Project Create 화면 표시
- 템플릿 선택 시 preview 갱신
- 프로젝트 생성 후 Project Home으로 이동
- Home/Canvas/Knowledge/Artifacts/Memory view tab 전환
- 캔버스 태스크 선택 시 Right Panel의 Task Detail 갱신
- Task Detail의 Detail/Agents/Knowledge/Run/History tab 전환
- Agent Assignment에서 에이전트 배정/해제 상태 변경
- Run 버튼 클릭 시 running state 표시
- running state에서 completed state로 전환하는 demo action
- Approval Inbox에서 승인/거부/프로젝트에만 저장 action 처리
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
- 캔버스 노드는 keyboard selection에 대응할 수 있어야 한다.
- panel과 modal은 Escape로 닫을 수 있어야 한다.
- running/loading 상태는 screen reader가 읽을 수 있는 live region을 고려한다.
- 긴 태스크명, 프로젝트명, 파일명은 ellipsis와 tooltip을 함께 사용한다.

## 15. Quality Gate

High-fidelity prototype 완료 전 확인할 항목:

- 1440 x 900에서 주요 화면이 겹치지 않는다.
- 1280 x 800에서 우측 panel collapse 또는 layout 전환이 정상이다.
- 1024 x 768에서 좌측 sidebar compact mode가 가능하다.
- 캔버스 노드 텍스트와 agent chip이 노드 밖으로 넘치지 않는다.
- 버튼 텍스트가 줄바꿈으로 깨지지 않는다.
- 상태 badge가 색상만으로 의미를 전달하지 않는다.
- 프로젝트 생성 흐름이 3분 안에 이해 가능하다.
- 캔버스에서 태스크 흐름과 참여 에이전트가 5초 안에 파악된다.
- Knowledge View가 단순 파일 트리가 아니라 작업 자료 구조로 보인다.
- 파일 충돌 상태가 어디서 발생했고 무엇을 해야 하는지 명확하다.
- Approval Inbox의 승인 대상과 영향 범위가 명확하다.
- 콘솔 에러가 없다.

## 16. MVP Prototype Success Criteria

프로토타입이 성공했다고 판단할 수 있는 기준:

- 사용자가 세 템플릿이 동등한 프로젝트 시작점임을 이해한다.
- 사용자가 템플릿 선택 후 어떤 자료/태스크/에이전트가 생성되는지 이해한다.
- 사용자가 캔버스에서 프로젝트 흐름을 설명할 수 있다.
- 사용자가 태스크별 참여 에이전트를 확인하고 변경할 수 있다.
- 사용자가 태스크 상세에서 실행 전 필요한 자료와 단계를 확인할 수 있다.
- 사용자가 실행 결과가 어떤 프로젝트 자료에 반영되는지 이해한다.
- 사용자가 Knowledge View에서 프로젝트 유형별 자료 구조를 구분한다.
- 사용자가 파일 변경/충돌 상태를 보고 다음 action을 선택할 수 있다.
- 사용자가 승인 대기 항목에서 저장될 memory나 반영될 자료를 이해한다.

## 17. 열린 질문

현재 남은 주요 열린 질문은 다음과 같다.

- 첫 high-fidelity prototype의 primary scenario를 도서 출판으로 둘지, 개인 코딩 프로젝트로 둘지.
- 캔버스는 좌우 linear graph 중심으로 갈지, swimlane 또는 stage column 구조로 갈지.
- 태스크 노드 안에 입력/출력 자료를 얼마나 노출할지.
- 에이전트 배정 UI에서 실행 순서 변경을 MVP prototype에 포함할지.
- Knowledge View는 tree+document layout으로 갈지, type별 board layout으로 갈지.
- 파일 충돌 처리에서 diff view를 실제로 보여줄지, summary action만 보여줄지.
- Project Home과 Task Flow Canvas를 별도 tab으로 둘지, Home 안에 compact canvas preview를 둘지.
- prototype에서 세 템플릿을 모두 같은 깊이로 구현할지, 하나는 깊게 두고 나머지는 비교 가능한 수준으로 둘지.
