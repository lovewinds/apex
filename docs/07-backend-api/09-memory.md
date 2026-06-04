# 09 · Memory 계층

> ⚠️ **초안(Draft)** — 확정 전 검토용. anchor: [`07-backend-api`](../07-backend-api.md) · 규약: [`01-conventions`](./01-conventions.md).

두 계층 메모리([`02 §10`](../02-product-definition/10-memory-policy.md))를 다룬다: **Project Memory**(프로젝트 내부, 자동 추출) / **User Memory**(프로젝트 횡단, 승인 필요). 메모리 후보는 Result 확정 시 추출된다([`08-result`](./08-result.md)). 화면 S09(승인 인박스 일부). 정본 스키마는 데이터 모델([`05-data-model`](../05-data-model.md) · [`05 §4 Knowledge·Memory·Approval`](../05-data-model/04-knowledge-memory-approval.md))이며, 후보 추출 시점은 런타임([`06-runtime-execution`](../06-runtime-execution.md))을 따른다.

## 데이터 형태 (정본 — 05 §4.3 MemoryEntry)

```jsonc
// MemoryEntry
{
  "id": "string",
  "scope": "project | user",                 // MemoryScope
  "owner_id": "string",                       // project_id 또는 user_id
  "kind": "goal | constraint | preference | decision | style",
  "text": "string",
  "status": "candidate | auto_saved | proposed | approved | rejected | superseded",  // MemoryStatus
  "confidence": "low | medium | high | null",
  "source_refs": [/* Ref */],                 // 모든 메모리는 근거 필요
  "created_from_execution_id": "string | null",
  "supersedes_memory_id": "string | null",
  "created_at": "ISO-8601",
  "updated_at": "ISO-8601"
}
```

> 필드는 snake_case로 정렬한다(정본 [`05 §4.3`](../05-data-model/04-knowledge-memory-approval.md)). **프로토타입 매핑** — `content`→`text`, `source`→`source_refs`, `relatedArtifacts`→`source_refs`(근거 참조로 통합), `createdAt`→`created_at`. 프로토타입의 `approvalState{proposed|approved|rejected}`는 정본 `status`(MemoryStatus 전체 enum: `candidate|auto_saved|proposed|approved|rejected|superseded`)로 대체된다 — Project scope 저위험 후보는 `auto_saved`로 자동 저장되고, User scope는 `proposed`→`approved` 승인 기반으로 전이한다.

## 엔드포인트

### Project Memory

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `GET /projects/:id/memory` | Project Memory 항목(`kind·text·status·confidence·source_refs`). R0은 Result 기반 자동 추출. |
| 🟡 | `POST/PATCH/DELETE /projects/:id/memory` | 수동 관리. *향후 확장(R1 관리 화면).* |

### User Memory (전역, 승인 필요)

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `GET /memory/inbox` | 승인 대기 User Memory 후보(전역 inbox, `status: proposed`). |
| 🔵 | `POST /memory/:memoryId/resolve` | `action: approve \| project_only \| reject`. `approve`→`status: approved`(User Memory 저장), `project_only`→해당 프로젝트로만(`scope: project`로 저장), `reject`→`status: rejected`(폐기). |
| 🟡 | User Memory 관리 화면 | *향후 확장.* |

## 호출 흐름 — 메모리 승인 (S18 → S09)

1. Result 확정([`08-result`](./08-result.md) `confirm`) → `TaskResult.summary·decision`에서 후보 추출(`MemoryCandidate { scope, text, needs_approval }`).
2. `scope: project` 후보 → 낮은 위험은 자동 저장(`status: auto_saved`, Project Memory).
3. `scope: user`(`needs_approval: true`) 후보 → `status: proposed`로 `GET /memory/inbox`에 노출.
4. 사용자 결정 → `POST /memory/:memoryId/resolve`(`approve`/`project_only`/`reject`).

> Project Memory는 프로젝트 내부에만 영향하므로 자동 저장(`auto_saved`) 후보가 될 수 있고, User Memory는 여러 프로젝트에 영향하므로 항상 승인(`proposed`→`approved`)을 거친다. 모든 메모리는 `source_refs`에 근거를 둔다.
