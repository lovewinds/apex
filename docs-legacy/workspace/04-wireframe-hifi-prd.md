# Wireframe & High-Fidelity PRD

## 1. 문서 목적

이 문서는 AI 업무 워크스페이스 MVP의 와이어프레임과 high-fidelity UI를 생성하기 위한 제품/UX 명세다.

앞선 문서에서 정의한 프로젝트 방향, MVP 제품 정의, 데이터 모델을 화면 설계로 연결한다. 이 문서는 디자이너, 프론트엔드 개발자, 또는 UI 생성 에이전트가 다음 산출물을 만들 때 기준으로 사용한다.

- Desktop app 와이어프레임
- High-fidelity 주요 화면
- 클릭 가능한 prototype
- 컴포넌트 구조 초안
- 화면별 상태와 빈 상태, 승인 상태, 진행 상태 설계

이 문서의 목표는 예쁜 랜딩 페이지가 아니라 실제 사용자가 업무 프로젝트를 만들고, 파일을 첨부하고, 보고서 작성 task를 실행하고, 승인 대기 항목과 프로젝트 memory를 확인할 수 있는 제품 화면을 만드는 것이다.

## 2. 제품 요약

제품 핵심 문장:

> 프로젝트별 로컬 업무 자료를 중심으로 에이전트가 작업을 수행하고, 실행 과정에서 업무 지식을 축적하며, 부족한 외부 정보만 웹으로 보완하는 AI 업무 워크스페이스.

제품은 Electron 기반 desktop app이다. 주요 사용자는 개인 지식근로자이며, MVP 대표 시나리오는 보고서 작성 업무 프로젝트다.

핵심 차별화:

- Project-first AI: 채팅 목록이 아니라 업무 프로젝트가 중심이다.
- Task Session: 세션은 대화방이 아니라 에이전트 작업 실행 단위다.
- Layered Memory: 프로젝트, 사용자, 조직 지식을 계층화한다.
- Evolving Workflow: 보고서 작성 workflow가 사용자 피드백으로 개선된다.
- Local-first Workspace: 로컬 파일을 1차 맥락 소스로 사용한다.

## 3. 디자인 목표

### 3.1 UX Goals

- 사용자는 현재 어떤 프로젝트 맥락에서 작업 중인지 즉시 알 수 있어야 한다.
- 사용자는 에이전트가 어떤 작업을 어느 단계까지 진행했는지 파악할 수 있어야 한다.
- 사용자는 어떤 자료가 내부 자료이고 어떤 자료가 웹 기반 외부 근거인지 구분할 수 있어야 한다.
- 사용자는 자동 저장된 프로젝트 memory와 승인 필요한 장기 memory를 구분할 수 있어야 한다.
- 사용자는 작업 완료 후 결과물, 사용 자료, memory 업데이트, workflow 개선 제안을 한곳에서 확인할 수 있어야 한다.

### 3.2 Visual Goals

- 조용하고 실무적인 desktop productivity app처럼 보여야 한다.
- SaaS marketing page처럼 보이면 안 된다.
- 정보 밀도가 높지만 산만하지 않아야 한다.
- 복잡한 agent 내부 동작은 일반 사용자에게 업무 단계로 번역되어야 한다.
- 고급 로그와 tool/MCP 정보는 권한 있는 사용자에게만 보이는 확장 영역으로 둔다.

### 3.3 Prototype Goals

High-fidelity prototype은 최소한 다음 흐름을 보여야 한다.

1. 앱 첫 화면에서 프로젝트 목록과 현재 프로젝트를 확인한다.
2. "벤더 비교 보고서" 프로젝트를 선택한다.
3. 로컬 파일이 프로젝트 source로 첨부되어 있음을 확인한다.
4. 중앙 입력창에서 보고서 작성 task를 시작한다.
5. 보고서 작성 workflow의 현재 단계를 본다.
6. 승인 대기 항목에서 사용자 memory 저장 제안을 검토한다.
7. 최종 보고서 artifact와 업데이트된 project memory를 확인한다.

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
- 1024px 이하에서는 좌측 sidebar를 compact mode로 전환할 수 있어야 한다.
- fixed-size control은 hover, badge, 긴 텍스트 때문에 크기가 변하지 않아야 한다.

## 5. 사용자와 권한

### 5.1 General User

일반 사용자는 프로젝트, 작업 세션, 산출물, memory 승인 중심으로 앱을 사용한다.

볼 수 있는 것:

- 프로젝트 목록
- 프로젝트 대시보드
- 작업 세션 진행 단계
- 첨부 파일과 외부 근거
- 산출물
- 승인 대기 항목
- 프로젝트 memory
- 승인된 user memory

숨겨야 하는 것:

