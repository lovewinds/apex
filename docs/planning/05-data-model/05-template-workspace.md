> 상위 문서: [05. 데이터 모델](../05-data-model.md)

## 5. 워크스페이스·템플릿·프로젝트

핵심 체인을 담는 상위 컨테이너들 — Workspace, UserProfile/UserMemory, System Agent Catalog(§[3.6](./03-phase-task-agent.md#36-systemagentcatalog--catalogagent-전역-versioned-불변)에서 정의), ProjectTypeTemplate, Project.

### 5.1 Workspace

로컬 앱의 최상위 작업 공간. MVP는 개인 workspace 하나가 기본이며, 향후 조직 workspace로 확장 가능하도록 scope를 둔다.

| Field | Type | Description |
|---|---|---|
| id | string | workspace id |
| name | string | 이름 |
| mode | string | personal (MVP) \| organization (향후) |
| storage_root | string | 로컬 저장 위치 |
| default_project_id | string nullable | 마지막 사용 프로젝트 |
| settings | json | 전역 설정 |
| created_at / updated_at | datetime | 생성·수정 시각 |

관계: Workspace has many Projects, many ProjectTypeTemplates, one SystemAgentCatalog, one UserProfile.

### 5.2 UserProfile

사용자 전역 설정과 User Memory의 소유자.

| Field | Type | Description |
|---|---|---|
| id | string | user profile id |
| workspace_id | string | workspace id |
| display_name | string | 사용자 이름 |
| preferences | json | 기본 언어·문체·UI 설정 |
| created_at / updated_at | datetime | 생성·수정 시각 |

관계: UserProfile owns User Memory(`MemoryEntry scope=user`, §[4.3](./04-knowledge-memory-approval.md#43-memoryentry-project--user-memory)); creates Projects.

### 5.3 SystemAgentCatalog / CatalogAgent

전역·versioned·불변 원본 카탈로그. **필드 정의는 [§3.6](./03-phase-task-agent.md#36-systemagentcatalog--catalogagent-전역-versioned-불변)에 있다**(핵심 체인과 함께 두기 위함). 여기서는 소유 관계만 — Workspace가 단일 SystemAgentCatalog를 가지고, CatalogAgent들이 AgentInstance(§[3.4](./03-phase-task-agent.md#34-agentinstance-집합-멤버-s06))의 `base`로 참조된다. MVP 시드 9개.

### 5.4 ProjectTypeTemplate

특정 개인 프로젝트 유형을 시작하기 위한 기본 구성([01 §7.2](../01-project-overview/07-core-concepts.md#72-project-type-template)).

| Field | Type | Description |
|---|---|---|
| id | string | template id (예: publishing, novel, coding) |
| workspace_id | string | workspace id |
| name | string | 이름 (예: "도서 출판") |
| description | text | 설명 |
| knowledge_schema | json | 기본 자료 구조 (KnowledgeItem 트리 시드) |
| phase_structure | [{ name, description, order }] | 기본 Phase 구성 |
| initial_tasks | json nullable | Phase별 초기 Task (비어 있거나 1~2개) |
| default_agent_picks | [catalog_id] | System Catalog에서 default로 가져올 원본 |
| artifact_types | [string] | 기본 산출물 유형 |
| review_criteria | json nullable | 기본 검토 기준 |
| memory_policy | json nullable | 기본 메모리 저장 정책 |
| version | integer | template version |
| created_at / updated_at | datetime | 생성·수정 시각 |

규칙:

- 새 Project 생성 시 템플릿 구성이 Project 안으로 **복사**된다(local copy). 이후 프로젝트별 수정은 원본 템플릿을 즉시 변경하지 않는다.
- 프로젝트에서 검증된 개선은 향후 template improvement proposal로 승격 가능(R1+).
- 사용자가 템플릿에 새 원본 agent를 추가하는 것이 아니라, default_agent_picks로 카탈로그 원본을 가리킨다.

> **프로토타입 매핑** — `data.js`의 `TEMPLATES[{ id, name, knowledgeSchema, flow(=phase 이름), agents(=default picks), artifacts }]`가 ProjectTypeTemplate에 대응한다. 프로토타입 `flow`는 Phase 이름 목록이다.

### 5.5 Project

하나의 개인 프로젝트 흐름. 여러 Phase·Task·Agent·자료·산출물·결정·메모리가 누적되는 컨테이너. **Project 자체는 실행되지 않는다**([01 §7.1](../01-project-overview/07-core-concepts.md#71-project)).

| Field | Type | Description |
|---|---|---|
| id | string | project id |
| workspace_id | string | workspace id |
| name | string | 프로젝트 이름 |
| template_id | string | 시작 템플릿 |
| template_copy | json | 프로젝트 로컬 템플릿 사본 |
| goal | text nullable | 프로젝트 목표 |
| status | string | active \| waiting_user \| completed \| archived |
| stage_label | string nullable | 현재 단계 요약 라벨 (UI) |
| project_default_agent_layer | json nullable | (선택) 프로젝트 공통 agent 지침. 평소 비어 있음 |
| folder | string | 로컬 저장 폴더 (예: `~/Documents/projects/essay-2026`) |
| favorite | boolean | 즐겨찾기 |
| phases | [Phase] | Phase 목록 (선형) — §[3.2](./03-phase-task-agent.md#32-phase) |
| created_at / updated_at | datetime | 생성·수정 시각 |

관계:

- Project belongs to Workspace
- Project has many Phases → Tasks (§[3](./03-phase-task-agent.md))
- Project has KnowledgeItems, Artifacts, ProjectMemory(`scope=project`), ApprovalItems, DecisionRecords, FileSyncState (§[4](./04-knowledge-memory-approval.md))

규칙:

- **Project가 1차 컨텍스트 경계** — 기본 retrieval은 현재 Project 안의 자료·메모리 우선. 다른 Project 참조는 명시적 사용자 선택/승인 필요.
- **Project Default Layer**는 선택이며 평소 비어 있다(§[3.4](./03-phase-task-agent.md#34-agentinstance-집합-멤버-s06) 상속 모델의 중간 층).

> **프로토타입 매핑** — `data.js`의 `PROJECTS[]` 각 항목(`id, name, template, goal, status, folder, favorite, phases[], tasks[], edges[], approvals[], knowledge{}, selectedTaskId`)이 Project에 대응한다. 프로토타입은 `tasks[]`를 Project 레벨 평탄 배열로 두고 `phaseId`로 Phase에 귀속시킨다(canonical은 Phase가 Task를 소유).
