# Concept Model Revision — Changelog (2026-05-26)

## 0. 목적

design/ 구현 진행과 사용자 인터뷰를 통해 **Project / Phase / Task / Result / Agent / Agentic Loop** 의 개념 정의를 명확히 하고, 실제 사용 흐름과 구현 모델을 정합화했다.

본 문서는 본문(01·02·03)에 변경을 반영하기 전, **변경 사항만 모은 검토용 changelog**다. 본문 반영(2차 검토) 시 이 문서를 기준으로 diff를 적용한다.

기존 문서 정의와의 가장 큰 차이는 두 가지다.

- 기존: `Project → Task → Task Session`. 모든 작업이 Task 한 층에 평평하게 놓임.
- 변경: `Project → Phase → Task(재귀) → Result/Execution`. **논리적 묶음**과 **실행 단위**가 분리되고, Task가 재귀 가능해진다.
- 추가: **Container Loop / Execution Loop** 의 계층적 agentic loop 모델을 명시한다.

---

## 1. 개념 모델 변경

### 1.1 새로 추가되는 개념

#### Phase (단계)

- Project와 Task 사이의 **논리적 묶음**.
- 사용자 관점에서 "작은 목표" 또는 "한 국면" (예: "주제 선정", "글의 흐름 정하기").
- **Result를 직접 생성하지 않는다** ("실행 X"). 하위 Task들의 Result를 종합적으로 가진다.
- 완료 = **사용자가 수동 확정**한다 (하위 Task가 다 끝나도 자동 완료 X).
- Phase 간 순서 = **선형**.

#### Result

- **Task 실행 후 반드시 존재**하는 1급 시민 속성.
- 두 형태 중 하나 또는 모두를 포함한다.
  - **신규 산출물 생성** — 새 파일/문서/자료
  - **기존 자료의 변경(수정/추가)** + **변경을 요약한 "작업 내역"** (changelog 형태)
- 즉 Result = "이번 실행이 프로젝트 자료를 어떻게 바꿨는가" + "사람이 읽을 요약".
- Git commit의 changeset과 유사한 모델.
- **Task 완료 = Result 확정**.

#### Agent Instance

- Task에 배정되는 단위. **System Agent Catalog의 원본을 상속**하여 만들어진다.
- 데이터 구조 (개념):
  ```
  Agent Instance {
    base: System.SearchAgent@v0.2
    add:     [ ... ]     # 추가 지침/도구
    replace: [ ... ]     # 교체 항목 (e.g. tool 교체)
    remove:  [ ... ]     # 제거 항목
  }
  ```
- 원본 ID와 버전을 명시적으로 가리키고, 차이(delta)만 저장한다.
- 변경 의도가 데이터 자체에서 드러난다.

#### Container Loop / Execution Loop (Agentic Loop 계층)

실행되는 agentic loop를 두 종류로 분리한다.

- **Container Loop** (Project / Phase / Task 컨테이너 모드 모두에서 동작)
  - **입력**: 사용자의 의도(목표 텍스트) + 부모 컨텍스트
  - **동작**: 필요한 하위 노드(Phase / Task) 제안, System Agent Catalog 검색, agent 실행 흐름(DAG) 정의
  - **출력**: 하위 구조 **제안(proposal)**. 사용자가 승인/수정해야 확정된다.
- **Execution Loop** (Task 전용)
  - **입력**: 확정된 Task definition + Agent Instance(들) + 입력 자료
  - **동작**: DAG에 따라 agent들을 순차/병렬 실행
  - **출력**: **Result** (Task 완료 시 사용자 확정)

> 즉 "실행 X"의 정확한 의미는 **"Result를 만들지 않는다"** 다. 메타 작업(Container Loop)은 모든 컨테이너 노드에서 돌 수 있다.

### 1.2 정의가 변경되는 개념

#### Task (변경)

