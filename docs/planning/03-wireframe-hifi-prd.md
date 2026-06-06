# Wireframe & High-Fidelity PRD

> 이 문서는 **anchor**입니다. 큰 흐름은 여기서 훑고, 상세는 각 섹션의 세부 문서(`03-wireframe-hifi-prd/`)와 화면별 문서(`03-wireframe-hifi-prd/screens/`)로 진입하세요.

## 1. 문서 목적

이 문서는 AI 개인 프로젝트 워크스페이스 MVP의 와이어프레임과 high-fidelity UI prototype을 만들기 위한 제품/UX 명세다.

앞선 문서에서 정의한 프로젝트 방향과 MVP 제품 정의를 화면 설계로 연결한다. 이 문서는 디자이너, 프론트엔드 개발자, 또는 UI 생성 에이전트가 다음 산출물을 만들 때 기준으로 사용한다.

- Desktop app 와이어프레임
- High-fidelity 주요 화면
- 클릭 가능한 prototype
- 컴포넌트 구조 초안
- 화면별 상태, 빈 상태, 실행 상태, 충돌 상태 설계

이 문서의 목표는 랜딩 페이지가 아니라 실제 사용자가 개인 프로젝트를 만들고, 템플릿을 선택하고, **Phase + Task 캔버스에서 흐름과 Agent를 조율**하고, **Task 제안을 검토·승인**하고, **Task를 실행하고 Result를 확정**해 프로젝트 지식으로 반영하는 제품 화면을 만드는 것이다.

## 2. 제품 요약

제품 핵심 문장:

> 템플릿으로 개인 프로젝트를 시작하고, Phase + Task 캔버스에서 흐름을 조율하며, 시스템이 제안하는 Agent 구성을 사용자가 승인해 실행하고, 그 결과를 프로젝트 지식으로 누적하는 local-first AI 개인 프로젝트 워크스페이스.

제품은 Electron 기반 desktop app이다. 주요 사용자는 도서 출판, 소설 쓰기, 개인 코딩 프로젝트 같은 장기 개인 프로젝트를 여러 개 진행하는 개인 창작자이자 지식근로자다.

핵심 차별화:

- **Personal Project-first AI**: 채팅 목록이 아니라 개인 프로젝트가 중심.
- **Template-based but Customizable**: 템플릿으로 시작하되 프로젝트별 Phase·Task·Agent를 수정.
- **Phase + Task Canvas with Layered Disclosure**: 큰 흐름은 Phase, 실행 단위는 Task. 캔버스는 기본적으로 흐름 지도에 집중하고, 에이전트 실행 흐름과 내부 동작(도구·파일·실시간 허용 이벤트)은 Task 상세와 **실행 콘솔(S20)에서 opt-in으로** 점진 노출한다 (고급 사용자 대상, 기본 경로는 그대로).
- **Structured Knowledge Schema**: 프로젝트 유형별 자료 구조를 작업 지식으로 관리.
- **Inherit-then-Customize Agent**: System Catalog의 원본을 상속한 에이전트(원본 + 수정 사항)로 Task에 배정.
- **Proposal-then-Approve Agentic Loop**: 시스템 제안은 항상 "제안 → 사용자 승인" 모델.
- **Local-first Workspace**: 자료와 실행 이력은 기본적으로 사용자 PC에 저장.

## 3. 디자인 목표

UX Goals · Visual Goals · Prototype Goals.

→ 자세히: [디자인 목표 (§3)](./03-wireframe-hifi-prd/03-design-goals.md)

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

General User / Advanced User별 정보·기능 노출 수준.

→ 자세히: [사용자와 노출 수준 (§5)](./03-wireframe-hifi-prd/05-users-disclosure.md)

## 6. 화면 목록과 우선순위

