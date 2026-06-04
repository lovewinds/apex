# 10 · Knowledge / Sync 계층

> ⚠️ **초안(Draft)** — 확정 전 검토용. anchor: [`07-backend-api`](../07-backend-api.md) · 규약: [`01-conventions`](./01-conventions.md).

프로젝트 지식 트리·아티팩트 조회와 **로컬 파일 외부 변경 감지·충돌 해결**을 담당한다([`01 §7.3`](../01-project-overview/07-core-concepts.md), [`02 §9 지식 저장 정책`](../02-product-definition/09-knowledge-storage-policy.md)). 로컬 우선 제품이라 외부 편집은 상시 발생한다고 본다. 화면 S08(Knowledge View). 정본 스키마는 데이터 모델([`05-data-model`](../05-data-model.md) · [`05 §4 Knowledge·Memory·Approval`](../05-data-model/04-knowledge-memory-approval.md))이며, 실행 중 사용 자료 버전 기록은 런타임([`06-runtime-execution`](../06-runtime-execution.md))을 따른다.

## 데이터 형태 (정본 — 05 §4.1·§4.2·§4.6)

```jsonc
// KnowledgeItem (tree, 05 §4.1)
{
  "id": "string",
  "project_id": "string",
  "name": "string",
  "type": "doc | folder",                     // KnowledgeItemType
  "parent_id": "string | null",
  "children": ["string"] /* | null */,
  "path": "knowledge/chapters/01-between-times.md | null",
  "summary": "string | null",
  "related_task_ids": ["t3"],
  "related_artifact_refs": [/* ArtifactRef */],
  "sync": "synced | conflict | external_modified",  // SyncState
  "last_indexed_at": "ISO-8601 | null",
  "external_modified_at": "ISO-8601 | null",
  "updated_at": "ISO-8601"
}

// Artifact (05 §4.2)
{
  "id": "string",
  "project_id": "string",
  "task_id": "string | null",
  "execution_id": "string | null",
  "name": "string",
  "type": "string",
  "format": "string | null",
  "storage_ref": "string | null",
  "version": 0,                               // int
  "source_refs": [/* SourceRef */],
  "created_at": "ISO-8601",
  "updated_at": "ISO-8601"
}

// FileSyncState (05 §4.6)
{
  "knowledge_item_id": "string",
  "state": "synced | conflict | external_modified",  // SyncState
  "app_editing": false,                       // bool
  "external_modified_at": "ISO-8601 | null",
  "resolution_options": ["다시 불러오기", "현재 편집 유지", "비교 후 반영"]
}
```

> 필드는 snake_case로 정렬한다(정본 [`05 §4`](../05-data-model/04-knowledge-memory-approval.md)). **프로토타입 매핑** — `updatedAt`→`updated_at`, `relatedTasks`→`related_task_ids`, `relatedArtifacts`→`related_artifact_refs`, `lastIndexed`→`last_indexed_at`, `externalModified`→`external_modified_at`. 프로토타입의 `sync: "conflict | null"`은 정본 SyncState enum(`synced | conflict | external_modified`)으로 대체된다(`null`→`synced`). `KnowledgeDetail`은 `KnowledgeItem`의 상세 뷰로 통합한다.

## 엔드포인트

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `GET /projects/:id/knowledge` | 지식 트리(`type·sync`). |
| 🔵 | `GET /projects/:id/knowledge/:itemId` | 상세(`summary·related_task_ids·related_artifact_refs·path·last_indexed_at·external_modified_at·sync`). |
| 🔵 | `GET /projects/:id/artifacts` | 산출물 목록(`Artifact`: `type·format·version·source_refs`). |
| 🔵 | `GET /projects/:id/sync-state` | 파일 동기화 상태(`FileSyncState`: `state·app_editing·external_modified_at·resolution_options`). |
| 🔵 | `POST /projects/:id/sync/resolve` | 충돌 해결 — `file_path`, `action: reload \| keep \| merge_preview`(= `resolution_options`의 다시 불러오기 / 현재 편집 유지 / 비교 후 반영). |
| 🔵 | `POST /projects/:id/reindex` | 수동 재인덱싱. |
| 🟡 | 아티팩트 버전 관리·자료 검색 | *향후 확장(R1).* |

## 호출 흐름 — 파일 변경 감지 (S08)

1. 외부 도구가 파일 수정 → 서버 워처(fswatch/chokidar)가 감지.
2. 앱 편집 중(`app_editing: false`)이 아니면 자동 재인덱싱, 편집 중이면 `state: conflict` + `resolution_options` 제시.
3. 프로젝트 `/stream`([`01-conventions` SSE](./01-conventions.md))으로 `sync.conflict` 경보 푸시.
4. `GET /projects/:id/sync-state` → 충돌 목록 → `POST /projects/:id/sync/resolve`(`reload`/`keep`/`merge_preview`).

> Task 실행은 입력을 사전 와이어링하지 않고 실행 중 프로젝트 자료를 직접 읽으며, 실제 사용한 파일 버전만 `TaskExecution.used_input_versions`에 기록한다([`06-runtime-execution`](../06-runtime-execution.md), [`07-execution`](./07-execution.md)). 이는 R1 동시성/쓰기 잠금 모델의 토대다.