- **기존 정의**: "프로젝트 안에서 사용자가 이해하는 작업 단위. 목표/입력/출력/에이전트/상태/세부 단계/세션을 가진다."
- **변경 정의**:
  - **실제 실행 단위**. 에이전트들이 조합되어 동작.
  - **재귀 가능** — Task가 자식 Task를 가질 수 있다.
    - 데이터 모델: 깊이 무제한
    - UI: 기본 표시 최대 2단계, 그 이상은 접기/네비게이션
  - 자식 Task는 **컨텍스트 분리 또는 재사용** 목적으로 생성된다.
  - **반드시 Result를 생성**한다 (Result 확정 = Task 완료).
  - 같은 Phase 안의 Task 간 순서 = **선형 + 단순 의존성**. 의존성이 없으면 병렬 실행 허용.
  - 재귀 자식 Task 간 = 부모 Task가 관리, 기본 선형.

#### Agent Set → Agent Instance + System Agent Catalog (재구성)

- **기존**: "Agent Set은 프로젝트에서 사용할 수 있는 에이전트들의 집합."
- **변경**: 3계층 상속 모델로 재구성.
  - **System Agent Catalog (전역, versioned, 불변)** — 시스템 제공 역할별 원본. 예: `검색 에이전트 v0.2`, `비평 에이전트 v0.1`.
  - **Project Default Layer (선택적, 옵션)** — 프로젝트 전체에 공통 적용할 지침이 반복될 때만 사용. 평소엔 비어 있음.
  - **Task Instance Layer** — 실제 Task에 배정되는 단위. 원본을 상속하고 delta를 기록.
  - **Child Task Instance** — 재귀 자식 Task는 부모 Instance를 **자동 상속**, 자식에서 추가 delta 가능.
- **다른 Task에 가져다 쓰려면 명시적 복제 액션**이 필요하다 (의도하지 않은 전파를 막기 위해).

#### Task Session → Task Execution (용어/의미 정정)

- **기존 정의** (01 § 7.7): "특정 태스크 안에서 에이전트가 실행되는 단위. 단순 채팅 스레드가 아님."
- **변경**: 이 역할을 **Execution Loop의 1회 실행 인스턴스**로 정의한다.
  - 명명: **Task Execution** (또는 단순히 "Run"). 기존 "Task Session"은 채팅 뉘앙스를 남기므로 폐기 권장.
  - 각 Execution은 사용한 Agent Instance, 입력 자료 버전, 실행 로그, 산출 Result를 가진다.
  - 한 Task가 여러 번 실행될 수 있고, 각 Execution은 독립된 Run record를 남긴다.

#### Task의 "세부 단계 (linear step list)" → Execution Loop의 DAG로 통합

- **기존** (01 § 7.5, 02 § 5.6): Task 세부는 linear한 step 목록으로 표현한다고 명시.
- **변경**: 실제로는 **agent 실행 흐름이 DAG**다. 단, 사용자에게 노출되는 1차 형태는 친화적 시각화(주로 선형, 분기가 있을 때만 분기 표시)로 한다.
- 캔버스의 Phase/Task 흐름은 선형 모델 유지. DAG는 **Task 상세 화면에서만** 노출.

### 1.3 영향을 받는 기존 개념

#### Project Type Template

- 기본 구조는 유지. 단, 템플릿이 생성하는 초기 구성에 **Phase**가 명시적으로 들어간다.
  - 예: 도서 출판 템플릿 → 기획 정리 / 전체 구성 설계 / 챕터 초안 작성 / 비평 / 퇴고 / 출판 준비 = **6개의 Phase**.
  - 각 Phase 안의 초기 Task는 비어 있거나 기본 1~2개. 사용자가 Container Loop으로 채워간다.
- 템플릿은 **System Agent Catalog에서 어떤 agent를 default로 가져올지** 도 함께 정의.

#### Project Knowledge Schema

- 변경 없음 (자료 단위 정의는 그대로).
- 다만 Result가 변경 단위가 되므로, 각 자료에 대한 변경 이력은 Task Execution의 Result로 추적된다.

