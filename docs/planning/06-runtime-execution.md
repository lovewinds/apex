# 런타임 데이터 흐름

> 이 문서는 **anchor**입니다. 큰 흐름은 여기서 훑고, 단계별 상세는 각 섹션의 세부 문서 링크(`06-runtime-execution/`)로 진입하세요.

Phase를 만든 뒤 **Task 제안을 받고 → 확정하고 → 실행해 Result를 남기기까지**, 실제로 어떤 데이터가 어떤 순서로 생성·전이되는지, 그리고 그 흐름이 **실제 Agent 실행까지 가려면 어디서 API가 호출되는지**를 한곳에 모은 단일 출처다.

이 문서는 새 개념을 정의하지 않는다. 개념 정의의 출처는 [01 §7 핵심 개념](./01-project-overview/07-core-concepts.md)(특히 [§7.7 Task Execution](./01-project-overview/07-core-concepts.md#77-task-execution)·[§7.9 두 루프 매핑](./01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념)), 실행 정책은 [02 §8](./02-product-definition/08-task-execution-policy.md)([§8.2 제안 lifecycle](./02-product-definition/08-task-execution-policy.md#82-task-제안-lifecycle-내부-메커니즘-container-loop)·[§8.3 실행 lifecycle](./02-product-definition/08-task-execution-policy.md#83-task-실행-lifecycle-내부-메커니즘-execution-loop)), 엔티티·필드·불변조건은 [05 §3 Phase→Task→Agent](./05-data-model/03-phase-task-agent.md)다. 본 문서는 그 정적 정의를 **시간 축의 데이터 흐름**으로 엮는다.

용어 원칙: `Container Loop` / `Execution Loop` / `DAG` / `Execution Conductor`(실행 진행자) / `AgentInstance` / `Catalog`는 **내부 구현 개념**이고, 사용자 노출 어휘 매핑의 단일 출처는 [01 §7.9](./01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념)다. 이 문서는 런타임/데이터 흐름 문서이므로 05와 동일하게 내부 개념명을 그대로 쓴다.

> **범위 한정** — 이 문서는 **데이터 흐름**(엔티티 생성·전이)을 도식화하고, 각 단계에서 호출되는 **API는 지점(touchpoint)과 논리 시그니처만 표시**한다. 구체적 엔드포인트·요청/응답 페이로드 스키마·전송 프로토콜(REST/SSE/WS) 설계는 이 문서의 범위가 아니다(후속 과제).

## 핵심 한 줄

> `Phase 생성(루프 없음) → Container Loop(제안 데이터 생성) → 확정(정식 Task·AgentInstance·Flow) → Execution Loop(TaskExecution·AgentResult·ExecutionEvent) → TaskResult 확정(자료·메모리 반영)`. 모든 제안은 "제안 → 사용자 승인"이고, 확정 게이트는 Task Result 한 곳이다.

## 마스터 데이터 흐름

각 엣지 라벨은 그 전이에서 **생성/변경되는 엔티티·상태**와 `⟶API` **호출 지점**이다.

```mermaid
flowchart TD
    subgraph S0["0 · Phase 생성 (루프 없음)"]
        P0["AddPhaseModal 입력<br/>name · description"]
        P0 -->|"Phase{not_started} append<br/>· order 재계산"| P1["Phase 생성됨"]
    end

    subgraph S1["1 · Container Loop — Task 제안"]
        C0["의도(자연어) + 부모 컨텍스트<br/>(Project/Phase/현재 Task/자료)"]
        C0 -->|"⟶API createProposal()<br/>(CreateProposalInput)"| C1["Proposal 산출 ⓝ<br/>ProposalTask[] ·<br/>AgentInstance 후보 · Flow"]
        C1 -->|"⟶API refineProposal()<br/>· AgentEdits 델타"| C1
    end

    subgraph S2["2 · 확정"]
        F0["proposal 검토 (S16)"]
        F0 -->|"⟶API confirmProposal()<br/>· excluded 제외"| F1["정식 Task(ready)<br/>+ AgentInstance<br/>+ Flow"]
    end

    subgraph S3["3 · Execution Loop — 실행"]
        E0["실행 시작"]
        E0 -->|"⟶API startExecution()"| E1["TaskExecution(status: running)"]
        E1 -->|"⟶API executeAgentStep()<br/>(AgentStepRequest) ⇄<br/>AgentResult · ExecutionEvent"| E2["TaskResult<br/>(draft)"]
    end

    subgraph S4["4 · Result 확정"]
        R0["Result 검토 (S18)"]
        R0 -->|"⟶API confirmResult()"| R1["Task(completed)<br/>+ Knowledge / Memory /<br/>Decision 반영"]
    end

    P1 -->|"'Task 제안 받기'"| C0
    C1 -->|"proposal_pending"| F0
    F1 -->|"'실행'"| E0
    E2 -->|"waiting_approval"| R0
    R1 -.->|"모든 Task completed ⇒ Phase in_review · 다음 추천 Task"| P1
```

## 단계 요약

| 단계 | 트리거 (화면 · 프로토타입 핸들러) | 생성/전이 엔티티 | 상태 변화 | API touchpoint | 프로토타입 스크립트 지점 |
| --- | --- | --- | --- | --- | --- |
| 0. Phase 생성 | S04 "Phase 추가" → `AddPhaseModal` (`modals.jsx:208`) → onCreate (`app.jsx:463`) | `Phase` | `not_started` | — (루프 없음) | 실제 mutation (스크립트 아님) |
| 1. Container Loop | "Task 제안 받기" → `startProposal` (`app.jsx:403`) | `proposal`(후보 Task · AgentInstance 후보 · Flow 후보) | `proposal_pending` | `createProposal` · `refineProposal` | `buildDemoProposal`(`app.jsx:218`) · `PROPOSAL_DEMO`(`data.js:443`) |
| 2. 확정 | S16 "확정" → `confirmProposal` (`app.jsx:409`) | `Task` · `AgentInstance` · `Flow` | `proposal_pending → ready` | `confirmProposal` | 실제 mutation (`app.jsx:409`) |
| 3. Execution Loop | "실행" → S20 콘솔 (`ExecutionConsoleView`) | `TaskExecution` · `AgentResult` · `ExecutionEvent` · `TaskResult` | `ready → running → waiting_approval` | `startExecution` · `executeAgentStep` · `subscribeEvents` · `intervene` · `resolvePermission` · `answerClarification` | `buildConsoleEvents`(`project-view.jsx:1537`) · `buildResultFor`(`project-view.jsx:795`) |
| 4. Result 확정 | S18 "확정" → `TabResult.confirm` (`project-view.jsx:1382`) | `KnowledgeItem`/`Artifact` · `MemoryEntry` · `DecisionRecord` · `ApprovalItem` | `waiting_approval → completed`; Phase `active → in_review` | `confirmResult`/`rejectResult` · `applyChanges` · `saveMemory` · `resolveApproval` | 실제 mutation (`project-view.jsx:1382`) |

## API touchpoint 요약 (표시만)

논리 호출명과 반환 엔티티만 명시한다. **페이로드/엔드포인트/프로토콜 스펙은 범위 밖**이다(위 "범위 한정" 참조). 프로토타입은 전 구간 스크립트이며, 아래 호출 지점이 곧 실제 백엔드가 들어갈 자리다.

| 단계 | 논리 호출 | 의미 | 반환/효과 |
| --- | --- | --- | --- |
| 1 | `createProposal(parentRef, intentText)` | 의도+부모 컨텍스트로 Container Loop 기동 | `proposal`(후보 Task·AgentInstance·Flow) |
| 1 | `refineProposal(proposalId, instruction)` | 자연어로 제안 항목 수정 | 갱신된 `proposal` |
| 2 | `confirmProposal(proposalId)` | 제안 확정(excluded 제외) | 정식 `Task`·`AgentInstance`·`Flow` 영속화 |
| 3 | `startExecution(taskId)` | 확정 Task 실행 시작 | `TaskExecution(running)` |
| 3 | `executeAgentStep(executionId, stepId, request)` | **실제 Agent 1회 실행 경계**(LLM/도구 호출) | `AgentResult`(완료 응답) |
| 3 | `subscribeEvents(executionId)` | 실행 진행자 이벤트 스트림 구독 | `ExecutionEvent[]` 스트림 |
| 3 | `intervene(executionId, action)` | 능동 조율(건너뛰기·우선순위·일시정지/재개·지침 주입) | `user_intervention` 이벤트 |
| 3 | `resolvePermission(approvalId, decision)` | 인라인 권한 허용(R0 2단계) | 실행 재개/차단 |
| 3 | `answerClarification(executionId, answer)` | 명확화 질문 응답 | 실행 재개 |
| 4 | `confirmResult(taskId)` / `rejectResult(taskId)` | Task Result 단일 확정 게이트 | `TaskResult.confirmed` ⇔ `Task.completed` (또는 `rejected`→재실행) |
| 4 | `applyChanges` · `saveMemory(candidate)` · `resolveApproval` | Result의 자료/메모리/승인 반영 | `KnowledgeItem`/`Artifact`·`MemoryEntry`·`ApprovalItem` |

## 섹션 안내

| 섹션 | 다루는 범위 |
| --- | --- |
| **[§1 Container Loop 흐름](./06-runtime-execution/01-container-loop-flow.md)** | Phase 생성 직후 Task 제안 — 의도 입력·명확화 → proposal 산출(후보 Task·AgentInstance·Flow) → 자연어 수정 → 확정 전환. API touchpoint: `createProposal`·`refineProposal`·`confirmProposal` |
| **[§2 Execution Loop 흐름](./06-runtime-execution/02-execution-loop-flow.md)** | 확정 Task 실행 — TaskExecution 생성·실행 진행자 오케스트레이션·AgentResult·ExecutionEvent 스트림·TaskResult(draft). **실제 Agent 실행 경계 API** 집중 |
| **[§3 Result 반영 흐름](./06-runtime-execution/03-result-reflection-flow.md)** | TaskResult 확정 → 자료(KnowledgeItem/Artifact)·메모리(MemoryEntry)·결정(DecisionRecord)·승인(ApprovalItem) 반영, Phase in_review 전환 |

## 관련 불변조건 (요약)

이 흐름은 [05 §6.2 불변조건](./05-data-model/06-storage-invariants.md#62-주요-불변조건)을 지킨다. 특히:

- **Phase는 Result를 만들지 않는다** — 0단계는 어떤 실행/Result도 산출하지 않는다([05 §3.2](./05-data-model/03-phase-task-agent.md#32-phase)).
- **모든 Container Loop 산출물은 "제안 → 승인"** — 1단계 proposal은 2단계 확정 전엔 정식 데이터가 아니다(`proposal_pending`).
- **flow ⊆ agent_instances** — Flow(DAG)의 에이전트는 집합의 부분집합([05 §3.5](./05-data-model/03-phase-task-agent.md#35-flow--agentstep-실행-흐름--dag-s05)).
- **Task.state=completed ⇔ TaskResult confirmed** — 확정 게이트는 4단계 Task Result 한 곳([05 §3.8](./05-data-model/03-phase-task-agent.md#38-result--2계층-agentresult--taskresult)).
- **MVP는 단일 활성 Execution Loop** — 3단계 실행은 한 번에 하나만 활성([02 §8.6](./02-product-definition/08-task-execution-policy.md#86-실행-동시성과-쓰기-권한)).

## 읽는 순서

- 런타임 흐름을 처음 보는 사람: 이 anchor의 마스터 흐름 → [§1](./06-runtime-execution/01-container-loop-flow.md) → [§2](./06-runtime-execution/02-execution-loop-flow.md) → [§3](./06-runtime-execution/03-result-reflection-flow.md).
- "실제 Agent 실행까지"만 빠르게: [§2 Execution Loop 흐름](./06-runtime-execution/02-execution-loop-flow.md) 직행.
- 엔티티 정의와 함께 보려면: [05 §3](./05-data-model/03-phase-task-agent.md)을 옆에 두고 읽는다.