- raw tool call
- MCP 상세 payload
- agent prompt 상세
- reasoning trace에 가까운 내부 로그

### 5.2 Advanced User

고급 사용자는 workflow와 실행 로그를 더 깊게 볼 수 있다.

추가로 볼 수 있는 것:

- tool call summary
- MCP 호출 이력
- 참조 source id
- step input/output refs
- workflow step 설정
- skill 구성
- tool permission

### 5.3 Organization Admin

MVP에서는 조직 관리자는 실제 구현 대상이 아니라 확장 가능성을 보여주는 placeholder 수준으로만 다룬다.

향후 관리 대상:

- 조직 workflow template
- 조직 knowledge store
- MCP allowlist
- 권한 정책
- 감사 로그

## 6. 화면 목록과 우선순위

| ID | Screen | Priority | Purpose |
|---|---|---|---|
| S01 | Workspace Home | P0 | 앱 첫 화면, 프로젝트 전환, 새 작업 시작 |
| S02 | Project Create / Setup | P0 | 새 업무 프로젝트 생성과 초기 파일 첨부 |
| S03 | Project Dashboard | P0 | 현재 프로젝트의 목표, 세션, memory, source 요약 |
| S04 | Task Session Detail | P0 | 작업 실행 단위의 상태, 단계, 결과 확인 |
| S05 | Report Workflow Run | P0 | 보고서 작성 workflow 진행 화면 |
| S06 | Approval Inbox | P0 | 답변/승인/검토 항목 처리 |
| S07 | Artifact Viewer | P0 | 보고서 초안/최종본/리뷰 결과 확인 |
| S08 | Source Library | P1 | 로컬 파일과 웹 근거 관리 |
| S09 | Memory Ledger | P1 | 프로젝트/user memory 확인과 수정 |
| S10 | Workflow Template Detail | P1 | workflow 개선 제안과 template version 확인 |
| S11 | Advanced Execution Log | P2 | 고급 권한 사용자용 실행 로그 |
| S12 | Settings | P2 | storage, permission, model/tool 설정 |

High-fidelity 생성은 P0 화면을 우선한다. P1 화면은 주요 panel 또는 modal 수준으로 포함해도 된다.

## 7. Global App Shell

앱의 기본 구조는 3-column layout이다.

```txt
┌─────────────────────────────────────────────────────────────┐
│ Top Bar                                                     │
│ Workspace / Search / Approval Alert / Settings              │
├───────────────┬───────────────────────────────┬─────────────┤
│ Left Sidebar  │ Main Workspace                 │ Right Panel │
│               │                               │             │
│ Projects      │ Task input                     │ Context     │
│ Recent        │ Active sessions                │ Memory      │
│ Filters       │ Waiting approvals              │ Sources     │
│               │ Completed sessions             │ Decisions   │
└───────────────┴───────────────────────────────┴─────────────┘
```

### 7.1 Top Bar

목적:

- 현재 workspace 표시
- 전역 검색
- 승인 대기 알림
- 설정 접근

구성:

- Workspace name
- Search field
- Approval notification button
- Advanced mode indicator if enabled
- Settings button

High-fidelity 요구:

- 높이 52-60px
- 하단 border로 본문과 구분
- 검색창은 과하게 크지 않게 배치
- 승인 대기 알림은 숫자 badge로 표시

### 7.2 Left Sidebar

목적:

- 프로젝트 탐색과 전환
- 프로젝트 상태 필터

권장 너비:

- Default: 260-300px
- Compact: 72-88px

구성:

- New Project button
- Project list
- Recent projects
- Favorite projects
- Status filters
  - 진행 중
  - 사용자 답변 대기
  - 승인 대기
  - 완료
  - 보관됨

High-fidelity 요구:

- 프로젝트가 1차 탐색 단위임이 명확해야 한다.
- 세션 목록을 좌측의 주인공으로 만들지 않는다.
- 각 project item에는 title, status dot, waiting count, updated time을 표시한다.
- 긴 프로젝트명은 1줄 ellipsis로 처리한다.

### 7.3 Main Workspace

목적:

- 새 task 시작
- 진행 중 task session 확인
- 사용자 action 필요한 항목 확인
- 최근 완료 task 확인

구성:

- Current project header
- New task input
- Recommended task chips
- Active task sessions
- Waiting approvals
- Recent completed sessions

High-fidelity 요구:

- 첫 화면에서 "무엇을 할 수 있는지"가 아니라 "현재 업무가 어디까지 왔는지"가 먼저 보여야 한다.
- 새 작업 입력창은 중요하지만 화면 전체를 지배하면 안 된다.
- task session card는 상태와 현재 workflow step이 빠르게 읽혀야 한다.

