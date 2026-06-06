# 데이터 모델

> 이 문서는 **anchor**입니다. 큰 흐름은 여기서 훑고, 상세는 각 섹션의 세부 문서 링크(`05-data-model/`)로 진입하세요.

현재 개념 모델(2026-05-26 개편 + 2026-05-31·06-02·06-03 개정 누적)을 **저장 가능한 데이터**로 옮긴 단일 출처다. 개념 정의의 출처는 [01 §7 핵심 개념](./01-project-overview/07-core-concepts.md), 실행 정책은 [02 §8 Task 실행 정책](./02-product-definition/08-task-execution-policy.md)이며, 본 문서는 그 개념을 엔티티·필드·관계·불변조건으로 정규화한다. 사용자 노출 어휘 매핑의 단일 출처는 [01 §7.9](./01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념)이고, 이 문서는 데이터 모델이므로 내부 구현 개념명(Container/Execution Loop·DAG·Conductor·Instance·Catalog)을 그대로 쓴다.

이전 상세본 [`docs-legacy/workspace/03-data-model.md`](../docs-legacy/workspace/03-data-model.md)(v0.1)는 개념 개편 **이전** 구조이며 역사적 참조로만 보존한다([§6.4 legacy 매핑](./05-data-model/06-storage-invariants.md#64-legacy-v01--현행-매핑)).

## 핵심 한 줄

> `Workspace → Project → Phase → Task(재귀) → {AgentInstance 집합 · Flow(DAG) 순서 · TaskExecution → Result(2계층)}`. Phase는 실행하지 않고, Task만 Result를 남기며, 사용자 확정은 Task Result 한 곳에서 일어난다.

## 섹션 안내

| 섹션 | 다루는 범위 |
| --- | --- |
| [§1 원칙·소유 구조](./05-data-model/01-principles-ownership.md) | 모델링 원칙, 논리적 소유 트리 |
| [§2 Enum](./05-data-model/02-enums.md) | PhaseStatus, TaskState, AgentStepStatus, ResultState, ChangeOperation, MemoryScope/Status, ApprovalType, SyncState 등 |
| **[§3 Phase → Task → Agent](./05-data-model/03-phase-task-agent.md)** | **핵심 체인.** Phase, Task(재귀), AgentInstance(집합), Flow/AgentStep(DAG 순서), SystemAgentCatalog, TaskExecution, Result(AgentResult/TaskResult), ExecutionEvent |
| [§4 자료·메모리·승인](./05-data-model/04-knowledge-memory-approval.md) | KnowledgeItem, Artifact, MemoryEntry, ApprovalItem, DecisionRecord, FileSyncState, ToolCallLog(R2) |
| [§5 워크스페이스·템플릿](./05-data-model/05-template-workspace.md) | Workspace, UserProfile/UserMemory, SystemAgentCatalog, ProjectTypeTemplate, Project |
| [§6 저장·불변조건·legacy](./05-data-model/06-storage-invariants.md) | 로컬 저장 레이아웃, 불변조건, 확장 포인트, legacy v0.1→현행 매핑 |

## 논리적 소유 구조 (요약)

```txt
Workspace
  ├─ UserProfile · UserMemory
  ├─ SystemAgentCatalog (전역·versioned·불변) → CatalogAgent (시드 9개)
  ├─ ProjectTypeTemplates → ProjectTypeTemplate
  └─ Projects → Project
       └─ Phase[]                 # 선형, 실행 X
            └─ Task[]             # 실행 단위, 재귀
                 ├─ AgentInstance[]              # 집합(SET) — S06
                 ├─ Flow (AgentStep[] + edges)   # 순서(ORDER)=DAG — S05, flow ⊆ 집합
                 ├─ children: Task[]             # 재귀, 자동 상속
                 ├─ TaskExecution[]              # 0..N
                 │    ├─ AgentResult[]           # 1급 기록
                 │    └─ ExecutionEvent[]        # 콘솔 스트림(S20)
                 └─ TaskResult?                  # 사용자 확정 대상(S18)
```

전체 트리는 [§1.2](./05-data-model/01-principles-ownership.md#12-논리적-소유-구조), [02 §6 정보 구조](./02-product-definition/06-information-architecture.md#6-정보-구조), [01 §7.12 로컬 저장](./01-project-overview/07-core-concepts.md#712-local-storage-and-file-sync)와 정합한다.

## 핵심 불변조건 (요약)

- Task → 반드시 Phase(및 Project)에 속한다. TaskExecution/AgentResult/ExecutionEvent → 반드시 TaskExecution 계통에 속한다.
- **Task.state=completed ⇔ TaskResult confirmed** (단일 확정 게이트).
- **Flow의 에이전트 ⊆ Task.agent_instances(집합)** — 순서(S05) / 집합(S06) 분리.
- **AgentInstance.base.version은 생성 시점 잠금** — 원본 갱신은 알림만(자동 follow X), 과거 실행 재현성.
- **Phase는 Result를 만들지 않고**, 완료는 수동 확정.
- **MVP는 단일 활성 Execution Loop**, 모든 Container Loop 산출물은 "제안 → 승인".

전체 목록은 [§6.2](./05-data-model/06-storage-invariants.md#62-주요-불변조건).

## 읽는 순서

- 데이터 모델을 처음 보는 사람: [§1](./05-data-model/01-principles-ownership.md) → [§3](./05-data-model/03-phase-task-agent.md) → 나머지.
- Phase→Task→Agent만 빠르게: [§3](./05-data-model/03-phase-task-agent.md) 직행([§2 Enum](./05-data-model/02-enums.md) 참조).
- 구현 시작점: [§6 저장 레이아웃](./05-data-model/06-storage-invariants.md) + [`design/data.js`](../design/data.js)(프로토타입 명명 매핑은 각 엔티티 절의 "프로토타입 매핑" 노트).
- 이 정적 엔티티가 **런타임에 어떻게 생성·전이되는지**(Phase 생성 → 제안 → 실행 → Result 반영, API 호출 지점): [06 런타임 데이터 흐름](./06-runtime-execution.md).
