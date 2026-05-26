# PRD: Developer Agent Workbench

## 1. Product Summary

Developer Agent Workbench는 개인 개발자가 로컬 코드베이스에서 AI agent에게 개발 작업을 맡기고, 요구사항 정리부터 코드 변경, 리뷰, 테스트, 완료 보고까지 한 흐름으로 관리하는 Electron 기반 desktop app이다.

이 제품은 IDE 자동완성이나 단발성 채팅 도구가 아니라, 개발자가 자연어로 맡긴 업무를 구조화된 작업 단위로 바꾸고, 각 단계의 진행 상황과 승인 지점을 명확히 보여주는 로컬 개발 작업 운영 도구다.

### One-liner

로컬 repo에서 개발 작업을 맡기면, AI가 요구사항을 정리하고, 계획을 세우고, 승인을 받고, 코드를 바꾸고, 리뷰와 테스트를 거쳐 완료 보고까지 남기는 개발자용 agent workbench.

## 2. Background

AI coding tool은 코드 작성 자체에는 빠르게 강해지고 있다. 하지만 실제 개발 업무는 코드 생성만으로 끝나지 않는다.

개발자는 보통 다음 흐름을 거친다.

1. 모호한 요구사항을 정리한다.
2. 코드베이스를 조사한다.
3. 수정 방향과 완료 기준을 정한다.
4. 코드를 변경한다.
5. 변경 내용을 리뷰한다.
6. 테스트를 실행하고 실패를 해석한다.
7. 변경 요약, 남은 리스크, PR 설명을 남긴다.

기존 채팅형 AI 도구는 이 흐름이 대화 로그 안에 묻히기 쉽다. 사용자는 AI가 지금 무엇을 하고 있는지, 어떤 판단을 했는지, 어디에서 승인이 필요한지, 작업이 정말 끝났는지 파악하기 어렵다.

Developer Agent Workbench는 이 문제를 해결하기 위해 채팅을 유지하되, 작업 상태, 승인, diff, 테스트 결과, 완료 보고서를 구조화된 UI로 제공한다.

## 3. Target User

### Primary User

개인 개발자로서 로컬 코드베이스에서 기능 개발, 버그 수정, 리팩토링, 테스트 보강을 자주 수행하는 사용자.

### User Characteristics

- Git, terminal, test command, diff, PR workflow에 익숙하다.
- IDE 또는 editor는 이미 사용하고 있으며, AI가 코드를 직접 고치는 것에 관심이 있다.
- 단순 코드 생성보다 작업의 안정성, 검증, 변경 근거, 리뷰 품질을 중요하게 본다.
- 팀 협업 기능보다는 자신의 로컬 repo에서 빠르게 작업을 처리하는 것이 우선이다.

### Initial Persona

**Solo/Startup Developer**

- 여러 repo를 오가며 빠르게 기능 수정과 버그 대응을 해야 한다.
- PR 리뷰어가 항상 있는 것은 아니므로 AI 리뷰와 테스트 요약이 유용하다.
- 작업을 맡긴 뒤에도 코드 변경 전 승인, dependency 추가 승인, 테스트 실행 결과 확인을 원한다.

## 4. Problem Statement

개발자는 AI에게 개발 작업을 맡기고 싶지만 다음 문제가 있다.

- 요청이 모호하면 AI가 잘못된 방향으로 코드를 수정할 수 있다.
- AI의 작업 계획, 진행 상태, 승인 지점이 채팅 안에 흩어진다.
- 파일 수정, dependency 추가, migration 생성 같은 위험 작업을 통제하기 어렵다.
- 코드가 변경되어도 요구사항을 충족했는지, 테스트가 충분한지 판단하기 어렵다.
- 작업이 끝난 뒤 변경 요약, 테스트 결과, 남은 리스크를 다시 정리해야 한다.

## 5. Goals

### Product Goals

- 자연어 요청을 개발자가 검토 가능한 작업 카드로 변환한다.
- 작업을 요구사항 정리, 코드 조사, 계획, 구현, 리뷰, 테스트, 보고 단계로 나누어 보여준다.
- 위험도가 있는 작업은 승인 대기 상태로 멈추고, 변경 이유와 영향을 설명한다.
- 코드 변경은 diff 중심으로 검토할 수 있게 한다.
- 테스트 결과와 리뷰 결과를 요약해 작업 완료 여부를 판단할 수 있게 한다.
- 완료 보고서를 commit message 또는 PR description으로 재사용할 수 있게 한다.

