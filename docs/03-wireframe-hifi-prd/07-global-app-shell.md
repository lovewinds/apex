> 상위 문서: [03. Wireframe & High-Fidelity PRD](../03-wireframe-hifi-prd.md)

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
│                │ Task proposals)                │              │
└────────────────┴───────────────────────────────┴──────────────┘
```

### 7.1 Top Bar

목적:

- 현재 workspace 표시
- 전역 검색
- 승인 대기 알림 (Task 제안 / Result 확정 / Memory 등)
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
  - Task 제안 검토 대기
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
- Task 제안 검토 대기 항목은 일반 진행 중 항목과 시각적으로 구분된다 (예: dashed border, "초안" 톤).

### 7.4 Right Context Panel

목적:

- 선택한 Task 또는 프로젝트 맥락 표시
- 에이전트 배정과 자료 연결 확인
- 실행 상태, Result, 승인 대기 처리

권장 너비:

- Default: 360-420px
- Collapsed: 48px icon rail

구성:

- Selected task summary
- 에이전트 목록 (원본 + delta 미니 표시)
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
- **Assistant** (Project Architect — Task 제안 + 자연어 수정 대화)

Assistant tab은 Task 제안이 진행 중이거나 진행 가능한 컨텍스트(빈 컨테이너 / 자식 제안 가능 Task)에서 default open. 그 외에는 사용자가 명시적으로 열 때 활성.

High-fidelity 요구:

- 우측 panel은 캔버스의 상세 맥락 영역이다. 중앙보다 시각적으로 무거우면 안 된다.
- 긴 내용은 panel 내부 scroll을 사용하되, primary action은 하단 sticky action bar에 둘 수 있다.