#### Layered Memory

- Project Memory / User Memory 2층 구조 유지.
- 단, **Result로부터 자동 추출되는 Project Memory 업데이트**가 명시된다 (각 Task Execution이 끝날 때 Result의 "작업 요약"을 기반으로 Project Memory 후보가 생성됨).

#### Task Flow Canvas

- **표현 단위가 Phase + Task로 이중화된다.**
- 캔버스의 1차 시각 단위: **Phase** (큰 흐름 마디).
- Phase를 펼치면 그 안의 **Task**들이 표시 (1단계 자식까지 inline, 더 깊으면 접기).
- 각 Task 노드에 참여 Agent Instance를 표시.
- DAG는 캔버스에 노출하지 않음. Task 상세에서만.

### 1.4 폐기/약화되는 항목

- **기존 "Task Session"** 용어 — 폐기 (대체: Task Execution / Run).
- **기존 02 § 5.6의 "Task 세부는 linear step 목록으로 충분"** — 약화. DAG가 본질이며 표시 형태만 친화적으로.
- **기존 "에이전트가 부족하면 별도 에이전트 생성 페이지로 진입"** — MVP 범위 명확화: P2 유지. 단, Agent Instance의 delta 편집(지침 추가, 도구 교체)은 MVP에서 허용. "원본을 새로 만드는 행위"가 P2.

---

## 2. 흐름·순서 모델

| 위계 | 순서 모델 |
| --- | --- |
| **Phase 간** | 선형 (위 → 아래) |
| **같은 Phase 안 Task 간** | 선형 + 단순 의존성. 의존이 없으면 병렬 실행 허용 |
| **재귀 자식 Task 간** | 부모 Task가 관리. 기본 선형 |
| **Task 안 agent 실행** | **DAG**. Task 상세에서만 노출, 캔버스에서는 숨김 |

## 3. Agent 상속 모델 (요약)

```
System Agent Catalog v0.2 (원본, 불변)
  └─ [Project Default] (선택, 평소 비어 있음)
      └─ Task Instance (delta 기록: add/replace/remove)
          └─ Child Task Instance (자동 상속 + 추가 delta)
```

- **원본 버전 정책**: Task Instance는 만든 시점의 원본 버전을 **잠금**. 원본이 갱신되면 **"갱신 알림"만 표시**, 자동 follow 하지 않음. 이유: Task의 과거 실행 결과가 재현 가능해야 한다.
- **다른 Task로 가져다 쓰기**: 자동 X. **명시적 복제 액션** 필요.

## 4. 실행 모델 (Agentic Loop)

### 4.1 두 종류의 Loop

```
Container Loop (Project / Phase / Task 컨테이너 모드)
  - Input:  의도 + 부모 컨텍스트
  - Action: 하위 노드 제안, agent 검색, DAG 정의
  - Output: 하위 구조 제안 → 사용자 승인 → 확정

Execution Loop (Task 전용, Task 컨테이너 모드가 아닐 때)
  - Input:  Task definition + Agent Instances + 입력 자료
  - Action: DAG에 따라 agent 실행
  - Output: Result → 사용자 확정 → Task 완료
```

### 4.2 정책

- 모든 Container Loop의 산출물은 **제안(proposal)**이며, 사용자 승인 없이 확정되지 않는다.
- 자동 확정 / 자동 연쇄 실행 = **MVP 제외**.
- 내부 용어("Container Loop", "Execution Loop", "DAG")는 **사용자 UI에 노출하지 않는다**. 친화적 표현으로 매핑:
  - Container Loop 동작 → "Task 구성 중", "필요한 에이전트 찾는 중"
  - Execution Loop 동작 → "Agent 실행 중", "[Agent명] 작업 중"
  - DAG → Task 상세에서 "Agent 실행 흐름" 정도의 이름으로

### 4.3 Execution Loop 동시성·쓰기·실패 (2026-05-28 결정)