### 7.4 Right Context Panel

목적:

- 현재 프로젝트 맥락 표시
- 프로젝트 memory와 source를 즉시 확인

권장 너비:

- Default: 340-400px
- Collapsed: 48px icon rail

구성:

- Project goal
- Current state
- Key decisions
- Project memory
- Attached files
- External evidence
- Recent updates

High-fidelity 요구:

- 우측 panel은 보조 맥락 영역이다. 중앙 작업 영역보다 시각적으로 무거우면 안 된다.
- memory, file, evidence는 tab 또는 segmented control로 전환 가능하다.
- 내부 자료와 외부 근거를 명확히 구분한다.

## 8. Screen Specifications

## S01. Workspace Home

### Purpose

사용자가 앱을 열었을 때 진행 중인 업무 프로젝트와 처리해야 할 항목을 즉시 확인한다.

### Primary Content

- 좌측 프로젝트 목록
- 중앙 현재 프로젝트 요약
- 새 작업 입력
- 진행 중 task session
- 승인 대기 항목
- 최근 완료 task
- 우측 프로젝트 memory/source 요약

### Wireframe Requirements

- 3-column layout을 사용한다.
- 좌측에서 프로젝트를 선택하면 중앙과 우측이 해당 프로젝트로 갱신되는 구조를 보여준다.
- 중앙 상단에는 current project header와 task input이 있다.
- 중앙 하단에는 task session groups가 있다.
- 승인 대기 항목은 화면에서 빠르게 눈에 띄어야 한다.

### High-Fidelity Requirements

- 실제 업무 도구처럼 차분한 시각 톤을 사용한다.
- 프로젝트 card/list item은 작은 상태 badge를 포함한다.
- 진행 중 task session은 workflow progress indicator를 포함한다.
- 완료 task는 덜 강조하되 결과물 접근이 가능해야 한다.

### Empty State

프로젝트가 없을 때:

- 중앙에는 "새 업무 프로젝트 만들기" primary action
- 예시 프로젝트 template 2-3개
  - 벤더 비교 보고서
  - 시장 조사 보고서
  - 내부 검토 보고서
- 마케팅 문구가 아니라 바로 생성 가능한 업무 template으로 보여준다.

## S02. Project Create / Setup

### Purpose

새 업무 프로젝트를 만들고 초기 맥락을 구성한다.

### Primary Content

- Project name
- Project goal
- Project type
- Initial files
- Default workflow
- Privacy/storage indication

### Wireframe Requirements

- modal 또는 full-page setup 둘 다 가능하다.
- MVP high-fidelity에서는 full-page setup보다 compact modal/drawer가 적합하다.
- 파일 첨부 영역은 drag-and-drop을 지원하는 형태로 표현한다.

### Fields

- 프로젝트 이름
- 업무 목표
- 예상 산출물
- 관련 파일 첨부
- 기본 workflow 선택
- 웹 검색 허용 여부

### High-Fidelity Requirements

- 단계가 너무 많아 보이면 안 된다.
- 파일 첨부 후 source parsing/indexing 상태를 표시한다.
- local-first 메시지는 짧게 표시한다.

Example copy:

```txt
이 프로젝트의 파일과 작업 이력은 기본적으로 이 기기에 저장됩니다.
```

## S03. Project Dashboard

### Purpose

현재 프로젝트의 상태와 누적된 업무 맥락을 확인한다.

### Primary Content

- Project goal
- Current state
- Active task sessions
- Waiting approvals
- Key decisions
- Project memory
- Sources
- Artifacts

### Wireframe Requirements

- 프로젝트 title과 상태가 상단에 고정되어야 한다.
- task session, source, memory, artifact가 같은 화면 안에서 연결되어 보이게 한다.
- 정보는 반복 card로 표현하되 card 안에 또 card를 중첩하지 않는다.

### High-Fidelity Requirements

- 프로젝트 상태는 status badge로 표시한다.
- "최근 업데이트된 memory"를 눈에 띄게 표시한다.
- source와 artifact는 아이콘으로 빠르게 구분한다.
- 프로젝트 dashboard는 지나치게 장식적이면 안 된다.

## S04. Task Session Detail

### Purpose

하나의 작업 실행 단위가 어떤 목표로 시작되었고, 현재 어디까지 진행되었으며, 어떤 결과를 만들었는지 확인한다.

### Primary Content

- Task title
- Original request
- Normalized goal
- Acceptance criteria
- Workflow progress
- Current step
- Required user action
- Generated artifacts
- Updated memory
- Completion report

### Wireframe Requirements

