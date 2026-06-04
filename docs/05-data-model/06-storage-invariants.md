> 상위 문서: [05. 데이터 모델](../05-data-model.md)

## 6. 저장 레이아웃·불변조건·확장·legacy 매핑

### 6.1 로컬 저장 레이아웃 (local-first)

프로젝트 자료는 local-first로 저장한다. [01 §7.12](../01-project-overview/07-core-concepts.md#712-local-storage-and-file-sync)의 권장 구조를 따른다.

```txt
my-project/
  project.json            # Project 메타 + 템플릿 사본 + project default agent layer
  phases.json             # Phase[] (선형 순서)
  tasks.json              # Task[] (재귀 구조, agent_instances 집합, flow 순서, depends_on)
  agent-instances.json    # AgentInstance (base ref + edits), 필요 시 tasks.json에 임베드

  knowledge/              # 사용자가 읽는 프로젝트 지식·산출물 (Markdown)
    overview.md
    tasks/
    artifacts/
    notes/

  executions/
    <execution-id>.json   # TaskExecution: used_agent_instances, used_input_versions,
                          #   agent_results[], events[], log

  index/                  # 검색 인덱스·참조 관계·임베딩·상태 캐시 (SQLite 등)
```

역할 분리:

- **Markdown** — 사용자가 읽을 수 있는 프로젝트 지식(KnowledgeItem)과 산출물(Artifact).
- **JSON** — 프로젝트 설정, Phase·Task 구성, AgentInstance(원본 ref + 수정 차이), schema version.
- **SQLite / index store** — 검색 인덱스, 실행 이력, 참조 관계, 임베딩, 상태 조회 캐시, 고급 로그(ToolCallLog).

저장 정책:

- MVP는 앱 내부 편집이 기본. 로컬 파일 직접 수정은 공식 주요 UX가 아니지만 가능하므로 변경 감지·충돌 표면화를 둔다(FileSyncState, §[4.6](./04-knowledge-memory-approval.md#46-filesyncstate-local-first-동기화)).
- Agent 실행 중 참조한 자료의 버전/수정 시각은 TaskExecution `used_input_versions`에 기록(재현성·R1 쓰기 충돌 대조).

### 6.2 주요 불변조건

- 모든 **Task**는 반드시 **Phase**(및 Project)에 속한다.
- 모든 **Phase**는 반드시 **Project**에 속한다.
- 모든 **TaskExecution**은 반드시 **Task**에 속하고, 모든 **AgentResult**·**ExecutionEvent**는 반드시 **TaskExecution**에 속한다.
- **Task.state = `completed` ⇔ TaskResult가 `confirmed`.** 완료는 Task Result 확정 한 곳에서만 일어난다(단일 확정 게이트).
- **`Task.flow`에 등장하는 에이전트는 `Task.agent_instances`(집합)의 부분집합이어야 한다** (흐름 ⊆ 집합, S05 순서 / S06 집합 분리).
- **AgentInstance.base.version은 생성 시점 버전으로 잠긴다.** 원본 갱신은 `update_available` 알림만, 자동 follow 금지(과거 실행 재현성).
- **자식 Task의 AgentInstance**는 부모에서 자동 상속(`inherited=true`)된다. 다른 Task로의 전파는 명시적 복제만.
- **Phase는 Result를 직접 만들지 않는다.** Result는 Task의 Execution Loop에서만 생긴다.
- **Phase 완료(`done`)는 수동 확정**이다. 하위 Task가 모두 완료되면 `in_review`(확정 대기)로 자동 전환되지만 `done`으로 자동 닫히지 않으며, `in_review`에서 Task 재실행/추가 시 `active`로 복귀한다.
- **MVP는 단일 활성 Execution Loop.** 동시 실행·쓰기 권한 에스컬레이션(Reader-Writer Lock, suspend-and-enqueue)은 R1+.
- **Artifact·MemoryEntry는 근거를 가져야 한다** — source_refs 또는 생성 실행(execution) 참조. 근거 없는 메모리는 저장하지 않는다.
- **Memory scope 규칙** — project 저위험은 `auto_saved` 가능, user scope는 `approved` 전 retrieval 금지.
- **Container Loop 산출물(proposal)은 사용자 승인 없이 확정되지 않는다.** 자동 확정·자동 연쇄 실행 금지(MVP).
- **내부 용어 비노출** — Container/Execution Loop·DAG·Conductor·Agent Instance·Catalog는 사용자 표면 카피에 쓰지 않는다(매핑 단일 출처 [01 §7.9](../01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념)).

### 6.3 추후 확장 포인트

- OrganizationWorkspace / ProjectMember / RBAC (조직 워크스페이스)
- SharedKnowledgeStore / Organization Memory(scope)
- 동시 실행 + 쓰기 권한 모델 (R1)
- 자동 rollback·재시도 (R1+)
- 자유 토폴로지 Flow builder (분기/병렬, R1+)
- 사용자 카탈로그 원본 추가 (R2)
- 고급 실행 로그 raw 표면 (S14, R2)
- 입력/출력 자료 명시적 wiring (R1)
- storage/repository interface 분리 (조직 확장 대비)

### 6.4 legacy v0.1 → 현행 매핑

상세 필드 모델의 이전 판인 [`docs-legacy/workspace/03-data-model.md`](../../docs-legacy/workspace/03-data-model.md)(v0.1)는 **2026-05-26 개념 개편 이전** 구조다. 폐기된 엔티티와 현행 대응:

| legacy v0.1 | 현행 (05) | 비고 |
|---|---|---|
| TaskSession | Task + TaskExecution | 채팅 뉘앙스 용어 폐기. 실행 단위는 Task, 1회 실행은 TaskExecution |
| WorkflowRun | TaskExecution | run record |
| WorkflowStepTemplate / AgentStepRun | AgentStep(flow) + AgentResult | 단계 정의는 Flow node, 단계 산출은 AgentResult |
| WorkflowTemplate | ProjectTypeTemplate | 템플릿이 Phase 구조·default agent picks 포함으로 재정의 |
| AgentRole | CatalogAgent | System Agent Catalog의 versioned·불변 원본 |
| SkillDefinition | (흡수 / R2) | MVP는 AgentInstance 수정으로 흡수, 별도 skill 편집은 후순위 |
| (없음) | Phase | 2026-05-26 신설 — 논리적 묶음 |
| (없음) | AgentInstance | 2026-05-26 신설 — 원본 상속 + 수정 차이 |
| (단일) Result/Artifact | Result 2계층(AgentResult / TaskResult) | 2026-05-31 — 1급 시민 일반화 |
| Source / SourceChunk | KnowledgeItem (+ index) | 자료를 프로젝트 지식 트리로 통합 |
| Artifact / MemoryEntry / ApprovalItem / DecisionRecord / ToolCallLog | 동명/유사 유지 (§[4](./04-knowledge-memory-approval.md)) | 현행 개념에 맞춰 필드 정정 |
| Workspace / UserProfile | 유지 (§[5](./05-template-workspace.md)) | local-first 전제 동일 |

> legacy 문서는 역사적 참조로 `docs-legacy/`에 그대로 보존한다. 현행 단일 출처는 본 `05-data-model`이다.
