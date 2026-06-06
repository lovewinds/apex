# 03 · Phase 계층

> ⚠️ **초안(Draft)** — 확정 전 검토용. anchor: [`07-backend-api`](../07-backend-api.md) · 규약: [`01-conventions`](./01-conventions.md).

Phase CRUD와 **수동 완료**(자동 다음 Phase 없음)를 담당한다. Phase는 직접 실행되지 않으며 Result를 만들지 않는다([`01 §7.4`](../01-project-overview/07-core-concepts.md), [`05 §3.2`](../05-data-model/03-phase-task-agent.md)). 화면 S04(Flow 캔버스). 엔티티·enum 단일 출처(SoT)는 [`05-data-model`](../05-data-model.md), 상태 전이의 런타임 흐름은 [`06-runtime-execution`](../06-runtime-execution.md).

## 데이터 형태 (canonical · 05 §3.2)

필드명은 **snake_case**가 정본이다.

```jsonc
// Phase — 05 §3.2. Result를 만들지 않으며, 완료는 수동 확정.
{
  "id": "string",
  "project_id": "string",
  "name": "string",
  "description": "string | null",    // text. 사용자 노출어는 `goal`
  "status": "not_started | active | in_review | done",
  "order": 1,                         // int, 1부터. 선형 순서(1D)
  "created_at": "ISO-8601",
  "updated_at": "ISO-8601"
}
```

## PhaseStatus 전이 (canonical · 05 §3.2 / 06-runtime-execution)

`not_started → active → in_review → done`. 규칙:

- **active → in_review**: **자동**. 해당 Phase의 모든 자식 Task가 `completed`가 되면 서버가 자동 전이한다.
- **in_review → done**: **수동**. 사용자 확정(`complete` 엔드포인트)으로만 전이한다. 다음 Phase로의 자동 진행은 없다.
- **in_review → active**: Task가 재실행되거나 새 Task가 추가되면 다시 `active`로 되돌아간다(검토 무효화).

> Task 완료가 Phase를 `in_review`로 보내는 것은 **Result 확정의 부수효과**다. Result 확정 경로는 [`08-result`](./08-result.md) 참고 — Phase는 그 신호를 받아 자식 Task 완료 집합을 평가한다.

## 엔드포인트

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `GET /projects/:id/phases` | Phase 목록(`order` 정렬). `?expand=tasks`로 Task 포함. |
| 🔵 | `POST /projects/:id/phases` | 추가(`name·description·order?`). |
| 🔵 | `PATCH /projects/:id/phases/:phaseId` | `name / description / order` 수정. |
| 🔵 | `DELETE /projects/:id/phases/:phaseId` | 삭제. 하위 Task 처리 정책은 요청 파라미터로(예: `?cascade=true`). |
| 🔵 | `POST /projects/:id/phases/:phaseId/complete` | **수동 완료** — `in_review → done` 사용자 확정. 다음 Phase 자동 진행 없음(사용자가 캔버스에서 이동). `active`(미검토) 상태에서의 호출은 거부될 수 있다. |
| 🟡 | `POST /projects/:id/phases/:phaseId/proposals` | **Phase 제안**(자유 시작 — 프로젝트가 Phase 구성을 제안받음). Container Loop의 Phase 모드. *향후 확장* — 메커니즘은 [`06-proposal`](./06-proposal.md)와 동일 패턴. |

## 호출 흐름 — Phase 완료 (S04)

1. 자식 Task가 모두 `completed`가 되면 서버가 Phase `status`를 **자동으로 `active → in_review`**로 올린다(Result 확정 부수효과).
2. 사용자가 캔버스에서 Phase "마무리" 클릭 → `POST /projects/:id/phases/:phaseId/complete` → **`in_review → done` 수동 확정**.
3. 서버는 `status → done`만 반영하고 다음 Phase로 자동 전이하지 않는다.
4. 프로젝트 이벤트 버스([`01-conventions` SSE](./01-conventions.md))로 `phase.status_changed` 푸시 → FE 캔버스 갱신.

> Phase는 Container Loop(Task 제안)를 호스팅하지만 그 자체는 Result를 만들지 않는다. Task 제안은 [`06-proposal`](./06-proposal.md)에서 `containerType: phase`로 요청한다.
