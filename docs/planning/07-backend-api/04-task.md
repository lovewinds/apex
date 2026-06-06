# 04 · Task 계층

> ⚠️ **초안(Draft)** — 확정 전 검토용. anchor: [`07-backend-api`](../07-backend-api.md) · 규약: [`01-conventions`](./01-conventions.md).

Task CRUD(재귀/자식 포함), 의존성, 그리고 **실행 흐름(Flow/DAG) 편집**을 담당한다. Task는 실제 실행 단위로 Result를 만든다([`01 §7.5`](../01-project-overview/07-core-concepts.md), [`05 §3.3`](../05-data-model/03-phase-task-agent.md)). 화면 S04(Flow 캔버스), S05(실행 흐름)/S06(에이전트 집합). 엔티티·필드·enum 단일 출처(SoT)는 [`05-data-model`](../05-data-model.md)([`05 §3.3 Task`, `§3.5 Flow`](../05-data-model/03-phase-task-agent.md)), 런타임 흐름은 [`06-runtime-execution`](../06-runtime-execution.md).

## 데이터 형태 (canonical · 05 §3.3)

필드명은 **snake_case**가 정본이다. 프로토타입(camelCase) 대응은 본문 말미 "프로토타입 매핑" 참고.

```jsonc
// Task — 05 §3.3
{
  "id": "string",
  "project_id": "string",
  "phase_id": "string",
  "parent_task_id": "string | null",     // 자식 Task면 부모 id(재귀)
  "name": "string",                       // 프로토타입 필드명: title
  "objective": "string",                  // text
  "description": "string | null",
  "depends_on": [ "string" ],             // 같은 Phase 내 선행 Task id(Task 사이 의존)
  "order": 0,                             // int
  "agent_instances": [ /* AgentInstance — 05-agent. 집합/SET, S06 소유 */ ],
  "flow": { /* Flow — 실행 순서/DAG, S05 소유. 아래 */ },
  "children": [ "string" ],               // 재귀 자식 Task id
  "state": "not_started | proposal_pending | ready | running | waiting_user_input | waiting_approval | blocked | completed | archived",
  "executions": [ /* TaskExecution — 07-execution */ ],
  "result": null,                         // TaskResult | null — 08-result
  "input_refs": [ /* SourceRef */ ],      // null 허용. 실행 후 참조(R0: 사전 와이어링 없음)
  "output_refs": [ /* ArtifactRef */ ],   // null 허용
  "sync": null,                           // SyncState | null
  "created_at": "ISO-8601",
  "updated_at": "ISO-8601"
}
```

```jsonc
// Flow — 05 §3.5. 실행 순서/DAG. 사용자 노출: "에이전트 실행 흐름"
{
  "nodes": [ /* AgentStep — 아래 */ ],
  "edges": [ [ "step_id", "step_id" ] ]   // 스텝 간 방향 간선
}
```

```jsonc
// AgentStep — Flow.nodes[]. 05 §3.5
{
  "id": "string",
  "task_id": "string",
  "name": "string",
  "agent": "string | null",               // null = 시스템 자료 반영 단계
  "status": "pending | running | completed | blocked | failed | skipped",
  "approval": false,
  "order": 0
}
```

> **불변조건**: `flow`의 에이전트(`nodes[].agent`)는 `agent_instances`의 부분집합(⊆)이다. `depends_on`(Task 사이 의존) ≠ `flow`(Task 내부 에이전트 순서) — 다른 관심사다.

## 엔드포인트

### Task CRUD

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `GET /projects/:id/tasks` | Flow 캔버스용 **평면 목록 + `edges`**(`[from_task_id, to_task_id][]`). 각 Task는 `state·agent_instances` 요약 포함. `edges`는 Task 간 `depends_on`의 **project-level 정규화**(= 캔버스 의존선). |
| 🔵 | `GET /projects/:id/tasks/:taskId` | 상세 — `objective·flow·agent_instances·input_refs·output_refs·depends_on·result?·children`. |
| 🔵 | `POST /projects/:id/tasks` | 직접 생성(`name·objective·phase_id·parent_task_id?·agent_instances`). 제안을 통한 생성은 [`06-proposal`](./06-proposal.md) `commit`. |
| 🔵 | `PATCH /projects/:id/tasks/:taskId` | `name·objective·order·depends_on` 및 **허용된 상태 전이**(`state`). |
| 🔵 | `DELETE /projects/:id/tasks/:taskId` | 삭제(자식 포함 정책 `?cascade=`). |
| 🔵 | `GET /projects/:id/tasks/:taskId/children` | 자식 Task 목록(재귀 드릴다운, UI 2단계). |

### 실행 흐름(Flow / DAG) 편집

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `PUT /projects/:id/tasks/:taskId/flow` | `flow`(`nodes`/`edges`) 순서·구성 편집. **상태별 규칙(§8.8)** 적용. |

**상태별 편집 규칙** — 서버가 강제하고, 위반 시 `409 INVALID_STATE_TRANSITION`:

| Task `state` | 편집 범위 |
| --- | --- |
| `ready` / `not_started` | 전체 순서·구성 편집 가능 |
| `running` | **pending 스텝만** 편집. `running` 스텝은 잠금, `completed` 스텝은 고정 |
| `completed` | 읽기 전용 |

> R0의 흐름 편집은 **순서 변경 + 에이전트 add/remove**까지. 자유 토폴로지(분기·병렬 그리기 = 임의 신설 edge)는 🟡 R1+, 임의 DAG 빌더는 🟣 R2.

## 관심사 분리 (단일 출처)

- **실행 순서(`flow`)** 단일 출처 = 이 계층(`/flow`, S05) — **ORDER**.
- **에이전트 집합(`agent_instances`, 누가 참여하는가)** 단일 출처 = [`05-agent`](./05-agent.md)(S06) — **SET**. 두 관심사를 분리한다(`flow`의 에이전트 ⊆ `agent_instances`).
- **실시간 개입**(스킵·재배치·일시정지)은 실행 중 콘솔 = [`07-execution`](./07-execution.md)(S20).

## 호출 흐름 — Task 편집 → 실행 준비 (S04 → S05)

1. `GET /projects/:id/tasks` → 캔버스 렌더(평면 목록 + `edges` = `depends_on` 정규화).
2. Task 드릴인 → `GET /projects/:id/tasks/:taskId` → S05 작업공간.
3. 순서 조정 → `PUT .../flow`(상태 `ready`/`not_started`에서 전체 편집).
4. 에이전트 집합 조정은 [`05-agent`](./05-agent.md)(S06). 실행은 [`07-execution`](./07-execution.md) `POST .../tasks/:taskId/executions`(= 06 `startExecution` 터치포인트).

## 프로토타입 매핑 (참고)

| 프로토타입(camelCase) | 정본(snake_case) |
| --- | --- |
| `title` | `name` |
| `phaseId` | `phase_id` |
| `parentId` | `parent_task_id` |
| `agents` + `agentMeta` | `agent_instances`(05-agent) |
| `steps` | `flow.nodes`(AgentStep) |
| `inputs` / `outputs` | `input_refs` / `output_refs` |
| `status` | `state`(TaskState — `waiting_user` → `waiting_user_input`) |
| `x` / `y`(캔버스 좌표) | 정본 모델 외(FE 렌더 상태) |