- **자료 접근**: Execution Loop은 입력 자료를 사전 연결하지 않고 Project 자료(소스 트리 + `knowledge/`)에 직접 접근하며, 실제 참조한 파일·버전만 `used_input_versions`에 기록한다. 화면의 "입력 자료"는 실행 후 참조 목록.
- **동시성**: MVP는 **단일 활성 Execution Loop** (자동 연쇄 실행·멀티 세션 제외와 같은 선상). 동시 실행 미지원 → 동시 update 충돌 없음.
- **쓰기 권한 (P1, 동시성 도입 시)**: read 기본 / 쓰기 도구 호출 시 에스컬레이션 / project-level 단일 배타 write. 에스컬레이션은 **suspend-and-enqueue(FIFO)** — hold-and-wait 금지(lock-upgrade 교착 방지). write-grant 시 `used_input_versions` 대조 → 변경 시 Result "재검토 필요" flag, 자동 merge 없음(사용자 판단).
- **실패**: 실패 시 Result 후보 failed 표기 + 변경 changelog 노출 → 사용자가 확정/거부. 자동 rollback·자동 재시도는 P1+.

## 5. 데이터 모델 스케치 (개념 수준, 세부는 후속)

```
Project
  metadata, selected_template
  phases: [ Phase ]

Phase
  name, goal, status (active | done)
  tasks: [ Task ]    # 선형 순서

Task
  name, goal, depends_on: [ Task.id ]
  agents: [ Agent Instance ]
  dag: { nodes: [ Agent Step ], edges: [ ... ] }   # Execution 흐름
  children: [ Task ]?    # 재귀 (옵션)
  state: not_started | ready | running | waiting_user | waiting_approval | completed
  executions: [ Task Execution ]    # 0..N
  result: Result?    # 완료 시 채워짐

Task Execution
  started_at, finished_at
  used_agent_instances: [ ... ]
  used_input_versions: [ ... ]
  log_ref, result_ref

Result
  summary: string                # 사람이 읽을 작업 요약
  changes: [
    { target, operation: create|update|append|delete, content_or_diff_ref }
  ]
  new_artifacts: [ ... ]
  decision: string?              # 명시적 결정 텍스트 (옵션, 예: "주제 = X")

Agent Instance
  base: { catalog_id, version }
  delta: { add: [...], replace: [...], remove: [...] }
```

> 위 스케치는 MVP 구현 시 출발점이며, 본문 반영 단계에서 더 다듬을 수 있다.

## 6. UX 원칙 보강

기존 02 § 13 UX 원칙에 다음을 추가/명시한다.

- **사용자에게 노출되는 단위는 Phase / Task / Agent 세 가지가 1차다.** Container Loop / Execution Loop / DAG / Instance / Catalog 같은 내부 용어는 노출하지 않는다.
- **모든 자동 제안은 "제안 → 승인" UX로 표현**한다. 사용자가 그대로 받기 / 수정 / 거부 중 선택할 수 있어야 한다.
- **Result의 "작업 요약"은 한 줄짜리 정도가 아니라 changelog**다. 어떤 자료가 어떻게 바뀌었는지 사람이 읽을 수 있는 단위로 정리.
- **Agent Instance의 delta는 사용자에게 가시화**한다. "원본: 검색 에이전트 v0.2 + 추가 지침: ... + 도구 교체: ..." 식으로.

## 7. 본문(01·02·03) 반영 계획

본문 반영(2차 검토)에서 수정할 섹션 목록.

### 01-project-overview.md

- § 5.1 Product Goals — "Phase / Task 재귀 / Result" 기반으로 문구 정정
- § 5.2 UX Goals — "Phase 단위 흐름 인식" 문구 추가
- § 6 비목표 — "자동 확정 실행", "사용자 신규 agent 생성 (P2)" 명시
- **§ 7 핵심 개념 전면 개정**
  - § 7.4 Task Flow Canvas — Phase + Task 이중 표현 반영
  - § 7.5 Task — 새 정의 반영, 재귀 명시, Result 1급 명시
  - § 7.6 Agent Set — Agent Instance + System Catalog로 재구성
  - § 7.7 Task Session — **Task Execution**으로 정정
  - § 7.X 신설: **Phase**, **Result**, **Agent Instance**, **Container Loop / Execution Loop**