### UX Goals

- 사용자가 AI가 현재 무엇을 하고 있는지 항상 알 수 있어야 한다.
- 채팅은 유지하되, 핵심 상태와 산출물은 채팅 밖 구조화된 영역에 보여야 한다.
- 승인 요청은 단순 yes/no가 아니라 변경 예정 내용, 이유, 위험, 대안을 포함해야 한다.
- 초보적인 agent 용어보다 개발 workflow에 익숙한 표현을 사용한다.

## 6. Non-goals

MVP에서는 다음을 제외한다.

- 팀 협업 기능
- 클라우드 원격 실행
- GitHub PR 자동 생성
- Jira, Linear, Slack 등 외부 업무 도구 연동
- agent marketplace
- 복잡한 조직 권한 관리
- 비개발 직군용 workflow
- 완전한 IDE 대체

## 7. Core Differentiation

### 7.1 Coding Assistant가 아니라 Development Task Workbench

제품의 중심은 코드 자동완성이 아니라 개발 업무의 전체 lifecycle 관리다.

핵심 lifecycle:

1. 요청 접수
2. 요구사항 정리
3. 작업 단위 분해
4. 코드베이스 조사
5. 수정 계획 제안
6. 승인 요청
7. 코드 변경
8. 리뷰
9. 테스트
10. 완료 보고

### 7.2 Human-in-the-loop Approval

AI가 로컬 workspace에 영향을 주는 작업을 수행하기 전 사용자의 승인을 받는다.

승인 대상:

- 파일 수정
- dependency 추가
- DB migration 생성
- 오래 걸릴 수 있는 테스트/빌드 명령 실행
- git commit
- push
- PR 생성
- 외부 API 호출

### 7.3 Structured Artifacts

채팅 로그와 별도로 다음 산출물을 구조화해 보관한다.

- 요구사항 요약
- 완료 기준
- 작업 계획
- 관련 파일 목록
- 승인 요청
- diff
- 리뷰 결과
- 테스트 결과
- 완료 보고서
- PR description 초안

## 8. Primary User Scenario

### Scenario: 중복 Slack 알림 버그 수정

사용자가 로컬 repo를 등록한다.

```text
Project: billing-service
Path: ~/work/billing-service
Test command: npm test
Lint command: npm run lint
Typecheck command: npm run typecheck
```

사용자가 요청한다.

```text
Stripe webhook 재시도 시 Slack 알림이 중복 발송되는 문제를 조사하고 고쳐줘.
테스트도 추가해줘.
```

앱은 요청을 작업 카드로 변환한다.

```text
Goal:
같은 Stripe webhook event가 여러 번 들어와도 Slack 알림은 한 번만 발송되도록 수정한다.

Acceptance Criteria:
- 동일 event_id 중복 수신 시 Slack 알림 1회 생성
- 서로 다른 event_id는 각각 정상 처리
- 관련 테스트 추가
- 변경 요약과 남은 리스크 보고

Planned Steps:
1. 관련 코드 조사
2. 중복 발생 경로 확인
3. 수정 계획 제안
4. 코드 변경
5. 테스트 실행
6. 리뷰
7. 완료 보고
```

코드 조사 후 앱이 승인 요청을 띄운다.

```text
Approval Needed: Add DB migration

Proposal:
webhook_events.event_id에 unique constraint를 추가합니다.

Reason:
동시 요청이 들어올 경우 애플리케이션 레벨 체크만으로는 중복 발송을 완전히 막기 어렵습니다.

Planned Changes:
- migrations/20260519_add_unique_event_id.sql 추가
- webhook handler에서 duplicate key error 처리
- 중복 수신 테스트 추가

Risk:
- 운영 DB에 이미 중복 event_id가 있으면 migration 실패 가능

Actions:
[Approve] [Use app-level logic only] [Suggest another approach] [Stop]
```

사용자가 승인하면 agent가 코드를 수정하고, diff를 보여주고, 테스트를 실행하고, 리뷰 결과를 남긴다.

최종 보고:

```text
Done

Changes:
- Stripe event_id 기준 중복 처리 추가
- 중복 webhook 수신 시 Slack 알림 생성 생략
- 중복/정상 수신 테스트 추가

Files:
- src/webhooks/stripeWebhook.ts
- src/services/slackNotification.ts
- tests/stripeWebhook.test.ts

Verification:
- npm test passed
- npm run typecheck passed

Remaining Risk:
- 운영 DB에 기존 중복 event_id가 있는지는 확인하지 못함
- 배포 전 데이터 점검 권장
```

## 9. Information Architecture

### App-level Navigation

```text
┌─────────────────────────────────────────────────────────────────┐
│ Top Bar: Project Switcher | Branch | Agent Status | Settings     │
├───────────────┬───────────────────────────────────┬─────────────┤
│ Task Inbox    │ Conversation / Work Canvas         │ Inspector   │
│               │                                   │             │
│ In Progress   │ Chat + task messages               │ Task State  │
│ Needs Review  │ Agent updates                      │ Approvals   │
│ Done          │ User input                         │ Artifacts   │
│ Paused        │                                   │ Diff/Test   │
└───────────────┴───────────────────────────────────┴─────────────┘
```

### Main Sections

1. **Project Switcher**
   - 현재 로컬 repo 선택
   - repo path 표시
   - branch 표시
   - dirty state 표시

2. **Task Inbox**
   - 진행 중
   - 확인 필요
   - 초안 완료
   - 완료
   - 보류

3. **Conversation / Work Canvas**
   - 사용자 요청 입력
   - agent 진행 메시지
   - 요구사항 정리
   - 계획 제안
   - 승인 이후 실행 내역

4. **Inspector**
   - 작업 상태
   - 승인 요청
   - 관련 파일
   - diff
   - 리뷰 결과
   - 테스트 결과
   - 완료 보고서

## 10. Key Screens

### 10.1 Project Onboarding

목적: 사용자가 로컬 repo를 등록하고 기본 명령을 설정한다.

#### Required UI

- Repo path picker
- Project name input
- Detected tech stack
- Default commands
  - test
  - lint
  - typecheck
- Read-only scan permission explanation
- Primary CTA: `Create Project`

#### Empty State Copy

```text
Add a local repo to start delegating development tasks.
```

#### Acceptance Criteria

- 사용자는 로컬 경로를 선택할 수 있다.
- 앱은 git repo 여부를 감지한다.
- 앱은 package manager 또는 주요 설정 파일을 감지해 기본 명령을 제안한다.
- 사용자는 명령을 수정하거나 비워둘 수 있다.

### 10.2 Task Inbox

목적: 맡긴 개발 작업의 상태를 한눈에 보여준다.

#### Required UI

- 좌측 sidebar
- 상태 그룹
  - In Progress
  - Needs Approval
  - Draft Ready
  - Done
  - Paused
- 각 task item 표시 정보
  - 제목
  - 현재 단계
  - 마지막 업데이트 시간
  - branch 또는 repo
  - risk badge

#### Acceptance Criteria

- 확인이 필요한 작업은 `Needs Approval`에 자동으로 이동한다.
- 완료된 작업은 완료 보고서가 생성된 뒤 `Done`으로 이동한다.
- 보류된 작업은 보류 사유를 표시한다.

### 10.3 New Task

목적: 사용자가 자연어로 개발 작업을 맡긴다.

#### Required UI

- 대화 입력창
- 현재 project context 표시
- 선택 가능한 task mode
  - Bug fix
  - Feature
  - Refactor
  - Test
  - Docs
  - Explore only
- 첨부 가능한 context
  - file
  - folder
  - pasted error log
  - selected diff

#### Acceptance Criteria

- 사용자가 자연어 요청을 입력하면 앱은 즉시 실행하지 않고 요구사항 카드 초안을 생성한다.
- 사용자는 요구사항 카드의 목표, 가정, 완료 기준을 수정할 수 있다.
- 사용자가 승인하면 코드 조사 단계로 넘어간다.

### 10.4 Task Workspace

목적: 한 작업의 전체 진행 과정을 관리한다.

#### Required UI

- 중앙: conversation timeline
- 우측: task inspector
- 상단: task title, status, branch, risk level
- Step list
  - Requirement
  - Explore
  - Plan
  - Implement
  - Review
  - Test
  - Report
- Artifact tabs
  - Requirements
  - Plan
  - Files
  - Diff
  - Review
  - Test
  - Report

#### Acceptance Criteria