- 상단에는 task objective와 상태가 있다.
- 중앙에는 workflow step timeline이 있다.
- 하단 또는 우측에는 생성 artifact와 memory update가 있다.
- 사용자 action이 필요한 경우 화면 상단 또는 중앙에 명확한 callout으로 표시한다.

### High-Fidelity Requirements

- "대화"보다 "실행 상태"가 주인공이어야 한다.
- stepper는 업무 용어를 사용한다.
  - 지시 정리
  - 내부 자료 분석
  - 웹 근거 보완
  - 초안 작성
  - 리뷰
  - 완료 보고
- 실패나 대기 상태는 원인과 다음 action을 함께 보여준다.

## S05. Report Workflow Run

### Purpose

보고서 작성 workflow의 단계별 실행을 보여준다.

### Primary Content

- Workflow name
- Workflow version
- Step status
- Step summary
- Inputs used
- Outputs generated
- Approval checkpoints

### Wireframe Requirements

- 단계 목록은 vertical timeline 또는 horizontal stepper로 표현한다.
- 현재 단계는 명확히 강조한다.
- 완료된 단계는 생성 결과에 접근할 수 있어야 한다.
- 고급 사용자를 위한 "상세 로그 보기" 진입점은 접힌 상태로 둔다.

### High-Fidelity Requirements

- workflow step은 일반 사용자에게 agent 이름보다 업무 단계로 먼저 보여준다.
- agent role은 보조 metadata로 표시한다.
- 각 단계의 output은 작은 artifact link 또는 summary row로 보여준다.

Example step row:

```txt
내부 자료 분석
완료됨 · 4개 파일 분석 · 3개 근거 부족 항목 발견
```

## S06. Approval Inbox

### Purpose

사용자가 답변하거나 승인해야 하는 항목을 한곳에서 처리한다.

### Primary Content

- 승인 대기 목록
- 항목 유형
- 위험도
- 제안 내용
- 근거
- 선택 가능한 action

### Approval Types

- 사용자 답변 요청
- memory 저장
- workflow 변경
- 웹 검색 허용
- 파일 접근 허용
- 외부 write action

### Wireframe Requirements

- 승인 항목은 list/detail 구조가 적합하다.
- 좌측 list, 우측 detail 또는 modal detail을 사용할 수 있다.
- detail에는 proposed action, reason, source refs, alternatives가 있어야 한다.

### High-Fidelity Requirements

- 승인 버튼은 명확해야 한다.
- 위험도가 높은 action은 색상과 문구로 구분한다.
- "승인", "이번 프로젝트에만 저장", "거부" 같은 대안을 표시한다.
- memory 저장 승인 항목은 실제 저장될 문장을 그대로 보여줘야 한다.

Example memory approval:

```txt
사용자 메모리로 저장할까요?

"사용자는 임원 보고서 첫 페이지에 5줄 요약과 의사결정 요청사항을 먼저 배치하는 것을 선호합니다."

근거:
벤더 비교 보고서 리뷰 단계에서 사용자가 동일한 수정 요청을 제공했습니다.

[승인] [이번 프로젝트에만 저장] [거부]
```

## S07. Artifact Viewer

### Purpose

보고서 초안, 최종 보고서, 리뷰 결과, 완료 보고를 확인하고 비교한다.

### Primary Content

- Artifact list
- Artifact content
- Version selector
- Source/citation map
- Review findings
- Export/copy actions

### Wireframe Requirements

- 문서 content가 주인공인 넓은 reading/editing area가 필요하다.
- 우측 또는 하단에 source/citation panel을 둔다.
- draft/final version을 전환할 수 있어야 한다.

### High-Fidelity Requirements

- 문서 영역은 깨끗하고 읽기 좋아야 한다.
- 보고서 본문과 시스템 metadata를 시각적으로 분리한다.
- 내부 자료 기반 근거와 외부 웹 근거를 badge로 구분한다.
- review finding은 본문 옆 comment처럼 표시하거나 별도 panel에 표시한다.

## S08. Source Library

### Purpose

프로젝트에 연결된 로컬 파일과 웹 근거를 관리한다.

### Primary Content

- Attached local files
- Indexed status
- Parsed summary
- Web evidence
- Source trust level
- Last used task

### Wireframe Requirements

- table 또는 dense list가 적합하다.
- source type, title, status, last indexed, used in을 보여준다.
- 파일 preview와 summary를 열 수 있어야 한다.

### High-Fidelity Requirements

- 로컬 파일과 웹 자료를 명확히 구분한다.
- indexing 상태를 작고 명확한 badge로 표시한다.
- 외부 source는 날짜와 domain을 표시한다.

## S09. Memory Ledger

### Purpose

프로젝트 memory와 user memory를 확인하고 관리한다.

### Primary Content

- Project memory
- User memory proposals
- Approved user memory
- Memory source refs
- Confidence
- Status
- Superseded/archived entries

