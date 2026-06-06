# 07 · Execution 계층 (Execution Loop)

> ⚠️ **초안(Draft)** — 확정 전 검토용. anchor: [`07-backend-api`](../07-backend-api.md) · 규약: [`01-conventions`](./01-conventions.md).

Execution Loop(내부)를 담당한다. 확정된 Task를 실행 진행자(Execution Conductor)가 DAG에 따라 오케스트레이션하고, 에이전트 실행 요청↔완료 응답을 1급으로 기록한다([`02 §8.3`](../02-product-definition/08-task-execution-policy.md)). 화면 S07(실행 글랜스), S20(실행 콘솔).

**정규 모델(SoT)**: 데이터 형태는 [`05-data-model`](../05-data-model.md), 특히 TaskExecution([`05 §3.7`](../05-data-model/03-phase-task-agent.md)), AgentResult([`05 §3.8.1`](../05-data-model/03-phase-task-agent.md)), ExecutionEvent([`05 §3.9`](../05-data-model/03-phase-task-agent.md))를 단일 출처로 따른다. 런타임 접점은 [`06-runtime-execution`](../06-runtime-execution.md). 필드 명명은 snake_case이며 프로토타입 camelCase는 매핑 노트로만 남긴다.

**핵심 제약 — 프로젝트당 1 active**: 한 프로젝트에서 동시에 `running`인 Task 실행은 1개(단일 활성 Execution Loop, MVP). 위반 시 `409 EXECUTION_IN_PROGRESS`.

**3계층 가시성**: 계층1 요약 글랜스(S07) → 계층2 큐레이션 콘솔(S20, opt-in) → 계층3 raw 로그(🟣 R2).

## 데이터 형태 (정규 — 05-data-model)

