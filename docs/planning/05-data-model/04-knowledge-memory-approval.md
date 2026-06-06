> 상위 문서: [05. 데이터 모델](../05-data-model.md)

## 4. 자료·메모리·승인·동기화

핵심 실행 체인([§3](./03-phase-task-agent.md))을 둘러싼 주변 엔티티 — 프로젝트 지식 자료, 메모리(2계층), 승인, 결정 기록, 파일 동기화, 고급 로그.

### 4.1 KnowledgeItem (프로젝트 지식 자료)

Project Knowledge Schema의 인스턴스. 단순 첨부가 아니라 각 Task·Agent가 읽고 업데이트하는 **작업 지식**이다([01 §7.3](../01-project-overview/07-core-concepts.md#73-project-knowledge-schema)). 트리(doc/folder) 구조.

| Field | Type | Description |
|---|---|---|
| id | string | knowledge item id |
| project_id | string | 소속 Project |
| name | string | 표시 이름 (예: "전체 도서 구성") |
| type | `KnowledgeItemType` | doc \| folder |
| parent_id | string nullable | 부모 folder (트리) |
| children | [string] nullable | folder의 하위 항목 id |
| path | string nullable | 로컬 경로 (예: `knowledge/chapters/01-between-times.md`) |
| summary | text nullable | 자료 요약 |
| related_task_ids | [string] | 연관 Task |
| related_artifact_refs | [ArtifactRef] | 연관 산출물 |
| sync | `SyncState` | synced \| conflict \| external_modified |
| last_indexed_at | datetime nullable | 마지막 인덱싱 시각 |
| external_modified_at | datetime nullable | 외부 수정 감지 시각 |
| updated_at | datetime | 수정 시각 |

규칙:

- 자료 변경은 Task Result의 `changes`(changelog)로 추적된다([§3.8](./03-phase-task-agent.md#38-result--2계층-agentresult--taskresult)).
- Markdown으로 저장(`knowledge/`), 인덱스/관계는 별도 store([§6](./06-storage-invariants.md)).

> **프로토타입 매핑** — `data.js`의 `project.knowledge.tree[]`(+ `detail{}`)가 KnowledgeItem 트리에 대응한다.

### 4.2 Artifact (산출물)

Task 실행이 생성한 산출물. 초안·리포트·체크리스트 등.

| Field | Type | Description |
|---|---|---|
| id | string | artifact id |
| project_id | string | 소속 Project |
| task_id | string nullable | 생성 Task |
| execution_id | string nullable | 생성 TaskExecution |
| name | string | 제목 (예: "outline v2") |
| type | string | 산출물 유형 (템플릿 artifact types) |
| format | string nullable | markdown, docx 등 |
| storage_ref | string nullable | 저장 위치 (`knowledge/artifacts/…`) |
| version | integer | 버전 |
| source_refs | [SourceRef] | 참조한 자료 |
| created_at / updated_at | datetime | 생성·수정 시각 |

규칙: Artifact가 이후 Task에서 참조되면 입력 자료로 연결될 수 있다.

> **프로토타입 매핑** — Result의 `new_artifacts`([§3.8](./03-phase-task-agent.md#38-result--2계층-agentresult--taskresult))와 템플릿 `artifacts`가 Artifact에 대응한다.

### 4.3 MemoryEntry (Project / User Memory)

업무 지식과 사용자 선호를 표현하는 메모리. 2계층([01 §7.11](../01-project-overview/07-core-concepts.md#711-layered-memory)). Result에서 후보가 추출된다.

| Field | Type | Description |
|---|---|---|
| id | string | memory id |
| scope | `MemoryScope` | project \| user |
| owner_id | string | project_id 또는 user_id |
| kind | string | goal \| constraint \| preference \| decision \| style 등 |
| text | text | 메모리 내용 |
| status | `MemoryStatus` | candidate \| auto_saved \| proposed \| approved \| rejected \| superseded |
| confidence | string nullable | low \| medium \| high |
| source_refs | [Ref] | 근거 (Result/TaskExecution/Source) |
| created_from_execution_id | string nullable | 추출된 실행 |
| supersedes_memory_id | string nullable | 대체한 메모리 |
| created_at / updated_at | datetime | 생성·수정 시각 |

규칙:

- **Project 저위험은 자동 저장**(`auto_saved`), **User scope는 승인 기반**(`proposed → approved`)이다.
- 모든 메모리는 근거(source_refs 또는 생성 실행 참조)를 가져야 한다.
- Memory 후보는 Task Result의 `summary`·`decision`에서 추출된다(`memory_candidates`, [§3.8.2](./03-phase-task-agent.md#382-taskresult-사용자-확정-대상-s18)).
- 충돌 시 `superseded` 관계를 쓴다. 조직 공통 지식(organization scope)은 MVP 제외.

> **프로토타입 매핑** — `result.memoryCandidates[{ scope, text, needsApproval }]`가 추출 단계의 MemoryCandidate이고, S13 Memory Ledger가 저장된 MemoryEntry를 보여준다.

### 4.4 ApprovalItem

사용자의 승인·답변·검토가 필요한 항목. S09 Approval Inbox로 노출.

| Field | Type | Description |
|---|---|---|
| id | string | approval id |
| project_id | string nullable | 관련 Project |
| task_id | string nullable | 관련 Task |
| execution_id | string nullable | 관련 TaskExecution |
| type | `ApprovalType` | result_confirm \| memory_save \| data_apply \| file_conflict \| tool_permission \| task_proposal |
| title | string | 제목 |
| body | text | 설명 |
| impact | `RiskLevel` | low \| medium \| high |
| status | string | pending \| approved \| rejected \| expired |
| actions | [string] | 사용자 선택지 (예: 승인 / 이번 프로젝트에만 저장 / 거부) |
| proposed_action | json nullable | 승인 시 수행할 action |
| reason | text nullable | 왜 승인이 필요한지 |
| created_at / resolved_at | datetime | 생성·처리 시각 |

> **프로토타입 매핑** — `project.approvals[{ id, type, impact, title, body, reason, actions }]`가 ApprovalItem에 대응한다(프로토타입 type: memory \| conflict \| apply).

### 4.5 DecisionRecord

프로젝트 안에서 명시적으로 내려진 결정. Task Result의 `decision`이 1차 캡처 지점이며, 별도 노출·retrieval 우선순위를 위해 파생 엔티티로 둘 수 있다.

| Field | Type | Description |
|---|---|---|
| id | string | decision id |
| project_id | string | 소속 Project |
| task_id | string nullable | 결정이 내려진 Task |
| result_id | string nullable | 출처 TaskResult |
| title | string | 결정 제목 |
| decision | text | 결정 내용 |
| rationale | text nullable | 결정 이유 |
| created_at | datetime | 생성 시각 |

규칙: Task Result의 `decision` 텍스트에서 파생된다. 중요한 결정은 Project Memory에도 요약 저장될 수 있다. 보고/이후 작업 시 "확정된 맥락"으로 우선 retrieval.

### 4.6 FileSyncState (local-first 동기화)

local-first 저장에서 외부 파일 변경을 감지·표면화한다([01 §7.12](../01-project-overview/07-core-concepts.md#712-local-storage-and-file-sync), [02 §8.6](../02-product-definition/08-task-execution-policy.md#86-실행-동시성과-쓰기-권한)).

| Field | Type | Description |
|---|---|---|
| knowledge_item_id | string | 대상 자료 |
| state | `SyncState` | synced \| conflict \| external_modified |
| app_editing | boolean | 앱에서 편집 중인지 |
| external_modified_at | datetime nullable | 외부 수정 시각 |
| resolution_options | [string] nullable | 다시 불러오기 / 현재 편집 유지 / 비교 후 반영 |

규칙:

- 앱에서 편집 중이 아닌 파일이 바뀌면 자동 재인덱싱.
- 앱에서 편집 중인 자료가 외부에서 바뀌면 `conflict`로 표시하고 선택지 제공(S11).
- Agent 실행 중 사용한 자료의 버전/수정 시각은 TaskExecution의 `used_input_versions`에 기록.

### 4.7 ToolCallLog (고급 실행 로그, R2)

도구 호출·MCP·검색·파일 접근의 저수준 raw 로그. 가시성 계층 3(S14, R2 — [02 §8.4](../02-product-definition/08-task-execution-policy.md#84-execution-visibility)). 데이터 모델에는 보존하되 일반 UI에는 노출하지 않는다.

| Field | Type | Description |
|---|---|---|
| id | string | log id |
| execution_id | string | 소속 TaskExecution |
| agent_result_id | string nullable | 관련 AgentResult |
| tool_name | string | 도구 이름 |
| tool_type | string | mcp \| local_file \| web_search 등 |
| input_summary / output_summary | text | 요약 |
| raw_input_ref / raw_output_ref | string nullable | raw 저장 위치 (접근 권한) |
| status | string | requested \| approved \| completed \| failed |
| approval_item_id | string nullable | 연결된 허용 요청 |
| started_at / completed_at | datetime nullable | 시작·완료 시각 |

규칙: 계층 1·2(글랜스·콘솔)는 curated 정보만, raw는 계층 3에서만. 민감 raw는 별도 store + 접근 권한.