### Wireframe Requirements

- memory는 단순 노트가 아니라 ledger처럼 이력과 출처가 있어야 한다.
- scope별 tab이 필요하다.
  - Project
  - User
  - Organization
- 각 memory entry는 source와 created_from_task를 표시한다.

### High-Fidelity Requirements

- 자동 저장된 project memory와 승인된 user memory를 색상/label로 구분한다.
- 오래된 memory나 superseded memory는 낮은 강조도로 표시한다.
- "왜 저장되었는지"를 확인할 수 있는 source link를 제공한다.

## S10. Workflow Template Detail

### Purpose

보고서 작성 workflow의 단계와 개선 제안을 확인한다.

### Primary Content

- Template name
- Version
- Steps
- Agent roles
- Skills
- Tool permissions
- Approval policy
- Change proposals

### Wireframe Requirements

- 일반 사용자 view와 advanced view를 분리한다.
- 일반 view는 단계와 목적 중심이다.
- advanced view는 skill/tool/approval condition을 표시한다.

### High-Fidelity Requirements

- workflow를 node canvas처럼 복잡하게 만들지 않는다.
- MVP에서는 ordered step list가 적합하다.
- workflow improvement proposal은 before/after diff처럼 보여준다.

Example improvement:

```txt
제안: 임원 보고서 리뷰 단계에 "첫 페이지 의사결정 요약 확인" 기준을 추가

적용 대상:
보고서 작성 workflow v1 -> v2

[적용] [나중에] [거부]
```

## S11. Advanced Execution Log

### Purpose

고급 권한 사용자가 agent 실행의 상세 근거와 tool call을 확인한다.

### Primary Content

- Step input refs
- Step output refs
- Tool call summary
- MCP calls
- File access
- Web search query
- Errors/retries

### Wireframe Requirements

- 일반 화면에 기본 노출하지 않는다.
- task session detail 안의 collapsible section 또는 별도 drawer로 둔다.
- raw payload는 기본적으로 접는다.

### High-Fidelity Requirements

- 권한이 필요한 기능임을 lock icon 또는 permission label로 표현한다.
- technical log는 monospace와 table을 부분적으로 사용할 수 있다.
- 민감 정보는 masking된 예시로 표시한다.

## S12. Settings

### Purpose

앱 storage, privacy, model/tool, web search, advanced mode 설정을 관리한다.

### Primary Content

- Local storage path
- Project file access policy
- Web search policy
- Memory approval policy
- Advanced log visibility
- MCP/tool configuration placeholder

### Wireframe Requirements

- MVP high-fidelity에서는 전체 settings보다 필요한 일부 panel만 표현해도 된다.
- 설정은 일반 사용자에게 과도하게 기술적으로 보이면 안 된다.

## 9. 핵심 컴포넌트

### 9.1 Project List Item

정보:

- Project title
- Status
- Waiting count
- Last updated
- Favorite indicator

상태:

- selected
- active
- waiting_user
- waiting_approval
- completed
- archived

### 9.2 Task Session Card

정보:

- Task title
- Status
- Current step
- Progress
- Required action
- Artifact count
- Last updated

상태:

- running
- waiting_user_input
- waiting_approval
- completed
- failed

### 9.3 Workflow Stepper

정보:

- Step name
- Agent role
- Status
- Summary
- Output refs

상태:

- pending
- running
- blocked
- completed
- failed
- skipped

### 9.4 Approval Card

정보:

- Approval type
- Risk level
- Proposed action
- Reason
- Source refs
- Alternatives

Actions:

- Approve
- Save to project only
- Reject
- Ask follow-up

### 9.5 Source Item

정보:

- Source title
- Source type
- Trust level
- Indexing status
- Last indexed
- Used in task

Source type labels:

- Local file
- Folder
- Web page
- Search result
- User input
- Generated artifact

### 9.6 Memory Entry Row

정보:

- Scope
- Kind
- Content
- Status
- Confidence
- Source refs
- Created from task
- Updated time

상태:

- auto_saved
- proposed
- approved
- rejected
- archived
- superseded

### 9.7 Artifact Link / Artifact Card

정보:

- Artifact title
- Type
- Status
- Version
- Created by step
- Source count

Artifact types:

- Report brief
- Source summary
- Draft report
- Review findings
- Final report
- Completion report

### 9.8 Context Panel Tabs

Tabs:

- Memory
- Sources
- Decisions
- Evidence
- Artifacts

규칙:

- tab label은 짧게 유지한다.
- badge count를 사용할 수 있다.
- panel이 좁아질 때 icon-only mode를 지원한다.

## 10. 상태와 빈 화면

### 10.1 Loading States