| ID | Screen | Priority | Purpose |
|---|---|---|---|
| S01 | Workspace Home | R0 | 프로젝트 목록, 최근 상태, 새 프로젝트 진입 |
| S02 | Project Create / Template Select | R0 | 새 프로젝트 생성과 템플릿 선택 |
| S03 | Project Home | R0 | 현재 프로젝트 상태, 다음 Task, 최근 업데이트 확인 |
| S04 | Flow — Phase + Task 지도 | R0 | Phase 단위 흐름·Task 배치 지도. Task 클릭 시 작업공간(S05)으로 드릴인 |
| S05 | Task Detail | R0 | 선택 Task의 목표, Agent 실행 흐름, 자료, 배정된 에이전트, 재귀 자식 Task, 실행 이력 |
| S06 | Agent Assignment Panel | R0 | Task별 에이전트 배정 + 원본/수정 사항 가시화 |
| S07 | Task Execution View | R0 | Agent 실행 상태와 진행 중 산출물 후보 확인 |
| S08 | Knowledge View | R0 | 프로젝트 유형별 구조화 자료 조회/수정 |
| S09 | Approval Inbox | R0 | Task 제안 / Result 확정 / 메모리 / 파일 충돌 등 승인 처리 |
| S10 | Artifact Viewer | R1 | 산출물 읽기, 버전, 근거, 반영 대상 확인 |
| S11 | File Sync / Conflict Detail | R1 | 외부 파일 변경, 재인덱싱, 충돌 처리 |
| S12 | Template Detail | R1 | 템플릿의 자료 구조, Phase 구성, 기본 Agent 확인 |
| S13 | Memory Ledger | R1 | Project/User memory 확인과 출처 추적 |
| S14 | Advanced Execution Log | R2 | 고급 사용자용 실행 로그 |
| S15 | Settings | R2 | local storage, file sync, memory, advanced mode 설정 |
| S16 | 제안 콘솔 (Proposal Console) | R0 | Task 제안을 **가운데 대화 스트림(Project Architect) + 우측 컨펌 컬럼**으로 검토·확정(S20형 포커스 모드). 카드 inline 확장 + 자연어 수정. **구 S16+S19 통합** |
| S17 | 에이전트 편집 (Agent Editor) | R0 | 에이전트의 원본(versioned) + 수정 사항(add/replace/remove) 편집. S16 또는 S06에서 drawer로 진입 |
| S18 | Result View | R0 | Task 완료 시 Result(작업 요약 + 자료 변경 changelog + 결정) 확인·확정 |
| S19 | (통합됨) Project Architect 대화 | R0 | → **S16 제안 콘솔의 가운데 대화 스트림으로 통합**. 페르소나(Project Architect) 정의만 유지 |
| S20 | Task 실행 콘솔 (Task Execution Console) | R0 | Task 실행 내부 동작(도구·파일·허용 이벤트)을 대화형으로 노출하고 실행 진행자에게 자연어로 조율. 중앙 포커스 모드 + 우측 에이전트 드릴인 |

High-fidelity prototype은 R0 화면을 우선한다. R1 화면은 drawer, modal, tab, side panel 수준으로 포함해도 된다.

## 7. Global App Shell

Top Bar · Left Sidebar · Main Workspace · Right Context Panel 등 전역 앱 셸 구조.

→ 자세히: [Global App Shell (§7)](./03-wireframe-hifi-prd/07-global-app-shell.md)

## 8. Screen Specifications

와이어프레임 + high-fidelity 화면 스펙. 각 화면(S01–S20)은 개별 문서로 분리되어 있다. (우선순위·목적은 §6 표 참고.)

- [S01. Workspace Home](./03-wireframe-hifi-prd/screens/S01-workspace-home.md)
- [S02. Project Create / Template Select](./03-wireframe-hifi-prd/screens/S02-project-create.md)
- [S03. Project Home](./03-wireframe-hifi-prd/screens/S03-project-home.md)
- [S04. Flow — Phase + Task 지도](./03-wireframe-hifi-prd/screens/S04-task-flow-canvas.md)
- [S05. Task Detail](./03-wireframe-hifi-prd/screens/S05-task-detail.md)
- [S06. Agent Assignment Panel](./03-wireframe-hifi-prd/screens/S06-agent-assignment.md)
- [S07. Task Execution View](./03-wireframe-hifi-prd/screens/S07-task-execution-view.md)
- [S08. Knowledge View](./03-wireframe-hifi-prd/screens/S08-knowledge-view.md)
- [S09. Approval Inbox](./03-wireframe-hifi-prd/screens/S09-approval-inbox.md)
- [S10. Artifact Viewer](./03-wireframe-hifi-prd/screens/S10-artifact-viewer.md)
- [S11. File Sync / Conflict Detail](./03-wireframe-hifi-prd/screens/S11-file-sync-conflict.md)
- [S12. Template Detail](./03-wireframe-hifi-prd/screens/S12-template-detail.md)
- [S13. Memory Ledger](./03-wireframe-hifi-prd/screens/S13-memory-ledger.md)
- [S14. Advanced Execution Log](./03-wireframe-hifi-prd/screens/S14-advanced-execution-log.md)
- [S15. Settings](./03-wireframe-hifi-prd/screens/S15-settings.md)
- [S16. 제안 콘솔 (Proposal Console)](./03-wireframe-hifi-prd/screens/S16-proposal-review.md)
- [S17. 에이전트 편집 (Agent Editor)](./03-wireframe-hifi-prd/screens/S17-agent-editor.md)
- [S18. Result View](./03-wireframe-hifi-prd/screens/S18-result-view.md)
- [S19. Project Architect 대화 (→ S16 통합)](./03-wireframe-hifi-prd/screens/S19-architect-assistant.md)
- [S20. Task 실행 콘솔 (Task Execution Console)](./03-wireframe-hifi-prd/screens/S20-task-execution-console.md)

