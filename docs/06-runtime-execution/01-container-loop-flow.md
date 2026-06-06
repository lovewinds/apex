> 상위 문서: [06. 런타임 데이터 흐름](../06-runtime-execution.md)

## 1. Container Loop 흐름 — Phase 생성 후 Task 제안

Phase를 만든 직후, 사용자가 그 Phase(또는 Task) 안에서 **"Task 제안 받기"**를 누르면 Container Loop이 돈다. 이 절은 그때 생성·전이되는 데이터를 따라간다. 개념·정책 출처는 [01 §7.9](../01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념)·[02 §8.2](../02-product-definition/08-task-execution-policy.md#82-task-제안-lifecycle-내부-메커니즘-container-loop), 엔티티 출처는 [05 §3.3~§3.5](../05-data-model/03-phase-task-agent.md#33-task-재귀)다.

### 1.1 입력과 산출

- **입력** — 사용자 의도(자연어) + 부모 컨텍스트(Project / Phase / 현재 Task / 자료). 페르소나는 **Project Architect**([02 §5.13](../02-product-definition/05-screens.md#513-project-architect-제안-콘솔의-대화-역할)).
- **산출(proposal)** — 사용자 승인 전에는 정식 데이터가 아니라 **별도 보관되는 제안 초안**([02 §8.2 데이터 상태](../02-product-definition/08-task-execution-policy.md#82-task-제안-lifecycle-내부-메커니즘-container-loop)):
  - 후보 **Task**(`name` · `objective`)
  - 각 Task의 **AgentInstance 후보** — `base`(catalog ref) + `edits` delta, `source: proposal`
  - 각 Task의 **Flow(DAG) 후보** — 에이전트 실행 흐름

> Phase 생성 자체는 Container Loop을 돌리지 않는다. MVP에서 Phase는 단순 form(`AddPhaseModal`)으로 만들어지고, Phase 안의 Task 후보 제안은 MVP 제외다. 주 진입점은 **Task 컨테이너 모드에서 자식 Task를 제안**하는 것이다([02 §8.2](../02-product-definition/08-task-execution-policy.md#82-task-제안-lifecycle-내부-메커니즘-container-loop)).

### 1.2 흐름

> 도형: `[/평행사변형/]`=데이터(입력·산출), `[사각형]`=처리 단계, `{마름모}`=분기, **서브그래프**=복합 구조(구성 요소). API 호출은 **엣지 라벨**(`⟶API …`)이고 그 입력 데이터는 별도 노드로 분리한다.

```mermaid
flowchart TD
    %% 진입 · 의도 수집
    A(["Phase 생성됨<br/>(또는 Task 컨테이너)"])
    A -->|"'Task 제안 받기'"| B["의도 입력 ·<br/>부모 컨텍스트 수집"]
    B --> C{"도메인 / 기술 / 제약<br/>둘 이상 비었나?"}
    %% 충분(메인 흐름)을 먼저 선언 → IN이 중앙 spine, 명확화 루프는 우측 삼각형으로 분리
    C -->|"아니오 (충분)"| IN[/"CreateProposalInput ⓝ<br/>parent: ContainerRef<br/>intent: 자연어"/]
    C -->|"예 (모호)"| D["명확화 질문 1~3개"]
    D --> B

    %% createProposal: 입력 데이터 → API 호출 → 산출
    IN -->|"⟶API createProposal()"| P

    subgraph P["Proposal ⓝ — state: proposal_pending (초안)"]
        direction LR
        PT["ProposalTask[]<br/>후보 Task"]
        AG["AgentInstance 후보<br/>base + edits"]
        FL["Flow 후보 (DAG)"]
        PT --> AG
        PT --> FL
    end

    P --> G["S16 제안 검토"]

    %% refineProposal: 입력 데이터 → API 호출 → 효과
    G -->|"수정 요청"| RIN[/"RefineProposalInput ⓝ<br/>instruction: 자연어"/]
    RIN -->|"⟶API refineProposal()"| RE["AgentEdits 델타 누적<br/>(원본 유지, 차이만)"]
    RE --> P

    %% 제외
    G -->|"제외"| EX["해당 ProposalTask<br/>excluded = true"]
    EX --> G

    %% confirmProposal: 입력 → API 호출 → 정식 엔티티
    G -->|"확정"| CIN[/"confirm 입력<br/>proposalId · excluded 반영"/]
    CIN -->|"⟶API confirmProposal()"| O

    subgraph O["정식 엔티티 — 영속화 (state: ready)"]
        direction LR
        T2["Task"]
        AI2["AgentInstance<br/>base: CatalogRef ·<br/>edits: AgentEdits"]
        F2["Flow"]
    end

    O --> J["캔버스 반영 ·<br/>placeholder 제거"]

    %% 거부
    G -->|"전부 거부"| X["Proposal 폐기"]
```

### 1.3 상태 전이 (제안 → 정식)

```mermaid
stateDiagram-v2
    [*] --> proposal_pending: createProposal()
    proposal_pending --> proposal_pending: refineProposal() (수정)
    proposal_pending --> ready: confirmProposal() (확정)
    proposal_pending --> [*]: 전부 거부 (폐기)
    ready --> [*]: 실행 단계로(§2)
    note right of proposal_pending : Proposal ⓝ (ProposalTask[] 보관)
    note right of ready : Task · AgentInstance 영속화
```

### 1.4 확정 시 데이터 전환

확정(`confirmProposal`)은 proposal의 후보를 정식 엔티티로 옮긴다([05 §3.3~§3.5](../05-data-model/03-phase-task-agent.md#33-task-재귀)). 핵심은 **수정(edits)이 보존**되고 **출처가 기록**된다는 점이다.

| proposal 후보 | → 정식 엔티티 | 핵심 필드 전환 |
| --- | --- | --- |
| 후보 Task | `Task` | `name`·`objective` 그대로, `state: ready`, `phase_id`/`parent_task_id` 귀속, `excluded` 후보는 제외 |
| AgentInstance 후보 | `AgentInstance` | `base`(catalog ref) 잠금, `edits`(instruction·tools) 보존, `source: proposal`, `inherited: false` |
| Flow(DAG) 후보 | `Flow` (`AgentStep[]` + `edges`) | 단계·순서 그대로, **불변조건 `flow ⊆ agent_instances`** 유지 |

확정과 동시에 proposal placeholder(`proposal_pending` Task)는 캔버스에서 제거되고, 정식 Task로 교체된다.

### 1.5 API touchpoint (표시)

| 호출 | 입력 | 반환/효과 |
| --- | --- | --- |
| `createProposal(parentRef, intentText)` | 부모 컨테이너 ref + 의도 텍스트 | `proposal`(후보 Task·AgentInstance·Flow). 명확화 질문이 필요하면 question 페이로드를 먼저 반환 |
| `refineProposal(proposalId, instruction)` | proposal id + 자연어 수정 지시 | 갱신된 `proposal`(해당 항목 highlight) |
| `confirmProposal(proposalId)` | proposal id (excluded 반영 상태) | 정식 `Task`·`AgentInstance`·`Flow` 영속화, placeholder 제거 |

> 명확화 질문 분기(1.2의 마름모)는 흐름을 막는 결정이 아니다 — 시스템이 질문을 생략해도 사용자는 S16 수정·자연어 수정으로 수렴시킬 수 있다([02 §8.2 명확화 질문 트리거](../02-product-definition/08-task-execution-policy.md#82-task-제안-lifecycle-내부-메커니즘-container-loop)).

### 1.6 핵심 데이터 구조 (최소)

전체 필드는 [05 §3.3~§3.5](../05-data-model/03-phase-task-agent.md#33-task-재귀)에 있다. 여기서는 각 호출의 **의미를 담는 핵심 1~2개 필드**만 concrete하게 본다(★ = 핵심). 예시 값은 "2장 인터뷰" 시나리오.

각 구조에 **이름**을 표기한다 — 05 정의 엔티티는 절 번호(예: 05 §3.3)를, 아직 05에 정식 이름이 없는 것은 **ⓝ(신규 — 설명용 이름)** 으로 적는다. ⓝ 중 구조가 05에 (이름만 없이) 정의돼 있으면 그 절도 함께 적는다.

**`createProposal()` 입력** — 핵심은 *어디에*(부모) + *무엇을*(의도).

```jsonc
CreateProposalInput {                                            // ⓝ 제안 요청 입력
  "parent": ContainerRef { "type":"phase", "id":"ph3" },         // ⓝ ★ 제안이 귀속될 컨테이너(Phase/Task ref)
  "intent": "2장에서 다룰 경험을 인터뷰로 끌어내고 싶어요"           // ★ 자연어 의도
  // (그 외: 프로젝트/자료 컨텍스트 ref)
}
```

**`refineProposal()` 입력과 변경 데이터** — 자연어 지시가 해당 후보의 edits에 **델타로 누적**된다(교체가 아니라 차이 저장).

```jsonc
RefineProposalInput { "proposalId":"pr_01", "instruction":"검색은 메이저 언론사 위주로" }  // ⓝ 수정 요청 입력

// 변경 대상 — 확정 전 제안 초안 컨테이너 (프로토타입 design/data.js의 proposal 객체)
Proposal {                                                       // ⓝ 제안 초안 (05 미정의)
  "tasks": [ ProposalTask {                                      // ⓝ 후보 Task (Task의 일부 필드)
    "agents": [ AgentInstance {                                  // 05 §3.4 (후보 상태)
      "edits": AgentEdits { "instruction":[ /* ... */ ] }        // ⓝ 이름 · 구조 05 §3.4 (edits)
    } ]
  } ]
}
// refineProposal() 효과: 위 AgentEdits.instruction 에 델타 누적
AgentInstance.edits.instruction += ["검색 출처 — 메이저 언론사 위주"]   // ★ 원본 유지, 차이만 추가
```

**`confirmProposal()`로 확정되는 데이터** — proposal 후보가 05 정의 엔티티로 영속화된다(`excluded` 제외).

```jsonc
Task {                                                           // 05 §3.3
  "id":"t_21", "phase_id":"ph3", "name":"2장 인터뷰",
  "state":"ready"                                                // ★ proposal_pending → ready
}
AgentInstance {                                                  // 05 §3.4
  "task_id":"t_21",
  "base":  CatalogRef { "catalog_id":"System.Interview", "version":"v0.1" }, // ⓝ ★ 원본 ref(버전 잠금)
  "edits": AgentEdits { "instruction":["검색 출처 — 메이저 언론사 위주"] },     // ⓝ 이름 · 구조 05 §3.4 ★ 수정 보존
  "source":"proposal"
}
```

### 1.7 프로토타입 매핑

프로토타입(`docs/design/`)은 이 흐름을 **전부 스크립트**로 시연한다. 아래가 실제 API 치환 지점이다.

| 흐름 요소 | 프로토타입 | 실제 치환 |
| --- | --- | --- |
| Phase 생성 | `AddPhaseModal`(`modals.jsx:208`) → onCreate(`app.jsx:463`, `order` 재계산) | 그대로(루프 없음) |
| 제안 진입 | `openModal('task-proposal', { phaseId })`(`app.jsx:375`) → `startProposal`(`app.jsx:403`) | `createProposal()` 호출로 교체 |
| proposal 산출 | `buildDemoProposal`(`app.jsx:218`) + 하드코딩 `PROPOSAL_DEMO`(`data.js:443`) | LLM 기반 proposal 생성 응답 |
| 자연어 수정 | `script[]` scripted edit(`data.js:482`) → `ProposalConsole`(`proposal.jsx`) | `refineProposal()` 자유 입력 |
| 확정 | `confirmProposal`(`app.jsx:409`) — `excluded` 제외, `agentMeta`에 `source:'proposal'`·`edits` 보존, placeholder 제거 | 그대로(서버 영속화로 연결) |

> 프로토타입 `agentMeta[agentId] = { source, inherited, edits }`가 `AgentInstance`에 대응한다. 단 proto `edits`는 구판 `{ add, replace, remove }` 형태로, canonical `edits.instruction`/`edits.tools.*`로의 마이그레이션은 후속 과제다([05 §3.4 프로토타입 매핑](../05-data-model/03-phase-task-agent.md#34-agentinstance-집합-멤버-s06)).

→ 확정된 Task를 실행하는 흐름은 [§2 Execution Loop 흐름](./02-execution-loop-flow.md).
