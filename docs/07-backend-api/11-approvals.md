# 11 · Approvals 계층 (교차 인박스)

> ⚠️ **초안(Draft)** — 확정 전 검토용. anchor: [`07-backend-api`](../07-backend-api.md) · 규약: [`01-conventions`](./01-conventions.md).

여러 계층에서 발생하는 사용자 결정을 한 곳에 모으는 **교차 승인 인박스**. Task별 Result 확정 게이트([`08-result`](./08-result.md))와 달리, 프로젝트 단위로 메모리·동기화 충돌·자료 반영 결정을 집계한다. 화면 S09(승인 인박스 drawer). 정본 스키마는 데이터 모델([`05-data-model`](../05-data-model.md) · [`05 §4 Knowledge·Memory·Approval`](../05-data-model/04-knowledge-memory-approval.md))이며, 인박스 항목 생성 시점은 런타임([`06-runtime-execution`](../06-runtime-execution.md))을 따른다.

## 데이터 형태 (정본 — 05 §4.4 ApprovalItem)

```jsonc
// ApprovalItem
{
  "id": "string",
  "project_id": "string | null",
  "task_id": "string | null",
  "execution_id": "string | null",
  "type": "result_confirm | memory_save | data_apply | file_conflict | tool_permission | task_proposal",  // ApprovalType
  "title": "string",
  "body": "string",
  "impact": "low | medium | high",            // RiskLevel
  "status": "pending | approved | rejected | expired",
  "actions": ["승인", "거부", "이번 프로젝트에만 저장"],  // type별 가용 액션
  "proposed_action": {/* json */} /* | null */,
  "reason": "string | null",
  "created_at": "ISO-8601",
  "resolved_at": "ISO-8601 | null"
}
```

> 필드는 snake_case로 정렬한다(정본 [`05 §4.4`](../05-data-model/04-knowledge-memory-approval.md)). **프로토타입 매핑** — 프로토타입 `type{memory|conflict|apply}`는 정본 ApprovalType의 약식이다: `memory`→`memory_save`, `conflict`→`file_conflict`, `apply`→`data_apply`. 정본에는 그 외 `result_confirm`·`tool_permission`·`task_proposal`도 존재한다.

## 엔드포인트

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `GET /projects/:id/approvals` | 인박스 항목(`type·impact·status·actions`, `status: pending` 필터). 홈 카드 `waiting` 카운트의 출처. |
| 🔵 | `POST /projects/:id/approvals/:approvalId/resolve` | `action` 적용. type별로 하위 계층 호출에 위임. |

## type별 위임

| type (정본 / 프로토타입) | 의미 | 위임 대상 |
| --- | --- | --- |
| `memory_save` (구 `memory`) | User Memory 후보 승인 | [`09-memory`](./09-memory.md) `POST /memory/:id/resolve` |
| `file_conflict` (구 `conflict`) | 파일 동기화 충돌 | [`10-knowledge-and-sync`](./10-knowledge-and-sync.md) `POST /projects/:id/sync/resolve` |
| `data_apply` (구 `apply`) | Result 자료 반영 승인 | [`08-result`](./08-result.md) 자료 반영 단계 |
| `result_confirm` | Result 확정 게이트 | [`08-result`](./08-result.md) `confirm` |
| `tool_permission` | 도구 사용 권한 | [`07-execution`](./07-execution.md) 인라인 허용 |
| `task_proposal` | Task 제안 승인 | [`06-proposal`](./06-proposal.md) 제안 채택 |

## 호출 흐름 — 인박스 처리 (S09)

1. 하위 계층이 결정거리를 만들면 `status: pending` 항목 생성 + 프로젝트 `/stream`으로 `approval.added` 푸시.
2. `GET /projects/:id/approvals` → drawer 렌더.
3. 항목 액션 → `POST /projects/:id/approvals/:approvalId/resolve` → 해당 계층 처리로 위임 → `status: approved | rejected`(+ `resolved_at`) + `waiting` 카운트 감소.

> 인박스는 **집계/라우팅 레이어**다. 실제 상태 변경은 위 위임 대상 엔드포인트가 수행하며, 이 계층은 FE에 단일 진입점을 제공한다.