- 파일 indexing 중
- workflow step 실행 중
- web evidence 검색 중
- artifact 생성 중
- memory update 중

Loading UI 원칙:

- spinner만 보여주지 않는다.
- 현재 수행 중인 업무 단계와 예상 output을 짧게 표시한다.

Example:

```txt
내부 자료 분석 중
4개 파일에서 요구사항, 제약, 가격 조건을 확인하고 있습니다.
```

### 10.2 Empty States

프로젝트 없음:

- 새 프로젝트 생성 CTA
- 업무 template 예시

파일 없음:

- 파일 첨부 CTA
- "이 프로젝트의 로컬 자료가 1차 맥락으로 사용됩니다" 설명

작업 세션 없음:

- 새 작업 입력
- 추천 task

memory 없음:

- "작업을 실행하면 프로젝트 memory가 여기에 축적됩니다"

### 10.3 Error States

- 파일 파싱 실패
- workflow step 실패
- 웹 검색 실패
- artifact 생성 실패
- memory 저장 실패

Error UI 원칙:

- 실패 원인을 사람이 이해할 수 있게 설명한다.
- 다시 시도, 건너뛰기, 사용자에게 질문하기 등 복구 action을 제공한다.

### 10.4 Waiting States

사용자 답변 대기:

- 필요한 질문을 명확히 표시한다.
- 답변 입력 field를 가까이 둔다.

승인 대기:

- 승인 대상과 영향 범위를 표시한다.
- 위험도와 대안을 표시한다.

## 11. High-Fidelity Visual Direction

### 11.1 Tone

시각 톤:

- 신뢰감 있는 업무 도구
- 조용한 생산성 app
- 데이터와 문서 중심
- 과도한 장식 없음
- 가볍지만 장난스럽지 않음

피해야 할 것:

- 마케팅 hero layout
- 큰 일러스트 중심 화면
- 장식용 gradient blob
- 카드 안에 카드가 반복되는 구조
- 채팅앱처럼 대화 bubble만 중심인 화면
- 지나치게 어두운 dashboard
- 한 가지 색상 계열만 반복하는 palette

### 11.2 Layout Density

- 정보 밀도는 높게 유지한다.
- section 간 간격은 16-24px 범위로 둔다.
- 반복 list item 높이는 52-84px 범위가 적합하다.
- 주요 panel은 명확히 나누되, floating card를 남발하지 않는다.
- page section은 full-width band 또는 unframed layout으로 구성한다.

### 11.3 Typography

권장:

- System font stack
- Body: 14px
- Secondary text: 12-13px
- Section title: 13-15px semibold
- Page title: 20-24px
- Dense table/list: 12-13px

규칙:

- viewport width에 따라 font-size를 scale하지 않는다.
- letter spacing은 0을 기본으로 한다.
- button text가 넘치지 않도록 min-width와 ellipsis를 사용한다.

### 11.4 Color Tokens

권장 light theme token:

```txt
Background: #F6F7F8
Surface: #FFFFFF
Surface Subtle: #F1F3F5
Border: #DDE1E6
Border Strong: #C6CCD4
Text Primary: #20242A
Text Secondary: #606975
Text Muted: #8A94A3

Accent: #2563EB
Accent Soft: #E8F0FF
Success: #2F8A5B
Success Soft: #E8F6EE
Warning: #B7791F
Warning Soft: #FFF4D8
Danger: #C2413A
Danger Soft: #FCEBEA
Advanced: #7C3AED
Advanced Soft: #F1EAFE
External Evidence: #0F766E
Internal Source: #475569
```

사용 원칙:

- Accent color는 주요 action과 selected state에만 사용한다.
- 상태 색상은 badge와 작은 indicator 중심으로 사용한다.
- 화면 전체가 파란색, 보라색, 회색 한 계열로만 보이지 않게 한다.

### 11.5 Shape and Elevation

- Card border radius: 6-8px
- Button radius: 6px
- Panel radius: 0-8px, app shell에서는 직선 경계 선호
- Shadow는 최소화한다.
- Border와 background contrast로 구조를 만든다.

### 11.6 Icons

가능하면 lucide icon을 사용한다.

권장 icon mapping:

- Project: FolderKanban
- New: Plus
- Search: Search
- Approval: Bell 또는 CircleAlert
- Settings: Settings
- Running: Loader 또는 Activity
- Waiting: Clock
- Completed: CheckCircle2
- Failed: XCircle
- File: FileText
- Local source: HardDrive
- Web evidence: Globe
- Memory: Database
- Decision: CheckSquare
- Workflow: GitBranch
- Advanced log: ListTree 또는 Terminal
- Locked advanced view: LockKeyhole
- Review: ShieldCheck
- Edit workflow: SlidersHorizontal