- § 8.5 Project-local Agent Set — 상속 모델 정정
- § 11 열린 질문 갱신

### 02-mvp-product-definition.md

- § 5.5 Task Flow Canvas — Phase 노출, 캔버스 1차 단위 변경
- § 5.6 Task Detail — DAG 노출 위치, 재귀 자식 Task 노출 방식
- § 5.7 Agent Assignment Panel — Agent Instance delta 편집 UI 방향
- § 5.9 Execution Session — **Task Execution / Execution Loop** 용어 정정
- § 6 정보 구조 — Phase / Task Execution / Agent Instance / System Catalog 반영
- § 7 Template and Customization Policy — Container Loop와의 관계 명시
- § 8 Task Execution Policy — DAG, Execution Loop, Result 모델 반영
- § 11 기능 우선순위 — Container Loop "제안 → 승인" UX 를 P0 또는 P1로 분류
- § 13 UX 원칙 — § 6 UX 원칙 보강 사항 통합
- § 15 열린 질문 갱신

### 03-wireframe-hifi-prd.md

- 캔버스 화면 스펙 — Phase + Task 표현, Phase 펼치기/접기
- Task 상세 화면 — DAG (Agent 실행 흐름) 시각화, 재귀 자식 Task 진입
- Container Loop "제안 → 승인" 화면 신설 (Phase / Task 제안 검토 UI)
- Agent Instance 편집 화면 (원본 + delta 시각화)
- Result 표시 화면 (산출물 + 변경 changelog + 결정)

---

## 8. 남은 열린 질문 (본문 반영 시 함께 정리하거나 다음 라운드)

1. **Task 안 여러 Agent 의 조합/실행 순서 (DAG 구체 형태)** — Container Loop이 어떤 패턴으로 DAG를 생성하는지 (예: 사전 정의된 패턴 카탈로그? 자유 생성?).
2. **Agent 자동 선택 (Catalog 검색) 의 구체 모델** — 키워드/임베딩/태그? Container Loop이 어떤 단서로 검색하는지.
3. **System Catalog 초기 sourcing** — MVP에 몇 개 에이전트부터 시작할지, 어떤 역할을 우선시할지.
4. **Result changeset의 데이터 모델 세부** — operation 종류, diff 표현 방식, 사용자 가시화 형태.
5. **Container Loop "제안 → 승인" UX의 구체 형태** — 03 hifi prd 단계에서 결정.
6. **Phase의 완료 정의 세부** — 사용자가 "Phase 마무리"를 어떻게 표시할지 (단순 버튼? 결과 요약 작성?). → 부분 결정(§ 4.3·02 § 8.5): MVP는 단순 확정 버튼 + 자동 Phase 전환 없음(다음 Phase는 Project Home 추천 + 수동 이동). 결과 요약 작성은 P1.
7. ~~**Task Execution 실패/재시도 정책** — Execution Loop 안 재시도 vs Container Loop 재호출.~~ → **결정**(§ 4.3·02 § 8.7): 실패 시 Result failed 표기 → 사용자 확정/거부. 자동 rollback·자동 재시도는 P1+.
8. **Project-level Container Loop** — 자유 프로젝트(템플릿 없이 시작) 지원을 MVP에 포함할지, 템플릿 기반만 우선할지.

---

## 9. 다음 단계

- 사용자가 본 changelog를 검토 (1차).
- 검토 결과를 반영한 뒤, § 7 본문 반영 계획에 따라 **01 → 02 → 03 순서로 직접 수정** (2차 검토).
- 본문 반영이 끝나면 design/ 코드 수정 단계로 진입.
