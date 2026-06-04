> 상위 문서: [05. 데이터 모델](../05-data-model.md)

## 3. 핵심 엔티티 — Phase → Task → Agent

이 절은 데이터 모델의 **심장**이다. 사용자에게 노출되는 1차 단위(Phase / Task / Agent)와 그 실행·산출(Task Execution / Result)을 필드 수준으로 정의한다. 개념 정의의 단일 출처는 [01 §7.4–§7.9](../01-project-overview/07-core-concepts.md#74-phase)이고, 실행 정책은 [02 §8](../02-product-definition/08-task-execution-policy.md)이다. 여기서는 그 개념을 **저장 가능한 데이터**로 옮긴다.

용어 원칙: `Container Loop` / `Execution Loop` / `DAG` / `Execution Conductor`는 **내부 구현 개념**이고 사용자 노출 어휘는 [01 §7.9 매핑 표](../01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념)가 단일 출처다. 이 문서는 데이터 모델이므로 내부 개념명을 그대로 쓴다(사용자 표면 카피가 아님).

### 3.1 소유 관계 (이 절 범위)

```txt
Project
  └─ Phase                       # 논리적 묶음, 선형 순서, 실행 X
       └─ Task                   # 실제 실행 단위, 재귀 가능
            ├─ AgentInstance[]   # 참여 에이전트 집합(SET) — S06 소유
            ├─ flow (AgentStep[] + edges)   # 실행 흐름(ORDER) = DAG — S05 소유, flow ⊆ 집합
            ├─ children: Task[]  # 재귀 자식 (자동 상속)
            ├─ TaskExecution[]   # 0..N 회 실행 기록
            │    └─ AgentResult[]   # 에이전트 1회 실행 산출(1급)
            │    └─ ExecutionEvent[] # 콘솔 이벤트 스트림(S20)
            └─ TaskResult?       # 사용자 확정 대상(S18), 완료 시 채워짐
```

핵심 분리(2026-06-02·06-03 개정):

- **집합(SET) = `Task.agent_instances` — S06 Agent Assignment 소유.** 이 Task에서 쓸 수 있고 배정된 에이전트와 각자의 수정. 순서 무관.
- **순서(ORDER) = `Task.flow` (AgentStep DAG) — S05 Task Detail 소유, 실행 순서의 단일 출처(SoT).** 흐름에 등장하는 에이전트는 반드시 집합의 부분집합.

---

### 3.2 Phase

Phase는 Project 안의 논리적 묶음이다. **Result를 직접 만들지 않으며**, 완료는 사용자 수동 확정이다([01 §7.4](../01-project-overview/07-core-concepts.md#74-phase)).

| Field | Type | Description |
|---|---|---|
| id | string | phase id |
| project_id | string | 소속 Project |
| name | string | Phase 이름 (예: "전체 구성 설계") |
| description | text nullable | Phase 목표·설명 (사용자 노출 `goal`) |
| status | `PhaseStatus` | not_started \| active \| in_review \| done |
| order | integer | Phase 간 선형 순서 (1부터) |
| created_at / updated_at | datetime | 생성·수정 시각 |

관계:

- Phase belongs to Project
- Phase has many Tasks (선형 순서, `Task.order`)

규칙:

- **실행되지 않는다** — Phase 자체는 Result를 만들지 않는다. Phase 정의 시점의 Task 구성(Container Loop 메타 작업)은 일어나지만 Result로 기록하지 않는다.
- **확정 대기(`in_review`)** — 하위 Task가 모두 `completed`가 되면 Phase는 자동으로 `in_review`(확정 대기)로 전환된다. `in_review`에서 어떤 Task가 다시 실행되거나 새 Task가 추가되면 다시 `active`로 되돌아간다.
- **완료 = 수동 확정** — `in_review`에서도 `done`(완료)은 사용자가 명시적으로 확정해야 한다. 자동으로 `done`이 되지 않으며([02 §8.5](../02-product-definition/08-task-execution-policy.md#85-phase-completion)), 다음 Phase 자동 전환도 없다.
- Phase 진척은 하위 Task들의 Result 누적으로 본다(파생 값, 저장 X).
- Phase는 프로젝트 **내부 단계**이며 제품 Release(R0/R1/R2)와 다른 개념이다.

---

### 3.3 Task (재귀)

Task는 사용자가 이해하는 실제 실행 단위다. 여러 Agent가 조합되어 동작하고, 끝나면 반드시 Result를 남긴다. **재귀 가능**(자식 Task)하다([01 §7.5](../01-project-overview/07-core-concepts.md#75-task)).

| Field | Type | Description |
|---|---|---|
| id | string | task id |
| project_id | string | 소속 Project |
| phase_id | string | 소속 Phase |
| parent_task_id | string nullable | 부모 Task (최상위 Task는 null, 자식 Task는 부모 id) |
| name | string | Task 이름 (프로토타입 `title`) |
| objective | text | Task 목표 |
| description | text nullable | 상세 설명 |
| depends_on | [string] | 같은 Phase 내 선행 Task id 목록 (단순 의존성) |
| order | integer | 같은 Phase·같은 부모 안의 순서 |
| agent_instances | [AgentInstance] | **참여 에이전트 집합(SET)** — §3.4. S06 소유 |
| flow | Flow | **에이전트 실행 흐름(DAG)** — §3.5. S05 소유 |
| children | [string] nullable | 자식 Task id 목록 (재귀, 깊이 무제한; UI는 2단계까지) |
| state | `TaskState` | §[02 §8.1](../02-product-definition/08-task-execution-policy.md#81-task-state) |
| executions | [TaskExecution] | 0..N 회 실행 기록 — §3.7 |
| result | TaskResult nullable | 완료 시 채워짐 — §3.8. `state=completed` ⇔ TaskResult 확정 |
| input_refs | [SourceRef] nullable | **실행 후** 참조한 자료 목록 (사전 wiring 아님, [02 §8.3](../02-product-definition/08-task-execution-policy.md#83-task-실행-lifecycle-내부-메커니즘-execution-loop)) |
| output_refs | [ArtifactRef] nullable | 산출 자료 (Result.changes/new_artifacts로 표현) |
| sync | `SyncState` nullable | 관련 자료 동기화 경고 표면용 |
| created_at / updated_at | datetime | 생성·수정 시각 |

관계:

- Task belongs to Phase (and Project)
- Task may have parent Task (`parent_task_id`) and many child Tasks (`children`)
- Task has many AgentInstances (집합)
- Task has one Flow (실행 순서, AgentStep DAG)
- Task has many TaskExecutions
- Task has one TaskResult (완료 시)

규칙:

- **완료 = Task Result 확정** — `state=completed`는 사용자가 TaskResult를 확정했을 때만 성립한다.
- **순서 모델**: 같은 Phase 내 Task 간 = 선형 + 단순 의존성(`depends_on`), 의존 없으면 병렬 실행 허용. 재귀 자식 Task 간 = 부모 Task가 관리(기본 선형).
- **자식 Task 상속**: 자식 Task의 AgentInstance는 부모의 것을 **자동 상속**(§3.4). 다른 Task로 옮기려면 명시적 복제.
- **집합 ≠ 순서**: 참여 에이전트 추가/제거는 `agent_instances`(S06), 실행 순서는 `flow`(S05). `flow`에 등장하는 에이전트는 `agent_instances`의 부분집합이어야 한다(불변조건).
- **`depends_on` ≠ `flow` (다른 층위, 대체 불가)**: 순서는 3층위로 분리된다 — ① Phase 간(`Phase.order`), ② **같은 Phase 안 형제 Task 사이**(`depends_on`), ③ **한 Task 내부 에이전트 사이**(`flow`/DAG, §3.5). `flow`는 한 Task **안**의 에이전트 실행 순서이고 `depends_on`은 Task **사이**의 실행 의존이므로, `flow`로 `depends_on`을 대체할 수 없다. `depends_on`은 형제 Task 간 **병렬 분기**를 표현한다(의존이 없으면 병렬 실행 허용) — 단순 선형이면 `order`만으로 충분하지만, 분기/합류가 있으면 의존 간선이 필요하다. 프로토타입은 이 Task 간 의존을 project-level `edges`로 그리며, `depends_on`은 그 `edges`의 Task별 정규화다.
- `proposal_pending` 상태의 Task는 Container Loop이 만든 제안 초안이며, 사용자 확정 전에는 정식 Task로 캔버스에 반영되지 않는다([02 §8.2](../02-product-definition/08-task-execution-policy.md#82-task-제안-lifecycle-내부-메커니즘-container-loop)).

> **프로토타입 매핑** — `design/data.js`의 Task는 `title`(→name), `agents`(에이전트 id 목록) + `agentMeta`(에이전트별 수정·출처·상속) 두 필드로 집합을 표현하고, `steps`(상태 포함 평탄 목록)로 흐름을 표현한다. canonical 모델은 이를 `agent_instances`(집합)와 `flow`(순서)로 정규화한다. 프로토타입 `task.status`는 `TaskState`의 약식 표기다 — proto `pending` → canonical `ready`/`not_started`, proto `waiting_user` → `waiting_user_input`, proto `proposal_pending`/`running`/`completed`는 동일. Phase 간 의존선은 프로토타입에서 project-level `edges`로 그려진다(시각화용).

---

### 3.4 AgentInstance (집합 멤버, S06)

Task에 배정되는 에이전트 단위. System Agent Catalog의 원본을 상속하고 **수정 사항(차이)만** 기록한다([01 §7.8](../01-project-overview/07-core-concepts.md#78-agent)). 3계층 상속: `System Catalog 원본 → (선택) Project Default → Task Instance → Child Task Instance`.

| Field | Type | Description |
|---|---|---|
| id | string | instance id |
| task_id | string | 소속 Task |
| base | { catalog_id, version } | 상속한 원본 ref. **생성 시점 버전으로 잠금** (예: `System.Search@v0.2`) |
| edits.instruction | [string] | 추가·수정 지침 (예: "검색 출처 — 메이저 언론사 위주") |
| edits.tools.add | [string] | 도구 추가 (예: `citation-check`) |
| edits.tools.remove | [string] | 도구 제거 |
| edits.tools.replace | [{ from, to }] | 도구 교체 (예: `default-search` → `naver-blog-mcp`) |
| source | `AgentInstanceSource` | template \| proposal \| user — 이 인스턴스가 어디서 왔는지 |
| inherited | boolean | 부모 Task에서 자동 상속된 인스턴스인지 |
| update_available | string nullable | 원본 카탈로그에 더 최신 버전이 있을 때 그 버전(예: `v0.3`). 알림만, 자동 follow X |

관계:

- AgentInstance belongs to Task
- AgentInstance.base references a CatalogAgent version (§3.6)
- Child Task의 AgentInstance는 부모 AgentInstance를 `inherited=true`로 복제

규칙:

- **수정 = 지침(`instruction`) + 도구(`tools.add`/`tools.remove`/`tools.replace`) 차이만 저장.** `edits`가 모두 비어 있으면 원본 그대로다(수정 배지 없음). 지침 편집은 `instruction` 목록을 직접 저작하고, 도구는 추가/제거/교체로 나뉜다.
- **원본 버전 잠금** — `base.version`은 생성 시점 버전을 가리킨다. 원본이 갱신돼도 자동으로 따라가지 않고 `update_available`로 알림만 띄운다. 이유: Task의 과거 실행 결과 재현성.
- **집합이지 순서가 아니다** — AgentInstance 목록은 멤버십(누가 배정됐나)만 표현한다. 순서 번호를 붙이지 않는다. 실행 순서는 `Flow`(§3.5)가 가진다.
- **자식 상속** — 자식 Task는 부모 AgentInstance를 자동 상속(`inherited=true`)하고 추가 수정 가능. 다른 Task로 가져다 쓰려면 명시적 복제 액션.

> **프로토타입 매핑** — `data.js`의 `task.agentMeta[agentId] = { source, inherited, edits }`가 AgentInstance에 대응한다. 단, 프로토타입 `edits`는 아직 **구판 `{ add, replace, remove }`** 형태다(미마이그레이션). canonical 매핑: proto `add` → `edits.instruction`, proto `replace`(도구 교체) → `edits.tools.replace`(`{from,to}`). `base`는 `task.agents`의 agentId로 `AGENTS[id]`(catalogId@version)를 조회해 채우고, `update_available`은 `AGENTS[id].updateAvailable`로 표현된다. 프로토타입 코드(`data.js`·S17 `AgentEditor`)의 새 `edits` 구조 마이그레이션은 후속 과제다.

---

### 3.5 Flow / AgentStep (실행 흐름 = DAG, S05)

에이전트들이 **어떤 순서로 실행되는지**를 정의한 내부 DAG. 사용자 노출어는 "에이전트 실행 흐름"(DAG 비노출). 참여 집합(§3.4)과 별개로 그 멤버들의 실행 순서/관계를 다룬다. **실행 순서의 단일 출처(SoT)**.

**Flow**

| Field | Type | Description |
|---|---|---|
| nodes | [AgentStep] | 실행 단계 노드 |
| edges | [[step_id, step_id]] | 노드 간 방향성 간선 (비순환). MVP는 주로 선형, 분기/병렬은 R1+ |

**AgentStep** (Flow node)

| Field | Type | Description |
|---|---|---|
| id | string | step id |
| task_id | string | 소속 Task |
| name | string | 단계 이름 (예: "초안 작성", "논리·독자 적합성 검토") |
| agent | string nullable | 수행 에이전트 (AgentInstance/agentId 참조). 시스템 자료 반영 단계 등은 null |
| status | `AgentStepStatus` | pending \| running \| completed \| blocked \| failed \| skipped |
| approval | boolean | 이 단계가 사용자 승인(자료 반영 등)을 요구하는지 |
| order | integer | 흐름 내 표시 순서 |

관계:

- Flow belongs to Task (1:1)
- AgentStep.agent ⊆ Task.agent_instances (불변조건: 흐름은 집합의 부분집합)

규칙 — **상태별 편집 범위**([02 §8.8](../02-product-definition/08-task-execution-policy.md#88-실행-흐름-편집-범위--상태별)):

- **실행 전**(`ready`/`not_started`) — 전체 순서 편집(드래그 재정렬). 참여 에이전트 추가/제거는 흐름이 아니라 S06 집합 변경.
- **실행 중**(`running`) — 이후(`pending`) 단계 순서만 드래그 재정렬. 진행 중(`running`) 단계는 잠금(중단/일시정지 후 이동), 완료(`completed`) 단계는 고정.
- **실행 완료**(`completed`) — 편집 불가(읽기 전용).
- 흐름의 직접 드래그 편집은 "앞으로의 순서 재구성"이고, **실시간 개입**(건너뛰기·우선순위·일시정지/재개·지침 주입)은 실행 진행자(§3.9, S20)가 맡는다 — 둘은 병행, 같은 단일 활성 Execution Loop에 반영.
- 자유로운 토폴로지 작도(분기/병렬 신설)는 어느 상태에서도 MVP 제외(R1+).

> **프로토타입 매핑** — `data.js`의 `task.steps[] = { name, agent, status, approval? }`가 AgentStep의 평탄(선형) 표현이다. canonical `Flow.edges`는 프로토타입에선 생략(선형 가정)된다.

---

### 3.6 SystemAgentCatalog / CatalogAgent (전역, versioned, 불변)

시스템이 제공하는 역할별 원본 에이전트 카탈로그. AgentInstance의 `base`가 가리키는 대상([01 §7.8](../01-project-overview/07-core-concepts.md#78-agent), [02 §6](../02-product-definition/06-information-architecture.md#6-정보-구조)).

| Field | Type | Description |
|---|---|---|
| id | string | catalog id (예: `System.Writer`, `System.Search`) |
| name | string | 역할 이름 (예: "작성", "검색") |
| role | text | 역할 설명 |
| version | string | 원본 버전 (예: `v0.1`). **versioned·불변** |
| default_tools | [string] nullable | 기본 도구 (S17 교체 대상은 `TOOL_CATALOG`) |

규칙:

- **불변·versioned** — 원본은 수정하지 않고 새 버전으로만 갱신된다. AgentInstance는 특정 버전을 잠근다(§3.4).
- **MVP 시드 9개**(능력/도구 프로파일 기준): 작성 · 퇴고 · 설계 · 비평·리뷰 · 검색 · 인터뷰 · 검증 · 코딩 · 디버깅. 도메인 차이는 AgentInstance 수정으로 흡수([System Catalog 시드 설계](../superpowers/specs/2026-06-03-system-catalog-seed-design.md)).
- 사용자가 카탈로그에 새 원본을 추가하는 기능은 **R2**.
- 전역 스코프(Workspace 소유, §[05](./05-template-workspace.md)).

> **프로토타입 매핑** — `data.js`의 `AGENTS = { id: { id, name, role, catalogId, version, updateAvailable? } }`가 CatalogAgent에 대응한다. 프로토타입은 시드 버전이 섞여 있다(예: `System.Coder@v0.4`) — 카탈로그가 v0.1 이후로 갱신될 수 있다는 모델을 보여주는 샘플 값이다.

---

### 3.7 TaskExecution (1회 실행 run)

Task의 1회 실행 인스턴스. 한 Task는 여러 번 실행될 수 있고, 각 Execution은 독립된 run record를 남긴다. (구 "Task Session" 용어는 폐기 — [01 §7.7](../01-project-overview/07-core-concepts.md#77-task-execution).)

| Field | Type | Description |
|---|---|---|
| id | string | execution id (프로토타입은 `#1`, `#2` 형태) |
| task_id | string | 소속 Task |
| status | `ExecutionStatus` | running \| waiting_user \| waiting_approval \| completed \| failed \| cancelled |
| started_at / finished_at | datetime nullable | 시작·종료 시각 |
| used_agent_instances | [string] | 이번 실행에 쓰인 AgentInstance id |
| used_input_versions | [{ source_ref, version_or_mtime }] | **실제 참조한** 입력 자료와 그 버전/수정 시각 (사전 wiring 아님) |
| agent_results | [AgentResult] | 에이전트별 1회 실행 산출 — §3.8 |
| events | [ExecutionEvent] | 실행 콘솔 이벤트 스트림 (S20) — §3.9 |
| log_ref | string nullable | DAG 실행 로그 저장 위치 (`executions/<id>.json`) |
| result_ref | string nullable | 산출 TaskResult 참조 |

관계:

- TaskExecution belongs to Task
- TaskExecution has many AgentResults and ExecutionEvents
- TaskExecution produces one TaskResult

규칙:

- **단일 활성 Execution Loop** — MVP는 한 번에 하나의 Execution만 활성([02 §8.6](../02-product-definition/08-task-execution-policy.md#86-실행-동시성과-쓰기-권한)). 동시 실행·쓰기 권한 에스컬레이션(Reader-Writer Lock)은 R1+.
- **재현성** — `used_agent_instances` + `used_input_versions`로 과거 실행을 재현 가능하게 보존.
- **실패** — 실패 시 산출 TaskResult를 `failed`로 표시하고 changelog를 노출, 사용자가 확정/거부([02 §8.7](../02-product-definition/08-task-execution-policy.md#87-실패와-재시도)). 자동 rollback·재시도는 R1+.

> **프로토타입 매핑** — `data.js`의 `result.execution = { id, when, agentNames, inputs }`가 TaskExecution의 요약 표현이다(Result에 임베드). canonical 모델은 TaskExecution을 1급 엔티티로 분리하고 `executions/<id>.json`에 저장한다([01 §7.12](../01-project-overview/07-core-concepts.md#712-local-storage-and-file-sync)).

---

### 3.8 Result — 2계층 (AgentResult / TaskResult)

Result는 **실행 단위가 남기는 1급 시민**이다. 두 계층이 있다([01 §7.6](../01-project-overview/07-core-concepts.md#76-result), 2026-05-31 개정). **사용자 확정·Phase 진척·Memory 추출은 Task Result 기준.**

#### 3.8.1 AgentResult (에이전트 1회 실행 산출, 1급 기록)

실행 진행자가 한 에이전트에 보낸 **실행 요청(받은 의뢰)에 대한 완료 응답**. 1급 기록으로 남고 실행 콘솔(S20) 드릴인에서 검토하지만, **MVP에서 개별 확정 게이트는 없다**.

| Field | Type | Description |
|---|---|---|
| id | string | agent result id |
| execution_id | string | 소속 TaskExecution |
| agent_id | string | 산출 주체 AgentInstance |
| execution_request | text | 실행 진행자 → 에이전트로 보낸 의뢰 (📨) |
| completion_response | text | 에이전트의 완료 응답 (✅) |
| tools_used | [string] nullable | 사용한 도구 (드릴인에서만 노출) |
| files_accessed | [SourceRef] nullable | 접근한 파일 (드릴인에서만 노출) |
| created_at | datetime | 생성 시각 |

#### 3.8.2 TaskResult (사용자 확정 대상, S18)

실행 진행자가 참여 에이전트들의 AgentResult를 **조율해 구성**한 Task 실행의 결과. 사용자 확정([03 S18](../03-wireframe-hifi-prd/screens/S18-result-view.md)) 대상.

| Field | Type | Description |
|---|---|---|
| id | string | task result id |
| task_id | string | 소속 Task |
| execution_id | string | 산출한 TaskExecution |
| state | `ResultState` | draft \| confirmed \| failed |
| summary | text | 사람이 읽을 작업 요약 (한 줄 아님) |
| changes | [ResultChange] | 자료 변경 changelog — 아래 |
| new_artifacts | [ArtifactRef] | 신규 산출물 목록 |
| decision | text nullable | (선택) 명시적 결정 텍스트 (예: "주제 = …") |
| memory_candidates | [MemoryCandidate] | Project/User Memory 후보 (Result에서 추출) — §[04](./04-knowledge-memory-approval.md) |
| confirmed_at | datetime nullable | 사용자 확정 시각 |

**ResultChange** (changeset 항목, git commit changeset 유사)

| Field | Type | Description |
|---|---|---|
| target | string | 대상 자료 경로 (예: `knowledge/outline.md`) |
| operation | `ChangeOperation` | create \| update \| append \| delete |
| content_or_diff_ref | string | 변경 내용/diff 참조 (프로토타입 `note`) |

**MemoryCandidate**

| Field | Type | Description |
|---|---|---|
| scope | `MemoryScope` | project \| user |
| text | text | 메모리 후보 내용 |
| needs_approval | boolean | user scope 등 승인 필요 여부 (project 저위험은 false) |

규칙:

- **단일 확정 게이트** — Task 완료는 TaskResult 확정 한 곳에서만 일어난다. AgentResult는 개별 확정하지 않는다.
- **changelog 형태** — `summary`는 한 줄이 아니라 `changes`로 어떤 자료가 어떻게 바뀌었는지 사람이 읽을 수 있게 정리.
- **Memory 추출** — `memory_candidates`는 `summary`·`decision`에서 추출. project 저위험은 자동 저장 후보, user는 승인 필요(§[04](./04-knowledge-memory-approval.md)).
- **실패 상태** — `state=failed`여도 실제 발생한 `changes`는 노출하고 사용자가 확정/거부.

> **프로토타입 매핑** — `data.js`의 `task.result = { state('confirmed'), summary, changelog[{target,op,note}], artifacts[], decision?, memoryCandidates[{scope,text,needsApproval}], execution{} }`가 TaskResult에 대응한다. `op`(create/append/update) → `operation`(+ delete 포함), `note` → `content_or_diff_ref`, `artifacts` → `new_artifacts`. AgentResult는 프로토타입에 별도 저장 없이 S20 콘솔의 의뢰↔응답 이벤트로 표현된다.

---

### 3.9 ExecutionConductor 역할과 ExecutionEvent (S20 콘솔 스트림)

**실행 진행자**(내부: Execution Conductor)는 Execution Loop의 오케스트레이션 **역할**이다 — 각 Agent에 실행을 요청하고 완료 응답(AgentResult)을 조율해 흐름을 이끌며, 이를 합쳐 TaskResult를 구성한다. 제안 단계의 **Project Architect**(Container Loop 페르소나)와 **별도 역할**([01 §7.7](../01-project-overview/07-core-concepts.md#77-task-execution), [02 §8.3](../02-product-definition/08-task-execution-policy.md#83-task-실행-lifecycle-내부-메커니즘-execution-loop)).

진행자 자체는 별도 저장 엔티티가 아니라 Execution Loop의 역할이다. 그 진행은 **ExecutionEvent** 스트림으로 가시화된다(Task 실행 콘솔 S20, 가시성 계층 2 — [02 §8.4](../02-product-definition/08-task-execution-policy.md#84-execution-visibility)).

**ExecutionEvent** (콘솔 이벤트, 큐레이트됨)

| Field | Type | Description |
|---|---|---|
| id | string | event id |
| execution_id | string | 소속 TaskExecution |
| type | `ExecutionEventType` | agent_request \| agent_response \| step_transition \| conductor_message \| user_intervention \| permission_request \| clarification |
| level | string | task \| agent_drilldown — 노출 레벨(도구·파일·추론은 드릴인에서만) |
| actor | string | conductor \| user \| agent(id) \| system |
| attribution | string nullable | 귀속 에이전트 (bubble up 시 표시) |
| payload | json | 이벤트 내용 (의뢰/응답 롤업·단계명·대화·허용 요청 등) |
| ts | datetime | 발생 시각 |

규칙:

- **두 레벨 분리** — Task 레벨(오케스트레이션 스트림: 의뢰↔응답 롤업·단계·대화·허용/질문 bubble up) vs 에이전트 드릴인(도구·파일·추론·전체 응답). 도구·파일·추론은 **드릴인에서만**.
- **능동 조율** — `user_intervention`(재지시·우선순위 변경·단계 건너뛰기·지침 주입·일시정지/재개)은 모두 **실행 진행자를 통해** 반영. 개별 Agent 직접 채팅은 MVP 제외.
- **권한 요청 범위** — `permission_request`의 인라인 허용은 R0에서 2단계: [허용](1회) / [이 Task에서 허용](세션), [거부]. "항상 허용"은 R1.
- **계층 3(raw)** — raw model message·tool call raw·DAG raw 등은 고급 실행 로그(S14, R2)이며 이 콘솔 이벤트와 분리된다.

> **프로토타입 매핑** — `data.js`에 ExecutionEvent 배열은 없고, S20 콘솔(`design/project-view.jsx`의 `ExecutionConsoleView`)이 스크립트 이벤트 스트림으로 시연한다. canonical 모델은 이벤트를 TaskExecution에 귀속해 저장한다.