아이콘 버튼에는 tooltip을 제공한다.

## 12. Interaction Requirements

### 12.1 Project Switching

- 좌측 project item 클릭 시 중앙/우측 context가 즉시 전환된다.
- 진행 중 task가 있는 프로젝트는 status dot과 count를 표시한다.
- 승인 대기 항목이 있는 프로젝트는 별도 badge를 표시한다.

### 12.2 Task Creation

- 중앙 task input에서 자연어 요청을 입력한다.
- 앱은 적합한 workflow를 제안한다.
- 보고서 작성 요청이면 report writing workflow를 기본 선택한다.
- 사용자는 workflow를 그대로 실행하거나 간단 옵션을 조정할 수 있다.

### 12.3 Workflow Progress

- step이 시작/완료/대기/실패될 때 UI가 갱신된다.
- 현재 단계는 중앙 task detail에서 강조한다.
- step summary는 사람이 이해하는 업무 언어로 작성한다.

### 12.4 Approval Handling

- 승인 대기 항목은 Top Bar badge, Main Workspace section, Approval Inbox에서 확인할 수 있다.
- approval item을 열면 저장/실행될 내용과 근거가 보인다.
- 승인 후 관련 task session과 memory ledger가 갱신된다.

### 12.5 Memory Update

- Project memory 자동 업데이트는 완료 보고 화면에서 요약 표시한다.
- User memory 후보는 Approval Inbox로 보낸다.
- 승인된 memory는 이후 workflow 실행 시 context로 사용됨을 표시한다.

### 12.6 Source Traceability

- artifact나 memory entry에서 참조 source로 이동할 수 있어야 한다.
- 내부 source와 외부 evidence badge를 구분한다.
- 웹 evidence는 domain, date, retrieved_at을 표시한다.

## 13. Prototype Content

High-fidelity 생성 시 사용할 샘플 content는 다음을 권장한다.

### 13.1 Sample Project

```txt
Project: 벤더 비교 보고서
Goal: 2026년 하반기 도입할 고객지원 솔루션 후보를 비교하고 임원 의사결정용 보고서를 작성한다.
Status: 진행 중
```

### 13.2 Sample Sources

```txt
요구사항 정리.pdf
1차 회의록.md
벤더 A 견적서.xlsx
벤더 B 제안서.pdf
기존 계약 조건.docx
```

### 13.3 Sample Task Sessions

```txt
보고서 목적과 완료 기준 정리
벤더별 기능/가격 비교표 작성
시장 가격 외부 근거 보완
임원 보고서 초안 작성
완료 기준 기준 리뷰
최종 보고와 memory 업데이트
```

### 13.4 Sample Project Memory

```txt
보고서 독자는 COO와 재무팀장이다.
최종 보고서는 의사결정 중심이어야 하며, 기술 세부사항은 부록으로 분리한다.
가격 비교는 3년 총소유비용 기준으로 정리한다.
보안 심사 통과 가능성은 필수 평가 항목이다.
```

### 13.5 Sample User Memory Proposal

```txt
사용자는 임원 보고서 첫 페이지에 5줄 요약과 의사결정 요청사항을 먼저 배치하는 것을 선호합니다.
```

### 13.6 Sample Workflow Steps

```txt
1. 업무 지시 정리
2. 내부 자료 분석
3. 웹 근거 보완
4. 초안 작성
5. 리뷰
6. 완료 보고
```

## 14. High-Fidelity Required Screens

첫 high-fidelity 생성에서는 다음 6개 화면을 우선 만든다.

### 14.1 Home / Current Project Dashboard

필수 표현:

- 좌측 프로젝트 목록
- 중앙 새 작업 입력
- 진행 중 task session
- 승인 대기 항목
- 우측 memory/source panel

### 14.2 Project Create Modal

필수 표현:

- 프로젝트 이름과 목표 입력
- 파일 첨부
- 기본 workflow 선택
- local-first 안내

### 14.3 Task Session Detail - Running

필수 표현:

- 작업 목표
- 완료 기준
- workflow stepper
- 현재 단계
- 생성 중 artifact
- 고급 로그 접힘 영역

### 14.4 Approval Inbox - Memory Save

필수 표현:

- 승인 항목 list/detail
- memory 저장 제안
- 근거 source
- 승인/프로젝트에만 저장/거부 action

### 14.5 Artifact Viewer - Draft Report

필수 표현:

- 보고서 초안
- version selector
- source/citation panel
- review findings 진입점

### 14.6 Memory Ledger

필수 표현:

- project/user/organization tab
- project memory entries
- user memory proposal
- source refs
- status/confidence labels

## 15. Wireframe Acceptance Criteria