```jsonc
// TaskExecution (실행 기록 1건) — 05 §3.7
{
  "id": "#2",                            // 프로토타입 `#1`,`#2`
  "task_id": "string",
  "status": "running | waiting_user | waiting_approval | completed | failed | cancelled",  // ExecutionStatus
  "started_at": "ISO-8601",
  "finished_at": "ISO-8601 | null",
  "used_agent_instances": ["string"],    // AgentInstance id 목록
  "used_input_versions": [               // 실제 참조한 입력 + 버전
    { "source_ref": "knowledge/outline.md", "version_or_mtime": "..." }
  ],
  "agent_results": [ /* AgentResult[] */ ],
  "events": [ /* ExecutionEvent[] */ ],
  "log_ref": "executions/<id>.json | null",
  "result_ref": "string | null"
}
// 프로토타입 매핑: taskId→task_id, startedAt/finishedAt→started_at/finished_at,
// usedAgentInstances→used_agent_instances, usedInputVersions[{path,version}]→
// used_input_versions[{source_ref,version_or_mtime}], currentStage·runningAgent는
// events/agent_results에서 파생(글랜스 표시).
```

```jsonc
// AgentResult (1급 기록, 개별 확정 게이트 없음) — 05 §3.8.1
{
  "id": "string",
  "execution_id": "#2",
  "agent_id": "string",
  "execution_request": "string",         // 실행 진행자 → 에이전트 의뢰 📨
  "completion_response": "string",       // 완료 응답 ✅
  "tools_used": ["string"] /* | null */, // 드릴인에서만
  "files_accessed": [ /* SourceRef[] */ ] /* | null */, // 드릴인에서만
  "created_at": "ISO-8601"
}
```

```jsonc
// ExecutionEvent (S20 콘솔, curated) — 05 §3.9
{
  "id": "string",
  "execution_id": "#2",
  "type": "agent_request | agent_response | step_transition | conductor_message | user_intervention | permission_request | clarification",  // ExecutionEventType
  "level": "task | agent_drilldown",     // 도구·파일·추론은 드릴인(agent_drilldown)에서만
  "actor": "conductor | user | agent(id) | system",
  "attribution": "string | null",        // bubble-up 귀속 에이전트
  "payload": { /* json */ },
  "ts": "ISO-8601"
}
// 프로토타입 매핑: ConsoleEvent.kind→type. agent_result→agent_response,
// step→step_transition, conductor→conductor_message. level의 agent→agent_drilldown.
// 프로토타입 kind 중 tool·file·reasoning·artifact·error는 top-level type이 아니라
// level=agent_drilldown 드릴인 상세(도구·파일·추론)다. user_intervention = 능동 조율
// (재지시·우선순위·skip·지침 주입·pause/resume) — 모두 진행자를 거친다.
```

## 엔드포인트

> 06 런타임 접점 매핑: `startExecution`→`POST .../executions`, `subscribeEvents`→`GET .../executions/:execId/events`(SSE), `intervene`→`POST .../executions/:execId/directives`, `resolvePermission`→`POST .../executions/:execId/permissions/:permId`, `answerClarification`→`POST .../executions/:execId/clarifications/:cid`. `executeAgentStep`은 **INTERNAL 실제 Agent 실행 경계**이며 FE 엔드포인트로 노출되지 않는다(진행자 내부 오케스트레이션 단계). 상세 [`06-runtime-execution`](../06-runtime-execution.md).

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `POST /projects/:id/tasks/:taskId/executions` | 실행 시작(06 `startExecution`). **단일 active 제약** — 이미 실행 중이면 `409`. → `execution_id·status=running`. |
| 🔵 | `GET /projects/:id/tasks/:taskId/executions` | 실행 이력(실행 기록 목록). |
| 🔵 | `GET /projects/:id/tasks/:taskId/executions/:execId` | **계층1 글랜스** — `status·used_input_versions·agent_results` 파생 단계·실행 중 에이전트 표시. |
| 🔵 | `GET /projects/:id/tasks/:taskId/executions/:execId/events` | **계층2 콘솔 SSE**(06 `subscribeEvents`). 필터 `?level=task\|agent_drilldown`, 드릴인 `?agent=`. |
| 🔵 | `GET /projects/:id/tasks/:taskId/executions/:execId/agents/:agentId` | 에이전트 드릴인(`tools_used·files_accessed`·전체 I/O — `level=agent_drilldown`). |
| 🔵 | `POST /projects/:id/tasks/:taskId/executions/:execId/directives` | 진행자 자연어 지시(06 `intervene`, `instruction`) — 재배치·스킵·지침 주입·일시정지/재개. `user_intervention` 이벤트. |
| 🔵 | `POST /projects/:id/tasks/:taskId/executions/:execId/permissions/:permId` | 인라인 승인(06 `resolvePermission`) — `action: allow_once \| allow_task \| deny`. |
| 🔵 | `POST /projects/:id/tasks/:taskId/executions/:execId/clarifications/:cid` | 명확화 답변(06 `answerClarification`, `choice`). |
| 🔵 | `POST /projects/:id/tasks/:taskId/executions/:execId/cancel` | 실행 취소 → `status=cancelled`. |
| 🟡 | account/project "always" 승인 스코프 | 인라인 승인 2단계(once/task) 외 항구 스코프. *향후 확장.* |
| 🟣 | raw 로그 노출(계층3) | *향후 확장.* |

## 호출 흐름 — Task 실행 (S07/S20)

1. 실행 시작 → `POST .../executions`(06 `startExecution`). 다른 실행 중이면 `409 EXECUTION_IN_PROGRESS`.
2. 계층1: `GET .../executions/:execId` 폴링 또는 프로젝트 `/stream`으로 단계 표시(S07).
3. 계층2(opt-in): `GET .../executions/:execId/events` SSE 구독(S20). 드릴인 시 `?level=agent_drilldown&agent=writer`.
4. 상호작용:
   - 권한 요청 이벤트(`type:permission_request`) → `POST .../permissions/:permId`. R0 2단계: `allow_once`(1회)/`allow_task`(세션)/`deny`. "항상 허용"=R1.
   - 명확화(`type:clarification`) → `POST .../clarifications/:cid`.
   - 능동 조율(`type:user_intervention`) → `POST .../directives`.
5. 진행자가 실제 에이전트를 실행하는 경계(`executeAgentStep`)는 내부 단계이며, 그 결과는 `agent_results`(AgentResult)·`events`(ExecutionEvent)로 기록된다.
6. 실행이 Result 후보를 만들면 Task `waiting_approval` → [`08-result`](./08-result.md)로 확정.

> 진행자 오케스트레이션은 단순 요청/응답 파이프라인이 아니라 **능동 액터**다(메시지 큐/액터 모델/비동기 스트리밍 권장 — 구현 노트). R0은 에이전트 직접 대화 없이 모든 지시가 진행자를 거친다. 에이전트별 Result 개별 승인 게이트는 없다(Task Result 단일 게이트 — AgentResult는 1급 기록일 뿐 개별 확정 X).
