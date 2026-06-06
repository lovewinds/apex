# 08 · Result 계층

> ⚠️ **초안(Draft)** — 확정 전 검토용. anchor: [`07-backend-api`](../07-backend-api.md) · 규약: [`01-conventions`](./01-conventions.md).

Result 조회·확정·거부와 확정 시 자료 반영을 담당한다. Result는 1급 개념이며([`01 §7.6`](../01-project-overview/07-core-concepts.md)), **Task당 단일 확정 게이트**다(에이전트별 개별 확정 없음). 화면 S18(Result View).

**정규 모델(SoT)**: 데이터 형태는 [`05-data-model`](../05-data-model.md), 특히 TaskResult([`05 §3.8.2`](../05-data-model/03-phase-task-agent.md))를 단일 출처로 따른다. 런타임 접점은 [`06-runtime-execution`](../06-runtime-execution.md). 필드 명명은 snake_case이며 프로토타입 camelCase는 매핑 노트로만 남긴다.

## 데이터 형태 (정규 — 05-data-model)

```jsonc
// TaskResult (사용자 확정 대상) — 05 §3.8.2
{
  "id": "string",
  "task_id": "string",
  "execution_id": "#2",
  "state": "draft | confirmed | failed",  // ResultState — "pending"/"rejected" 없음(거부는 상태가 아니라 액션)
  "summary": "string",                     // 한 줄 아님
  "changes": [                             // ResultChange[]
    {
      "target": "knowledge/outline.md",
      "operation": "create | update | append | delete",  // ChangeOperation
      "content_or_diff_ref": "string"      // 프로토타입 note
    }
  ],
  "new_artifacts": [ /* ArtifactRef[] */ ],
  "decision": "string | null",             // 명시적 결정 텍스트(선택)
  "memory_candidates": [
    { "scope": "project | user", "text": "string", "needs_approval": true }  // project 저위험=false
  ],
  "confirmed_at": "ISO-8601 | null"
}
// 프로토타입 매핑: changelog→changes, op→operation, note→content_or_diff_ref,
// artifacts→new_artifacts, memoryCandidates→memory_candidates, needsApproval→needs_approval.
// execution 메타({id,when,agentNames,inputs})는 execution_id로 연결된 TaskExecution에서 파생.
// state=failed여도 changes는 노출되며 확정/거부 대상이 된다.
```

## 엔드포인트

> 06 런타임 접점 매핑: `confirmResult`→`POST .../result/confirm`, `rejectResult`→`POST .../result/reject`. 확정 시 부수효과 `applyChanges`(changes 자료 반영)·`saveMemory`(메모리 후보 추출)는 06 런타임 경계에서 수행된다([`06-runtime-execution`](../06-runtime-execution.md)).

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `GET /projects/:id/tasks/:taskId/executions/:execId/result` | 실행의 Result 후보 — `state·summary·changes·new_artifacts·decision?·memory_candidates`. |
| 🔵 | `POST /projects/:id/tasks/:taskId/executions/:execId/result/confirm` | **확정**(06 `confirmResult`) → `state=confirmed`·`confirmed_at` 기록, Task `completed`, 자료 자동 반영(`applyChanges`), 메모리 후보 추출(`saveMemory`). |
| 🔵 | `POST /projects/:id/tasks/:taskId/executions/:execId/result/reject` | **거부**(06 `rejectResult`) — 상태 전이가 아니라 **액션**으로, Task를 `ready`로 되돌린다(재실행 가능). |
| 🔵 | `GET /projects/:id/tasks/:taskId/result` | 최신 **확정**(`state=confirmed`) Result(작업공간 Result 탭). |

## 호출 흐름 — Result 확정 (S18)

1. 실행 완료 → Task `waiting_approval` → `GET .../executions/:execId/result`로 후보 표시(S18). `state=draft`(또는 `failed`여도 changes 노출).
2. 사용자 `[확정]` → `POST .../result/confirm`(06 `confirmResult`):
   - `changes`를 프로젝트 자료에 반영(`applyChanges`: create/update/append/delete).
   - `memory_candidates` 추출(`saveMemory`) → Project Memory 자동 후보(저위험 `needs_approval=false`), User Memory는 승인 inbox로([`09-memory`](./09-memory.md)).
   - `state → confirmed`·`confirmed_at` 기록, Task `status → completed`.
3. 사용자 `[거부]` → `POST .../result/reject`(06 `rejectResult`) → Task `ready`. 거부는 ResultState가 아니라 액션이며, 재실행은 [`07-execution`](./07-execution.md).

> **단일 게이트 원칙**: Task Result만 사용자 확정 대상이다(AgentResult 개별 확정 게이트 없음). 실행 중 인라인 권한 승인([`07-execution`](./07-execution.md))은 이 게이트와 별개다. 자료 반영(`applyChanges`)·메모리·동기화 승인은 교차 인박스([`11-approvals`](./11-approvals.md))에서도 노출된다.