## 9. 핵심 컴포넌트

Project List Item, Template Card, Phase/Task Node, 에이전트 Chip, Agent Flow Step, Knowledge Item Row, Proposal Card(+inline edit/assistant block), 에이전트 Detail Block, Approval Card, Result/Changelog Item, Artifact Card, Context Panel Tabs, 실행 콘솔 Event Stream(도구/파일/허용 이벤트 라인), 실행 중 Agent 목록, Agent 드릴인 Stream 등 핵심 컴포넌트 스펙.

→ 자세히: [핵심 컴포넌트 (§9)](./03-wireframe-hifi-prd/09-components.md)

## 10. 상태와 빈 화면

Loading · Empty · Error · Waiting 상태 화면 정의.

→ 자세히: [상태와 빈 화면 (§10)](./03-wireframe-hifi-prd/10-states-empty.md)

## 11. High-Fidelity Visual Direction

Tone, Layout Density, Typography, Color Tokens, Icons, Motion 등 디자인 시스템·토큰.

→ 자세히: [High-Fidelity Visual Direction (§11)](./03-wireframe-hifi-prd/11-visual-direction.md)

## 12. Prototype Content Requirements

예시 프로젝트·Phase·Task·에이전트(System Catalog)·Task 제안·Result·승인 항목 등 프로토타입 콘텐츠 요구.

→ 자세히: [Prototype Content Requirements (§12)](./03-wireframe-hifi-prd/12-prototype-content.md)

## 13. Prototype Interaction Requirements

클릭 가능한 high-fidelity prototype은 다음 상호작용을 최소 지원한다.

- 프로젝트 선택 시 Main Workspace와 Right Panel 갱신
- 새 프로젝트 버튼 클릭 시 Project Create 화면 표시
- 템플릿 선택 시 preview 갱신 (Phase 구성 포함)
- 프로젝트 생성 후 Project Home으로 이동
- Home/Flow/Knowledge/Artifacts/Memory view tab 전환 (Flow = Phase+Task 지도). Task 카드 클릭 시 작업공간(S05)으로 드릴인, 빵부스러기로 복귀
- Flow 지도에서 Phase 펼침/접힘
- Phase 추가 form 트리거 (단순 modal 또는 inline)
- 캔버스 Task 선택 시 Right Panel의 Task Detail 갱신
- 재귀 자식 Task 진입 (Task Detail 또는 nested view)
- Task Detail의 Detail/Agents/Knowledge/Run/Result/History tab 전환
- Task 추가 두 진입점: "직접 추가" (form) / "Task 제안 받기"
- **"Task 제안 받기"** 클릭 → 제안 콘솔(S16)로 전환 + 가운데 대화 스트림 의도 입력에 포커스
- **가운데 대화 스트림** 에서 의도 입력 → mock 명확화 질문 1-2회 → mock 제안 생성 → 우측 컨펌 컬럼에 카드 표시
- **컨펌 카드** [수정] 클릭 → 카드 inline 확장 (form 모드) — 다른 카드는 compact 유지
- **컨펌 카드** [제외] 클릭 → 해당 카드 회색 처리/제거
- **컨펌 카드 안의** [수정] 클릭 → S17 에이전트 편집 (drawer slide-in)
- **S17** 에서 수정 + [적용] → drawer 닫힘 + 카드의 Agent row 갱신 (highlight pulse)
- **가운데 스트림** 에서 자연어 수정 요청 (mock) → 우측 해당 카드 즉시 갱신 + highlight pulse + 스트림 응답에 변경 요약 (스트림 안 "②번" anchor 클릭 → 우측 카드로 scroll/pulse)
- **제안 콘솔** [수정 후 확정] / [모두 그대로 받기] 클릭 → proposal → 정식 Task로 캔버스 반영, 스트림 "확정했어요" + 세션 종료
- Agent Assignment에서 에이전트 추가/제거
- 에이전트 편집 (S17) 진입 (S06에서도 동일하게 drawer)
- Run 버튼 클릭 시 Task Execution View 표시 (running state)
- **"실행 콘솔 열기"** (S05/S07 진입점) 클릭 → 중앙이 S20 Task 실행 콘솔(포커스 모드)로 전환, 우측이 실행 중 에이전트 목록으로 전환
- **S20** 이벤트 스트림에 도구/파일/허용 이벤트가 시간순으로 쌓이는 demo (mock)
- **S20** 권한 요청(⚠) 카드 [허용]/[이 Task에서 허용]/[거부] 인라인 처리
- **S20** 하단 입력창에 자연어 지시 → 실행 진행자 응답(mock) + 흐름 반영
- **S20** 우측 에이전트 선택 → 중앙이 그 에이전트 드릴인 스트림으로 전환, 브레드크럼으로 복귀
- **S20** 콘솔 닫기 → 같은 Task 작업공간(S05)으로 복귀(빵부스러기 유지)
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
- running/loading 상태와 Task 제안 진행 상태는 screen reader가 읽을 수 있는 live region을 고려한다.
- changelog operation badge는 텍스트도 함께 제공한다.
- 긴 Task명, 프로젝트명, 파일명은 ellipsis와 tooltip을 함께 사용한다.

