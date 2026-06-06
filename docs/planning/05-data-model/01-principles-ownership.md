> 상위 문서: [05. 데이터 모델](../05-data-model.md)

## 1. 모델링 원칙과 논리적 소유 구조

### 1.1 모델링 원칙

데이터 모델은 "채팅 기록 저장"이 아니라 **"개인 프로젝트 실행과 지식 축적"**을 중심으로 설계한다. 단일 대화 턴이 아니라 Project 단위로 맥락·산출물·메모리를 누적한다.

핵심 원칙:

- **Project가 1차 소유·컨텍스트 경계 단위다.** 기본 retrieval은 현재 Project 안의 자료·메모리를 우선한다.
- **사용자 노출 1차 단위는 Phase / Task / Agent 셋이다.** `Container Loop` / `Execution Loop` / `DAG` / `Agent Instance` / `Catalog`는 내부 구현 개념이며 사용자 표면에 노출하지 않는다 — 매핑의 단일 출처는 [01 §7.9](../01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념).
- **논리적 묶음(Phase)과 실행 단위(Task)를 분리한다.** Phase는 Result를 만들지 않고, Result는 Task의 실행에서만 생긴다.
- **Task는 재귀 가능**하다(자식 Task). 깊이는 무제한, UI는 2단계까지.
- **Result는 1급 시민이며 2계층**(에이전트 Result / Task Result)이다. 사용자 확정은 Task Result 한 곳에서만.
- **Agent는 상속 모델**이다 — System Agent Catalog(versioned·불변 원본) → (선택) Project Default → Task Agent Instance(수정 차이만 기록) → Child Task Instance(자동 상속). 인스턴스는 원본 버전을 잠가 과거 실행 재현성을 보장한다.
- **집합(SET)과 순서(ORDER)를 분리한다** — 참여 에이전트 집합은 Agent Assignment(S06), 실행 순서(흐름/DAG)는 Task Detail(S05)이 소유한다. 흐름 ⊆ 집합.
- **모든 자동 제안은 "제안 → 승인" 모델이다.** Container Loop 산출물은 항상 proposal이며 사용자 승인 없이 확정되지 않는다. 자동 확정·자동 연쇄 실행은 MVP 제외.
- **실행은 단일 활성 Loop**(MVP)다. 동시 실행·쓰기 권한 에스컬레이션은 R1+.
- **local-first**를 기본으로 하되, 향후 조직 워크스페이스로 확장 가능하도록 scope·owner를 명확히 둔다.
- **provenance 보존** — Artifact·MemoryEntry는 근거(source_refs) 또는 생성 실행 참조를 가져야 한다. Memory는 Result에서 추출되며, Project 저위험은 자동 저장, User scope는 승인 기반이다.

### 1.2 논리적 소유 구조

```txt
Workspace
  ├─ UserProfile
  ├─ UserMemory                       # 승인 기반
  ├─ SystemAgentCatalog (전역, versioned, 불변)
  │    └─ CatalogAgent (원본 9개 시드)
  ├─ ProjectTypeTemplates
  │    └─ ProjectTypeTemplate
  │         ├─ knowledge schema
  │         ├─ phase structure + phase별 초기 task
  │         ├─ default agent picks (from catalog)
  │         └─ artifact types
  └─ Projects
       └─ Project
            ├─ selected_template + project-local template copy
            ├─ (선택) project default agent layer
            ├─ KnowledgeItem[] (knowledge schema instance)
            ├─ Artifact[]
            ├─ ProjectMemory (MemoryEntry scope=project)
            ├─ ApprovalItem[]
            ├─ DecisionRecord[]
            ├─ FileSyncState
            └─ Phase[]                 # 선형 순서, 실행 X
                 └─ Task[]             # 실제 실행 단위, 재귀 가능
                      ├─ AgentInstance[]        # 집합(SET) — S06
                      ├─ Flow (AgentStep[] + edges)  # 순서(ORDER)=DAG — S05
                      ├─ children: Task[]       # 재귀, 자동 상속
                      ├─ TaskExecution[]        # 0..N
                      │    ├─ AgentResult[]      # 1급 기록
                      │    └─ ExecutionEvent[]   # 콘솔 스트림(S20)
                      └─ TaskResult?            # 사용자 확정 대상(S18)
```

이 구조는 [02 §6 정보 구조](../02-product-definition/06-information-architecture.md#6-정보-구조)의 트리, [01 §7.12 로컬 저장 구조](../01-project-overview/07-core-concepts.md#712-local-storage-and-file-sync)와 정합한다.

> 핵심 체인(Phase → Task → Agent → Execution → Result)의 필드 수준 정의는 [§3](./03-phase-task-agent.md), 주변 엔티티는 [§4](./04-knowledge-memory-approval.md)·[§5](./05-template-workspace.md), 저장·불변조건은 [§6](./06-storage-invariants.md) 참조.