- 각 step은 상태를 가진다: pending, running, needs_approval, completed, failed, skipped.
- 사용자는 현재 step과 다음 step을 항상 볼 수 있다.
- agent message와 structured artifact가 연결되어야 한다.

### 10.5 Approval Center

목적: 사용자가 위험 작업을 검토하고 승인한다.

#### Required UI

- Approval card
- 변경 예정 내용
- 이유
- 영향 범위
- 위험
- 대안
- 되돌리기 가능 여부
- CTA
  - Approve
  - Ask for change
  - Choose alternative
  - Stop task

#### Approval Types

- File write
- Dependency install
- Migration
- Long-running command
- Git commit
- Push
- External API call

#### Acceptance Criteria

- 위험 작업 전에는 반드시 승인 상태로 멈춘다.
- 승인 카드에는 최소한 reason, planned changes, risk, actions가 포함되어야 한다.
- 사용자의 승인/거절/대안 선택은 task timeline에 기록된다.

### 10.6 Diff Review

목적: agent가 만든 코드 변경을 개발자가 검토한다.

#### Required UI

- 파일 목록
- unified 또는 split diff view
- 변경 요약
- agent note
- reviewer findings
- CTA
  - Accept changes
  - Request revision
  - Revert agent changes

#### Acceptance Criteria

- 사용자는 변경 파일 목록과 diff를 확인할 수 있다.
- 리뷰 agent의 지적 사항은 해당 파일 또는 라인과 연결된다.
- 사용자는 수정 요청을 남길 수 있고, 구현 agent는 그 요청을 반영한다.

### 10.7 Test Results

목적: 실행한 명령과 결과를 이해하기 쉽게 요약한다.

#### Required UI

- 실행한 command
- duration
- pass/fail status
- 요약
- 실패 로그 하이라이트
- 관련 파일 추천
- CTA
  - Retry
  - Fix failures
  - Mark as known issue

#### Acceptance Criteria

- 테스트 명령 실행 전 승인 정책을 따른다.
- 실패 시 전체 로그를 그대로 던지지 않고 핵심 실패 원인을 요약한다.
- 테스트 결과는 완료 보고서에 자동 포함된다.

### 10.8 Completion Report

목적: 작업 결과를 개발자가 바로 재사용 가능한 형태로 마감한다.

#### Required UI

- 변경 요약
- 변경 파일
- 검증 결과
- 남은 리스크
- follow-up
- commit message 초안
- PR description 초안
- CTA
  - Copy PR description
  - Create commit
  - Start follow-up task
  - Close task

#### Acceptance Criteria

- 완료 보고서는 task가 Done으로 이동하기 전 생성된다.
- 사용자는 보고서를 수정할 수 있다.
- 테스트가 실패했거나 실행되지 않은 경우 명확히 표시한다.

## 11. Agent Roles

MVP에서는 agent marketplace 없이 고정 역할을 제공한다.

### Requirement Agent

- 사용자 요청을 목표, 가정, 완료 기준으로 변환한다.
- 모호한 요청은 질문을 최소화하고 먼저 합리적인 초안을 제안한다.

### Explorer Agent

- 코드베이스를 read-only로 조사한다.
- 관련 파일, 호출 경로, 기존 패턴, 잠재적 위험을 찾는다.

### Planner Agent

- 수정 전략을 제안한다.
- 위험도가 있는 변경은 approval request를 생성한다.

### Implementer Agent

- 승인된 계획에 따라 파일을 수정한다.
- 기존 코드 스타일과 테스트 패턴을 따른다.

### Reviewer Agent

- diff 기준으로 버그, edge case, 회귀 가능성, 보안, migration 위험을 검토한다.

### Test Agent

- 승인된 명령을 실행한다.
- 실패 원인을 요약하고 수정 방향을 제안한다.

### Reporter Agent

- 완료 보고서, commit message, PR description 초안을 작성한다.

## 12. Functional Requirements

### Project Management

- 사용자는 로컬 git repo를 project로 등록할 수 있다.
- project는 path, name, default commands, preferred language, package manager 정보를 가진다.
- 앱은 현재 branch와 dirty state를 표시한다.

### Task Management

- 사용자는 project 안에서 task를 생성할 수 있다.
- task는 status, title, goal, acceptance criteria, risk level, current step을 가진다.
- task는 상태별 inbox에 자동 분류된다.

### Requirement Structuring

