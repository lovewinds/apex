> 상위 문서: [06. 런타임 데이터 흐름](../06-runtime-execution.md)

## 2. Execution Loop 흐름 — 확정 Task의 실행

[§1](./01-container-loop-flow.md)에서 확정된 Task(`state: ready`)를 실행하면 Execution Loop이 돈다. 이 절은 **"실제 Agent 실행까지"** 데이터가 어떻게 생성·전이되는지, 그리고 그 경계에서 호출되는 API를 따라간다. 개념·정책 출처는 [01 §7.6~§7.7](../01-project-overview/07-core-concepts.md#76-result)·[02 §8.3~§8.4](../02-product-definition/08-task-execution-policy.md#83-task-실행-lifecycle-내부-메커니즘-execution-loop), 엔티티 출처는 [05 §3.7~§3.9](../05-data-model/03-phase-task-agent.md#37-taskexecution-1회-실행-run)다.

### 2.1 역할과 엔티티

- **실행 진행자**(내부: Execution Conductor) — 오케스트레이션 **역할**(저장 엔티티 아님). 각 Agent에 실행을 요청하고 완료 응답을 조율해 TaskResult를 구성한다. 제안 단계의 Project Architect와 **별도 역할**([05 §3.9](../05-data-model/03-phase-task-agent.md#39-executionconductor-역할과-executionevent-s20-콘솔-스트림)).
- **TaskExecution** — 1회 실행 run record. `used_agent_instances` · `used_input_versions` 스냅샷으로 **재현성** 보존.
- **AgentResult** — 에이전트 1회 실행 산출(1급). `execution_request`(📨) ↔ `completion_response`(✅) 쌍. **개별 확정 게이트 없음**(MVP).
- **ExecutionEvent** — S20 콘솔에 흐르는 큐레이트 이벤트 스트림(`agent_request`·`agent_response`·`step_transition`·`conductor_message`·`user_intervention`·`permission_request`·`clarification`).
- **TaskResult(draft)** — AgentResult들을 조율해 구성한 결과 후보. 4단계([§3](./03-result-reflection-flow.md)) 확정 대상.

### 2.2 흐름 (오케스트레이션 시퀀스)

` executeAgentStep() `가 **실제 Agent 1회 실행 경계**(LLM·도구 호출)다.

```mermaid
sequenceDiagram
    actor U as 사용자
    participant C as 실행 진행자<br/>(Conductor)
    participant A as 에이전트<br/>(AgentInstance)
    participant S as 이벤트 스트림<br/>(S20 콘솔)

    U->>C: startExecution(taskId)
    Note over C: TaskExecution(running) 생성<br/>used_agent_instances ·<br/>used_input_versions 스냅샷

    loop Flow(DAG)의 각 AgentStep
        C->>S: agent_request 이벤트 (📨)
        C->>A: executeAgentStep() · req = AgentStepRequest
        Note over A: 입력 자료 직접 접근<br/>(tools_used · files_accessed = 드릴인 전용)

        opt 권한 필요 (permission_request ⚠)
            A-->>C: 권한 요청
            C->>S: permission_request 이벤트 (bubble up)
            U->>C: resolvePermission(approvalId, decision)
        end
        opt 정보 부족 (clarification)
            A-->>C: 명확화 질문
            C->>S: clarification 이벤트 (bubble up)
            U->>C: answerClarification(executionId, answer)
        end

        A-->>C: completion_response (✅) = AgentResult
        C->>S: agent_response 이벤트 (한 줄 롤업)

        opt 능동 조율
            U->>C: intervene(executionId, action)<br/>(건너뛰기·우선순위·일시정지/재개·지침 주입)
            C->>S: user_intervention 이벤트
        end
    end

    Note over C: AgentResult[] 조율<br/>→ TaskResult(draft)<br/>changes: ResultChange[]
    C->>U: 실행 완료 → waiting_approval (Result 검토 요청)
```

### 2.3 상태 전이 (TaskExecution)

```mermaid
stateDiagram-v2
    [*] --> running: startExecution()
    running --> waiting_user: 명확화 질문 / 권한 요청
    waiting_user --> running: answerClarification() / resolvePermission()
    running --> waiting_approval: TaskResult(draft) 산출
    running --> failed: 실행 실패 (changes는 노출)
    waiting_approval --> completed: confirmResult() (§3)
    failed --> waiting_approval: 사용자 확정/거부 판단
    running --> cancelled: 중단
    completed --> [*]
    cancelled --> [*]
    note right of running : AgentStepRequest → AgentResult → TaskResult
```

> Task의 `state`(흐름 노드)와 TaskExecution의 `status`(run record)는 다른 축이다. 위는 **TaskExecution.status**([05 §2.4](../05-data-model/02-enums.md))이며, Task.state는 실행 동안 `running`, 완료 후 `waiting_approval`→`completed`로 움직인다([02 §8.1](../02-product-definition/08-task-execution-policy.md#81-task-state)).

### 2.4 이벤트 가시성 — 2계층

ExecutionEvent는 `level`로 노출을 나눈다([05 §3.9](../05-data-model/03-phase-task-agent.md#39-executionconductor-역할과-executionevent-s20-콘솔-스트림), [02 §8.4](../02-product-definition/08-task-execution-policy.md#84-execution-visibility)).

- **Task 레벨**(`level: task`) — 오케스트레이션 스트림: 의뢰↔응답 한 줄 롤업·단계 전환·진행자↔사용자 대화·허용/질문 bubble up.
- **에이전트 드릴인**(`level: agent_drilldown`) — 그 에이전트 내부: 도구 호출(`tools_used`)·파일 접근(`files_accessed`)·추론·전체 응답. **도구·파일·추론은 드릴인에서만**.

### 2.5 API touchpoint (표시, 실제 실행 경계 강조)

| 호출 | 의미 | 반환/효과 |
| --- | --- | --- |
| `startExecution(taskId)` | 확정 Task 실행 시작 | `TaskExecution(running)` 생성 + 입력/에이전트 스냅샷 |
| **`executeAgentStep(executionId, stepId, request)`** | **실제 Agent 1회 실행 경계 — LLM·도구·파일 접근** | `AgentResult`(`execution_request`↔`completion_response`) |
| `subscribeEvents(executionId)` | 진행자 이벤트 스트림 구독 | `ExecutionEvent[]` 스트림(콘솔 렌더) |
| `intervene(executionId, action)` | 능동 조율(건너뛰기·우선순위·일시정지/재개·지침 주입) | `user_intervention` 이벤트, 단일 활성 Loop에 반영 |
| `resolvePermission(approvalId, decision)` | 인라인 권한 허용(R0 2단계: 1회/이 Task에서/거부) | 실행 재개 또는 차단 |
| `answerClarification(executionId, answer)` | 명확화 질문 응답 | 실행 재개 |

> 모든 능동 조율은 **실행 진행자를 통해서만** 반영되며, 개별 Agent와의 직접 채팅은 MVP 제외다([02 §8.3](../02-product-definition/08-task-execution-policy.md#83-task-실행-lifecycle-내부-메커니즘-execution-loop)). 권한 "항상 허용"·자동 rollback·자동 재시도·동시 실행은 R1+([02 §8.6~§8.7](../02-product-definition/08-task-execution-policy.md#86-실행-동시성과-쓰기-권한)).

### 2.6 핵심 데이터 구조 (최소)

전체 필드는 [05 §3.7~§3.8](../05-data-model/03-phase-task-agent.md#37-taskexecution-1회-실행-run)에 있다. 여기서는 각 요소의 **의미를 담는 핵심 1~2개 필드**만 concrete하게 본다(★ = 핵심). 구조 이름 표기 규칙은 [§1.6](./01-container-loop-flow.md#16-핵심-데이터-구조-최소)과 같다(05 정의는 절 번호, 신규는 **ⓝ**). 예시 값은 "2장 인터뷰" 시나리오.

**`executeAgentStep()`의 request** — 핵심은 *누가*(원본+수정 합친 에이전트) + *무엇을 하라*(의뢰). 이 `instruction`이 곧 AgentResult의 `execution_request`로 기록된다.

```jsonc
AgentStepRequest {                                               // ⓝ 단계 실행 요청
  "execution_id": "ex_07", "step_id": "st_2",
  "agent": AgentInstance {                                        // 05 §3.4 — ★ 실행될 에이전트(원본 + 수정 병합)
    "base":  CatalogRef { "catalog_id":"System.Interview", "version":"v0.1" },  // ⓝ
    "edits": AgentEdits { "instruction":["검색 출처 — 메이저 언론사 위주"] }       // ⓝ 이름 · 구조 05 §3.4
  },
  "instruction": "2장 핵심 경험 3가지를 인터뷰 질문으로 뽑아라"        // ★ 진행자가 보낸 의뢰(=execution_request)
  // (그 외: 접근 가능 입력 자료 ref)
}
```

**`AgentResult`의 형태** — 핵심은 **의뢰 ↔ 응답 한 쌍**. 1급 기록이지만 개별 확정 게이트는 없다.

```jsonc
AgentResult {                                                    // 05 §3.8.1
  "agent_id": "ai_int_21",
  "execution_request":  "2장 핵심 경험 3가지를 인터뷰 질문으로 뽑아라",  // ★ 📨 받은 의뢰
  "completion_response":"질문 8개 초안 작성. 핵심 경험 3축으로 그룹화"     // ★ ✅ 완료 응답
  // (드릴인 전용: tools_used, files_accessed)
}
```

**`TaskResult`의 형태** — 진행자가 AgentResult들을 조율해 구성. 핵심은 **`state`(단일 확정 게이트)** + **`changes`(자료 변경 changelog, git commit changeset 유사)**.

```jsonc
TaskResult {                                                     // 05 §3.8.2
  "state": "draft",                                              // ★ draft → confirmed (= Task completed)
  "summary": "2장 인터뷰 질문 세트를 만들고 개요에 반영했다.",
  "changes": [ ResultChange {                                    // 05 §3.8.2 — ★ 무엇이 어떻게 바뀌었나
    "target":"knowledge/ch02/interview.md", "operation":"create", "content_or_diff_ref":"질문 8개"
  } ]
  // (그 외: new_artifacts, decision?, memory_candidates)
}
```

### 2.7 프로토타입 매핑

프로토타입은 실제 Agent 실행 없이 **결정적 스크립트**로 시연한다. 아래가 실제 실행 서비스 치환 지점이다.

| 흐름 요소 | 프로토타입 | 실제 치환 |
| --- | --- | --- |
| 이벤트 스트림 | `buildConsoleEvents(task)`(`project-view.jsx:1537`) — `task.steps` 기반 결정적 생성 | `subscribeEvents()` 실시간 스트림 |
| 콘솔 UI·드릴인·개입 | `ExecutionConsoleView`(`project-view.jsx:1765`) — Task 레벨 / 에이전트 드릴인 토글, 사용자 입력은 echo만 | `executeAgentStep`·`intervene`·`resolvePermission`·`answerClarification` |
| Result 산출 | `onFinish` → `buildResultFor(task)`(`project-view.jsx:795`, `app.jsx:87`) — outputs/agentNames에서 mock Result 생성 | AgentResult 조율 기반 실제 TaskResult |
| AgentResult 저장 | 별도 저장 없이 콘솔의 의뢰↔응답 이벤트로만 표현 | `AgentResult` 1급 엔티티로 `executions/<id>.json` 영속화 |

> 프로토타입 `result.execution = { id, when, agentNames, inputs }`가 TaskExecution의 요약 임베드다. canonical은 TaskExecution을 1급 분리한다([05 §3.7 프로토타입 매핑](../05-data-model/03-phase-task-agent.md#37-taskexecution-1회-실행-run)).

→ 산출된 TaskResult(draft)를 확정·반영하는 흐름은 [§3 Result 반영 흐름](./03-result-reflection-flow.md).