와이어프레임은 다음 조건을 만족해야 한다.

- 첫 화면에서 프로젝트가 1차 단위임이 명확하다.
- 세션이 대화가 아니라 task execution unit으로 보인다.
- 현재 프로젝트의 memory/source/context를 볼 수 있다.
- 보고서 작성 workflow의 단계가 드러난다.
- 승인 대기 항목이 별도 workflow로 보인다.
- 프로젝트 memory와 user memory 승인 후보가 구분된다.
- 로컬 내부 자료와 웹 외부 근거가 구분된다.
- 일반 사용자용 화면과 고급 로그 화면의 정보 레벨이 구분된다.

## 16. High-Fidelity Acceptance Criteria

High-fidelity 화면은 다음 조건을 만족해야 한다.

- 실제 desktop productivity app처럼 보인다.
- 마케팅 페이지나 일반 chat app처럼 보이지 않는다.
- 1440 x 900 기준에서 텍스트와 UI가 겹치지 않는다.
- 1280 x 800에서도 주요 workflow가 깨지지 않는다.
- 좌측, 중앙, 우측의 정보 계층이 명확하다.
- 버튼, badge, list item의 텍스트가 넘치지 않는다.
- 상태 색상은 기능적으로 쓰이며 장식적으로 남용되지 않는다.
- 내부 자료, 외부 근거, memory, artifact가 시각적으로 구분된다.
- 승인 action의 위험도와 영향 범위가 명확히 표현된다.
- 모든 icon button에는 의도를 알 수 있는 label 또는 tooltip이 있다.

## 17. Copy Guidelines

### 17.1 용어

사용자에게 노출할 기본 용어:

- 프로젝트
- 작업
- 진행 단계
- 승인 대기
- 프로젝트 메모리
- 첨부 파일
- 외부 근거
- 산출물
- 보고서 초안
- 완료 보고

고급 사용자에게만 노출할 용어:

- workflow template
- agent step
- skill
- tool call
- MCP
- execution log
- source ref

### 17.2 문체

- 간결하고 업무적인 문장
- 과도한 AI 홍보 문구 금지
- "똑똑한", "마법처럼", "혁신적인" 같은 표현 지양
- action 중심 문구 사용

좋은 예:

```txt
프로젝트 메모리에 저장됨
사용자 메모리로 저장하려면 승인이 필요합니다
내부 자료 4개를 분석했습니다
외부 근거가 부족한 항목 2개가 있습니다
```

피할 예:

```txt
AI가 당신의 업무를 완전히 바꿉니다
마법 같은 생산성을 경험하세요
```

## 18. Open Decisions for Design

아직 디자인 단계에서 확정해야 할 질문:

- Project create를 modal로 할지 full-page setup으로 할지
- 우측 context panel의 기본 tab을 Memory로 할지 Sources로 할지
- workflow stepper를 vertical timeline으로 할지 horizontal stepper로 할지
- Artifact Viewer에 직접 편집 기능을 넣을지, MVP에서는 read/review 중심으로 둘지
- Approval Inbox를 별도 화면으로 둘지, dashboard 내 panel과 drawer 조합으로 둘지
- Source Library를 P0 화면에 포함할지, 우측 panel의 확장으로 처리할지
- Advanced Execution Log를 task detail 내부 accordion으로 둘지 별도 drawer로 둘지

## 19. Recommended First Prototype Scope

첫 prototype은 다음 순서로 만드는 것을 권장한다.

1. Home / Current Project Dashboard
2. Task Session Detail with Report Workflow
3. Approval Inbox
4. Artifact Viewer
5. Memory Ledger
6. Project Create Modal

이 순서가 적합한 이유는 제품 차별화가 첫 화면, task execution, memory approval에서 가장 잘 드러나기 때문이다. Project Create는 중요하지만 제품의 차별화 자체보다는 진입 흐름이므로 마지막에 붙여도 된다.

## 20. Handoff Notes

와이어프레임 또는 high-fidelity 생성 작업을 시작할 때는 다음 문서를 함께 참고한다.

- `01-project-overview.md`: 제품 목표와 차별화
- `02-mvp-product-definition.md`: 정보 구조와 MVP workflow
- `03-data-model.md`: 데이터 entity와 상태 모델

UI 산출물은 데이터 모델의 entity와 연결되어야 한다.

예:

- Project list item은 Project를 표현한다.
- Task session card는 TaskSession을 표현한다.
- Workflow stepper는 AgentStepRun을 표현한다.
- Approval card는 ApprovalItem을 표현한다.
- Memory row는 MemoryEntry를 표현한다.
- Source item은 Source를 표현한다.
- Artifact viewer는 Artifact를 표현한다.