- 앱은 자연어 요청을 goal, assumptions, acceptance criteria, planned steps로 변환한다.
- 사용자는 구조화된 요구사항을 승인하거나 수정할 수 있다.

### Agent Execution

- 앱은 task 단계별로 agent run을 생성한다.
- 각 agent run은 status, input, output, artifacts, logs를 가진다.
- agent run 실패 시 실패 이유와 재시도 액션을 표시한다.

### Approval System

- 앱은 위험 작업 전 approval request를 생성한다.
- approval request는 type, reason, planned changes, risk, alternatives, status를 가진다.
- 사용자의 승인/거절/대안 선택은 timeline에 기록된다.

### Artifact Management

- task는 requirements, plan, file references, diff, review findings, test results, report artifacts를 가진다.
- artifact는 생성한 agent run과 연결된다.

### Diff Handling

- 앱은 agent가 변경한 파일 목록과 diff를 표시한다.
- 사용자는 diff를 승인하거나 수정 요청할 수 있다.

### Test Execution

- 앱은 project default command 또는 agent가 제안한 command를 실행할 수 있다.
- 오래 걸리거나 side effect가 있는 command는 approval이 필요하다.
- 결과는 pass/fail, duration, summary, raw log reference로 저장한다.

### Reporting

- 앱은 완료 시 변경 요약, 검증 결과, 남은 리스크, PR description 초안을 생성한다.
- 보고서는 task close 전 사용자가 수정할 수 있다.

## 13. Suggested Data Model

```ts
type Project = {
  id: string;
  name: string;
  path: string;
  defaultCommands: {
    test?: string;
    lint?: string;
    typecheck?: string;
  };
  packageManager?: "npm" | "pnpm" | "yarn" | "bun" | "pip" | "uv" | "cargo" | "go" | "unknown";
  createdAt: string;
  updatedAt: string;
};

type TaskStatus =
  | "in_progress"
  | "needs_approval"
  | "draft_ready"
  | "done"
  | "paused"
  | "failed";

type StepStatus =
  | "pending"
  | "running"
  | "needs_approval"
  | "completed"
  | "failed"
  | "skipped";

type Task = {
  id: string;
  projectId: string;
  title: string;
  userRequest: string;
  goal: string;
  assumptions: string[];
  acceptanceCriteria: string[];
  status: TaskStatus;
  currentStepId?: string;
  riskLevel: "low" | "medium" | "high";
  createdAt: string;
  updatedAt: string;
};

type TaskStep = {
  id: string;
  taskId: string;
  kind: "requirement" | "explore" | "plan" | "implement" | "review" | "test" | "report";
  title: string;
  status: StepStatus;
  startedAt?: string;
  completedAt?: string;
};

type ApprovalRequest = {
  id: string;
  taskId: string;
  stepId: string;
  type:
    | "file_write"
    | "dependency_install"
    | "migration"
    | "long_running_command"
    | "git_commit"
    | "push"
    | "external_api_call";
  reason: string;
  plannedChanges: string[];
  risks: string[];
  alternatives: string[];
  status: "pending" | "approved" | "rejected" | "changed";
  createdAt: string;
  resolvedAt?: string;
};

type Artifact = {
  id: string;
  taskId: string;
  stepId?: string;
  kind:
    | "requirements"
    | "plan"
    | "file_reference"
    | "diff"
    | "review"
    | "test_result"
    | "report";
  title: string;
  content: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
};
```

## 14. Visual Design Direction

### Product Feel

- 개발자용 생산성 도구
- 조용하고 정보 밀도가 높은 UI
- IDE와 issue tracker 사이의 느낌
- decorative hero나 마케팅성 화면보다 작업 중심 layout 우선

### Layout Principles

- 3-column layout을 기본으로 한다.
- 좌측은 task inbox, 중앙은 work canvas, 우측은 inspector다.
- card는 개별 task, approval, artifact preview에만 사용한다.
- nested card는 피한다.
- 작업 단계, 승인 상태, 테스트 결과는 색상과 icon을 함께 사용한다.

### Suggested Color Semantics

- Neutral: 기본 배경, panel, border
- Blue: 진행 중
- Amber: 확인 필요
- Green: 완료
- Red: 실패/위험
- Purple 사용은 제한한다. agent 앱이라는 이유만으로 보라색 gradient에 의존하지 않는다.

