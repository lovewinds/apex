> 상위 문서: [06. 런타임 데이터 흐름](../06-runtime-execution.md)

## 3. Result 반영 흐름 — TaskResult 확정 후

[§2](./02-execution-loop-flow.md)에서 산출된 `TaskResult(state: draft)`를 사용자가 확정하면, 그 결과가 프로젝트 자료·메모리로 반영되고 Task/Phase 상태가 닫힌다. 이 절은 그 단일 확정 게이트와 반영 분기를 따라간다. 개념·정책 출처는 [01 §7.6](../01-project-overview/07-core-concepts.md#76-result)·[02 §8.5](../02-product-definition/08-task-execution-policy.md#85-phase-completion), 엔티티 출처는 [05 §3.8](../05-data-model/03-phase-task-agent.md#38-result--2계층-agentresult--taskresult)·[§4 자료·메모리·승인](../05-data-model/04-knowledge-memory-approval.md)이다.

### 3.1 단일 확정 게이트

- **확정은 Task Result 한 곳**([05 §6.2 불변조건](../05-data-model/06-storage-invariants.md#62-주요-불변조건)): `confirmResult()` → `TaskResult.state: confirmed` ⇔ `Task.state: completed`. 개별 AgentResult는 확정하지 않는다.
- **거부 경로** — 사용자가 거부하면 `TaskResult.state: rejected`, Task는 `ready`로 돌아가 재실행 가능([02 §8.7](../02-product-definition/08-task-execution-policy.md#87-실패와-재시도)).
- **실패해도 노출** — `state: failed`여도 실제 발생한 `changes`는 노출하고 사용자가 확정/거부를 판단한다.

### 3.2 흐름 (확정 → 반영)

```mermaid
flowchart TD
    A["TaskResult(state: draft)<br/>summary · changes[] · new_artifacts[] · decision? · memory_candidates[]"] --> B["S18 Result 검토"]
    B -->|"거부 ⟶API rejectResult(taskId)"| R["TaskResult.rejected<br/>Task.state: ready (재실행 → §2)"]
    B -->|"확정 ⟶API confirmResult(taskId)"| C["TaskResult.confirmed ⇔ Task.state: completed"]

    C --> D["⟶API applyChanges()<br/>ResultChange[] 반영"]
    D --> D1["KnowledgeItem / Artifact<br/>create · update · append · delete"]

    C --> E["⟶API saveMemory(candidate)<br/>MemoryCandidate[] 반영"]
    E --> E1{"scope?"}
    E1 -->|"project (저위험)"| E2["MemoryEntry status: auto_saved"]
    E1 -->|"user"| E3["ApprovalItem → status: approved 후 저장"]

    C --> F["decision 있으면<br/>DecisionRecord 기록"]
    C --> G["⟶API resolveApproval()<br/>잔여 ApprovalItem 정리"]

    C --> H{"이 Phase의 모든 Task<br/>completed?"}
    H -->|"예"| H1["Phase status: in_review<br/>(수동 done 대기)"]
    H -->|"아니오"| H2["Phase status: active 유지"]
```

### 3.3 반영 대상 엔티티

| Result 필드 | → 반영 엔티티 | 규칙 |
| --- | --- | --- |
| `changes[]` (`ResultChange`) | `KnowledgeItem` / `Artifact` | `operation`(create/update/append/delete)에 따라 자료 트리 갱신([05 §4.1~§4.2](../05-data-model/04-knowledge-memory-approval.md)) |
| `new_artifacts[]` | `Artifact` | 신규 산출물 등록, `source_refs`로 provenance 유지 |
| `memory_candidates[]` (`MemoryCandidate`) | `MemoryEntry` | project 저위험 → `auto_saved`; user scope → `approved` 전 저장·검색 금지([05 §4.3](../05-data-model/04-knowledge-memory-approval.md)) |
| `decision` | `DecisionRecord` | 명시적 결정 기록(예: "주제 = …"). 1차 캡처는 TaskResult.decision([05 §4.5](../05-data-model/04-knowledge-memory-approval.md)) |
| (승인 필요 항목) | `ApprovalItem` | `result_confirm`·`memory_save`·`data_apply` 등 타입별([05 §2.11](../05-data-model/02-enums.md)) |

> **provenance 불변조건** — 모든 `Artifact`/`MemoryEntry`는 출처(`source_refs` 또는 생성 `execution_id`)를 가져야 한다. 출처 없는 메모리는 없다([05 §6.2](../05-data-model/06-storage-invariants.md#62-주요-불변조건)).

### 3.4 Phase 완료 — 수동 확정

Task가 completed로 닫혀도 Phase는 자동으로 닫히지 않는다([02 §8.5](../02-product-definition/08-task-execution-policy.md#85-phase-completion), [05 §3.2](../05-data-model/03-phase-task-agent.md#32-phase)).

```mermaid
stateDiagram-v2
    [*] --> not_started
    not_started --> active: 첫 Task 실행
    active --> in_review: 모든 하위 Task completed
    in_review --> active: Task 재실행 / 새 Task 추가
    in_review --> done: 사용자 '이 Phase 마무리' (수동)
    done --> [*]
```

> **다음 Phase 자동 전환은 없다.** 다음 진입은 Project Home의 "다음 추천 Task/Phase"가 안내하고 사용자가 직접 이동한다(자동 연쇄 실행 금지와 같은 선상, [02 §8.5](../02-product-definition/08-task-execution-policy.md#85-phase-completion)).

### 3.5 API touchpoint (표시)

| 호출 | 의미 | 반환/효과 |
| --- | --- | --- |
| `confirmResult(taskId)` | Task Result 단일 확정 게이트 | `TaskResult.confirmed` ⇔ `Task.completed` |
| `rejectResult(taskId)` | Result 거부 | `TaskResult.rejected`, Task `ready`(재실행) |
| `applyChanges(resultId)` | `ResultChange[]`를 자료에 반영 | `KnowledgeItem`/`Artifact` 갱신 |
| `saveMemory(candidate)` | MemoryCandidate 저장 | `MemoryEntry`(project `auto_saved` / user 승인) |
| `resolveApproval(approvalId, decision)` | 잔여 승인 항목 정리 | `ApprovalItem` 상태 전이 |

### 3.6 프로토타입 매핑

| 흐름 요소 | 프로토타입 | 실제 치환 |
| --- | --- | --- |
| Result 검토·확정 | `TabResult`(`project-view.jsx:1377`), `confirm`(`:1382`) — `status: completed` + `result.state: confirmed` | `confirmResult()` + 실제 반영 |
| 거부 | `TabResult` reject → `status: ready` + `result.state: rejected` | `rejectResult()` |
| 자료/메모리 반영 | `changelog`·`memoryCandidates`는 **표시만**, 실제 파일/메모리 저장 없음 | `applyChanges`·`saveMemory`(파일시스템/git·메모리 저장소) |
| 승인 | `project.approvals[]` UI-local state(`app.jsx`) | `ApprovalItem` 백엔드 큐 |

> 프로토타입 `task.result = { state, summary, changelog[{target,op,note}], artifacts[], decision?, memoryCandidates[{scope,text,needsApproval}], execution{} }`가 TaskResult에 대응한다([05 §3.8 프로토타입 매핑](../05-data-model/03-phase-task-agent.md#38-result--2계층-agentresult--taskresult)). 자료/메모리 반영은 프로토타입에서 표시만 되고 실제 저장은 백엔드 몫이다.

← 전체 흐름의 처음으로: [06 anchor 마스터 흐름](../06-runtime-execution.md#마스터-데이터-흐름) · [§1 Container Loop](./01-container-loop-flow.md) · [§2 Execution Loop](./02-execution-loop-flow.md).