## 15. Quality Gate

High-fidelity prototype 완료 전 확인할 항목:

- 1440 x 900에서 주요 화면이 겹치지 않는다.
- 1280 x 800에서 우측 panel collapse 또는 layout 전환이 정상이다.
- 1024 x 768에서 좌측 sidebar compact mode가 가능하다.
- 캔버스 Phase / Task 노드 텍스트와 에이전트 chip이 노드 밖으로 넘치지 않는다.
- 버튼 텍스트가 줄바꿈으로 깨지지 않는다.
- 상태 badge가 색상만으로 의미를 전달하지 않는다.
- Task 제안이 확정 항목과 시각적으로 명확히 구분된다.
- S16 카드의 compact 모드 ↔ inline expand 모드 전환이 부드럽고 다른 카드를 흔들지 않는다.
- S17 에이전트 편집 drawer가 S16 카드를 가리지 않고 동시에 보인다.
- Assistant tab과 S16의 자연어 수정 연동이 mock 시나리오에서 자연스럽게 동작한다 (highlight pulse + Assistant 응답).
- 에이전트의 base + 수정 사항이 한눈에 읽힌다.
- Result의 changelog가 변경 종류별로 명확히 구분된다.
- 프로젝트 생성 흐름이 3분 안에 이해 가능하다.
- 캔버스에서 Phase 흐름과 Task별 참여 Agent가 5초 안에 파악된다.
- Task 제안 요청 흐름 (의도 입력 → 제안 → 검토 → 확정) 이 첫 사용자에게도 이해된다.
- Knowledge View가 단순 파일 트리가 아니라 작업 자료 구조로 보인다.
- 파일 충돌 상태가 어디서 발생했고 무엇을 해야 하는지 명확하다.
- Approval Inbox의 승인 대상(제안 / Result / Memory / Sync)이 종류별로 구분된다.
- 콘솔 에러가 없다.

## 16. MVP Prototype Success Criteria

프로토타입이 성공했다고 판단할 수 있는 기준:

- 사용자가 세 템플릿이 동등한 프로젝트 시작점임을 이해한다.
- 사용자가 템플릿 선택 후 어떤 자료/Phase/Task/Agent가 생성되는지 이해한다.
- 사용자가 캔버스에서 Phase 단위 흐름과 Task 단위 실행을 함께 설명할 수 있다.
- 사용자가 Task 제안을 받아 검토하고 그대로 받기 / 수정 / 거부를 자연스럽게 사용한다.
- 사용자가 Task별 참여 에이전트를 확인하고 변경할 수 있다.
- 사용자가 에이전트의 원본 + 수정 사항을 이해하고 가벼운 수정 사항을 적용할 수 있다.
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
- 에이전트 chip의 수정 사항 표시 방식 — 작은 점 / 별표 / 변경 카운트 중 어느 것이 가장 직관적인지.
- Task 제안의 reasoning summary를 일반 사용자에게 어디까지 노출할지.
- Task 제안 Assistant 대화 세션의 시각적 archived 처리 (Task 단위 분리 / 이전 세션 복귀 가능 여부).
- Assistant tab의 default open 정책 — 매번 열어둘지, 요청 가능한 컨텍스트에서만 열지.
- 자연어 수정 시 S16 highlight pulse의 강도와 지속 시간.
- Result View의 changelog에서 inline diff view를 MVP에 포함할지, R1로 둘지.
- Result 확정의 "부분 승인" 입자 — 자료별 / changelog 항목별 / Decision 단독.
- 재귀 자식 Task 노출 — UI 기본 2단계 외 3단계 이상을 어떤 진입 패턴(breadcrumb / drill-down / tree)으로 노출할지.
- Knowledge View는 tree+document layout으로 갈지, type별 board layout으로 갈지.
- 파일 충돌 처리에서 diff view를 실제로 보여줄지, summary action만 보여줄지.
- Project Home과 Phase + Task Canvas를 별도 tab으로 둘지, Home 안에 compact canvas preview를 둘지.
- prototype에서 세 템플릿을 모두 같은 깊이로 구현할지, 하나는 깊게 두고 나머지는 비교 가능한 수준으로 둘지.