### Typography

- 개발자 도구에 맞는 sans-serif + monospace 조합
- 코드, command, file path는 monospace
- 작업 제목은 짧고 명확하게
- inspector 내부 heading은 compact하게 유지

### Icon Usage

lucide icon 기준:

- Inbox: task list
- Play: 실행
- Pause: 보류
- CheckCircle: 완료
- AlertTriangle: 승인/위험
- GitBranch: branch
- FileDiff: diff
- Terminal: command/test
- ClipboardCheck: report
- ShieldCheck: approval/safety

## 15. Wireframe Requirements

와이어프레임은 최소 다음 6개 화면을 포함한다.

1. Project Onboarding
2. Empty Project Dashboard
3. Task Inbox + New Task
4. Task Workspace
5. Approval Center state
6. Completion Report state

### Primary Workspace Wireframe

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Project: billing-service ▾   Branch: fix/webhook-duplicates   Settings    │
├─────────────────┬──────────────────────────────────────┬─────────────────┤
│ Tasks           │ Stripe webhook duplicate alert fix    │ Inspector       │
│                 │                                      │                 │
│ In Progress     │ Agent timeline                       │ Steps           │
│ - Webhook bug   │ - Requirement summary                │ ✓ Requirement   │
│ - Filter perf   │ - Explorer findings                  │ ✓ Explore       │
│                 │ - Plan proposal                      │ ! Plan          │
│ Needs Approval  │                                      │ ○ Implement     │
│ - Add migration │ User reply input                     │ ○ Review        │
│                 │                                      │ ○ Test          │
│ Done            │                                      │ ○ Report        │
│ - README setup  │                                      │                 │
│                 │                                      │ Approval        │
│                 │                                      │ Add migration   │
│                 │                                      │ [Approve]       │
└─────────────────┴──────────────────────────────────────┴─────────────────┘
```

## 16. MVP Success Metrics

### Activation

- 사용자가 repo를 등록하고 첫 task를 생성하는 비율
- 첫 task에서 요구사항 카드를 승인하는 비율

### Task Completion

- 생성된 task 중 Done까지 도달한 비율
- task당 평균 승인 횟수
- task당 평균 수정 요청 횟수

### Trust

- agent 변경 diff를 사용자가 승인한 비율
- 리뷰 agent가 지적한 항목 중 실제 수정된 비율
- 테스트 실패 후 자동 수정 성공률

### Retention

- 주당 생성 task 수
- 같은 project에서 반복 사용한 비율
- 완료 보고서 또는 PR description 사용률

## 17. MVP Milestones

### Milestone 1: Static Product Prototype

- IA 확정
- 핵심 화면 와이어프레임
- high-fidelity workspace 화면
- approval state 화면
- completion report 화면

### Milestone 2: Local Project MVP

- local repo 등록
- task 생성
- requirement card 생성
- step state UI
- approval request UI
- mock agent run

### Milestone 3: Real Agent Execution

- read-only code exploration
- file edit approval
- diff rendering
- test command execution
- test result summary

### Milestone 4: Review and Reporting

- review agent
- completion report
- PR description draft
- task history persistence

## 18. Open Questions

- 첫 지원 언어와 stack은 무엇으로 제한할 것인가?
- agent 실행 엔진은 자체 구현할 것인가, 기존 CLI/SDK를 wrapping할 것인가?
- 파일 수정 승인 정책은 모든 write마다 받을 것인가, task 단위로 받을 것인가?
- 테스트 명령은 항상 승인받을 것인가, project 설정으로 자동 허용할 것인가?
- 작업 중 사용자가 직접 editor에서 파일을 수정한 경우 diff 충돌을 어떻게 처리할 것인가?
- MVP에서 git commit까지 포함할 것인가, 완료 보고서까지만 제공할 것인가?

## 19. Recommended MVP Scope

첫 번째 구현은 다음 범위가 가장 적합하다.

- Electron desktop shell
- local repo 등록
- task inbox
- task workspace 3-column layout
- natural language request input
- requirement card
- step state machine
- approval card
- mock agent execution
- diff/test/report artifact UI

실제 코드 수정 agent는 초기 high-fidelity prototype 이후 붙이는 것이 좋다. 먼저 사용자가 “작업을 맡기고 상태를 관리하는 흐름”을 이해하고 신뢰하는지 검증해야 한다.
