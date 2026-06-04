# Concept Model Revision — Changelog

> 개념 모델 개정 이력을 날짜별 엔트리로 누적한다. 아래 §0–§9는 **2026-05-26 개편**(Phase 신설·Task 재귀·Result 1급·Agent Instance 상속·Container/Execution Loop)이고, 문서 끝에 **2026-05-31 개정**(실행 진행자 + Task 실행 콘솔)이 이어진다.

## 0. 목적 (2026-05-26)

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
- 원본 ID와 버전을 명시적으로 가리키고, 차이(수정 사항)만 저장한다.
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
  - **Task Instance Layer** — 실제 Task에 배정되는 단위. 원본을 상속하고 수정 사항을 기록.
  - **Child Task Instance** — 재귀 자식 Task는 부모 Instance를 **자동 상속**, 자식에서 추가 수정 사항 가능.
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
- **기존 "에이전트가 부족하면 별도 에이전트 생성 페이지로 진입"** — MVP 범위 명확화: P2 유지. 단, Agent Instance의 수정(지침 추가, 도구 교체)은 MVP에서 허용. "원본을 새로 만드는 행위"가 P2.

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
      └─ Task Instance (수정 사항 기록: add/replace/remove)
          └─ Child Task Instance (자동 상속 + 추가 수정 사항)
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
- 내부 용어("Container Loop", "Execution Loop", "DAG")는 **사용자 UI에 노출하지 않는다**. 사용자 노출 어휘 매핑의 **단일 출처는 01 §7.9 표**다 (예: Container Loop → "Task 제안", Execution Loop → "(Task) 실행", DAG → "에이전트 실행 흐름").

### 4.3 Execution Loop 동시성·쓰기·실패 (2026-05-28 결정)

- **자료 접근**: Execution Loop은 입력 자료를 사전 연결하지 않고 Project 자료(소스 트리 + `knowledge/`)에 직접 접근하며, 실제 참조한 파일·버전만 `used_input_versions`에 기록한다. 화면의 "입력 자료"는 실행 후 참조 목록.
- **동시성**: MVP는 **단일 활성 Execution Loop** (자동 연쇄 실행·멀티 세션 제외와 같은 선상). 동시 실행 미지원 → 동시 update 충돌 없음.
- **쓰기 권한 (P1, 동시성 도입 시)**: read 기본 / 쓰기 도구 호출 시 에스컬레이션 / project-level 단일 배타 write. 에스컬레이션은 **suspend-and-enqueue(FIFO)** — hold-and-wait 금지(lock-upgrade 교착 방지). write-grant 시 `used_input_versions` 대조 → 변경 시 Result "재검토 필요" flag, 자동 merge 없음(사용자 판단).
- **실패**: 실패 시 Result 후보 failed 표기 + 변경 changelog 노출 → 사용자가 확정/거부. 자동 rollback·자동 재시도는 P1+.

## 5. 데이터 모델 스케치 (개념 수준, 세부는 후속)

> **상세·최신은 [`05-data-model`](./05-data-model.md)** — 이 스케치(2026-05-26)는 그 시점의 개념 출발점이고, 이후 개정분(Result 2계층·실행 진행자·DAG 3상태·Agent 버전 잠금 등)을 반영한 **필드 수준 단일 출처**는 05 문서다. 아래 스케치는 이력으로 남긴다.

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
  edits: { add: [...], replace: [...], remove: [...] }
```

> 위 스케치는 MVP 구현 시 출발점이며, 본문 반영 단계에서 더 다듬을 수 있다.

## 6. UX 원칙 보강

기존 02 § 13 UX 원칙에 다음을 추가/명시한다.

- **사용자에게 노출되는 단위는 Phase / Task / Agent 세 가지가 1차다.** Container Loop / Execution Loop / DAG / Instance / Catalog 같은 내부 용어는 노출하지 않는다 (사용자 노출 어휘 매핑의 단일 출처: 01 §7.9 표).
- **모든 자동 제안은 "제안 → 승인" UX로 표현**한다. 사용자가 그대로 받기 / 수정 / 거부 중 선택할 수 있어야 한다.
- **Result의 "작업 요약"은 한 줄짜리 정도가 아니라 changelog**다. 어떤 자료가 어떻게 바뀌었는지 사람이 읽을 수 있는 단위로 정리.
- **Agent Instance의 수정 사항은 사용자에게 가시화**한다. "원본: 검색 에이전트 v0.2 + 추가 지침: ... + 도구 교체: ..." 식으로.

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
- § 5.7 Agent Assignment Panel — Agent Instance 수정 UI 방향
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
- Agent Instance 편집 화면 (원본 + 수정 사항 시각화)
- Result 표시 화면 (산출물 + 변경 changelog + 결정)

---

## 8. 남은 열린 질문 (본문 반영 시 함께 정리하거나 다음 라운드)

1. **Task 안 여러 Agent 의 조합/실행 순서 (DAG 구체 형태)** — Container Loop이 어떤 패턴으로 DAG를 생성하는지 (예: 사전 정의된 패턴 카탈로그? 자유 생성?).
2. **Agent 자동 선택 (Catalog 검색) 의 구체 모델** — 키워드/임베딩/태그? Container Loop이 어떤 단서로 검색하는지.
3. ~~**System Catalog 초기 sourcing** — MVP에 몇 개 에이전트부터 시작할지, 어떤 역할을 우선시할지.~~ → **결정**: 능력/도구 기준 하이브리드 입자도로 **원본 9개**(작성·퇴고·설계·비평·리뷰·검색·인터뷰·검증·코딩·디버깅, 전부 v0.1) 시드. 세 템플릿 default 매핑·근거는 [System Catalog 시드 설계](./superpowers/specs/2026-06-03-system-catalog-seed-design.md).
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

---

# 2026-05-31 개정 — Task 실행 노출 (실행 진행자 + Task 실행 콘솔)

## A. 배경

R0의 **Hidden Flow** 모델은 Agent 내부 동작(도구 사용·파일 접근·권한·추론·실행 중 대화)을 의도적으로 감췄다. 실행은 우측 패널의 요약(S07)으로만 보였고, "대화보다 Task 실행 준비/상태가 주인공"이었다. 그 결과 **고급 사용자는 내부가 보이지 않아 답답함**을 느꼈고, 실행 중 개입할 통로가 없었다.

이번 개정은 그 공백을 메운다 — 이전 정의를 **폐기가 아니라 계층화(layered)** 로 확장한다.

## B. 개념 변경 요약

### B.1 새로 추가되는 개념

#### 실행 진행자 (Execution Conductor)

- Execution Loop의 **오케스트레이션 역할**. 각 Agent의 입력과 응답(Result)을 조율해 전체 실행 흐름을 이끈다.
- 제안 단계의 **Project Architect**(Container Loop 페르소나, S19)와 **별도 역할**이다.
- 내부 용어는 "Execution Conductor"이며, 사용자 노출 어휘는 **실행 진행자**(01 §7.9 매핑 단일 출처).

#### Task 실행 콘솔 (S20, 사용자 노출명)

- Task 실행의 내부 동작을 **대화형 이벤트 스트림**으로 노출하는 중앙 포커스 모드 화면.
- 두 상태(**내용이 겹치지 않게 레벨 분리**): **Task 레벨(기본)** = 오케스트레이션 스트림(에이전트 의뢰↔완료 응답(롤업)·단계·진행자↔사용자 대화·사용자 개입 필요한 허용/질문은 귀속 표시로 bubble up) / **에이전트 드릴인** = 그 Agent의 내부 스트림(원본+수정·도구·파일·추론·진행 중 입출력·완료 응답 전체). **도구·파일·추론은 드릴인에서만** 노출.
- 상세 검토 공간: **에이전트 Result 전체**(드릴인 하단)와 **Task Result(구성 중)**(우측 레일 진입 — 기여 에이전트 Result + 누적 변경)도 콘솔 안에서 읽기·검토. 확정은 S18 한 곳.
- 진입은 **opt-in**. 진입하지 않은 사용자의 기본 경로는 변화 없음.

### B.2 정의가 보강되는 개념

#### Hidden Flow → Layered Disclosure (점진적 노출)

- 기존: "에이전트 실행 흐름은 Task 상세에서만", "대화보다 실행 상태가 주인공" — 내부를 **감춤**.
- 변경: 내부를 감추는 게 아니라 **계층적으로 연다**. 가시성 3계층:
  - **계층 1 — 요약 글랜스** (S07, 모든 사용자, 기본 경로)
  - **계층 2 — Task 실행 콘솔** (S20, curated 이벤트 + 능동 조율, 고급 사용자 opt-in) — **R0 신설**
  - **계층 3 — 고급 실행 로그** (S14, raw model message·embedding debug·DAG raw, R2)

#### Execution Visibility (02 §8.4) 재구성

- 기존의 "일반 사용자에게 보여줄 정보 / 고급 로그로 분리할 정보" 2분할을, 위 **3계층**으로 재구성.
- "tool call detail"은 **curated 형태(콘솔, R0)** 와 **raw 형태(고급 로그, R2)** 로 분리.

#### Result 계층화 (에이전트 Result + Task Result)

- 기존: Result는 **Task 실행 후** 존재하는 1급 시민(§7.6, 확정 대상 = Task 완료).
- 변경: Result를 **실행 단위가 남기는 1급 시민**으로 일반화. 두 계층:
  - **에이전트 Result** — 한 에이전트의 1회 실행이 남기는 산출/응답. 실행 진행자가 보낸 **실행 요청(받은 의뢰)** 에 대한 **완료 응답**. **1급 기록**.
  - **Task Result** — 실행 진행자가 에이전트 Result들을 **조율해 구성**. 사용자 확정(S18) 대상.
- **사용자 확정·Phase 진척·Memory 추출은 Task Result 기준**. 에이전트 Result의 개별 확정 게이트는 **MVP 제외**(단일 확정 원칙).
- 실행 콘솔(S20)은 각 에이전트의 **실행 요청 📨 → 완료 응답 ✅(에이전트 Result)** 한 쌍을 이벤트로 노출하고, 에이전트 드릴인에서 그 요청/Result를 검토한다.

### B.3 상호작용 모델

- **능동 조율형** — 관전+응답(권한 허용/거부, 명확화 답변, Result 확정)에 더해, 사용자가 실행 진행자에게 자연어로 **재지시·우선순위 변경·단계 건너뛰기·특정 Agent 지침 주입·일시정지/재개**를 지시.
- 모든 지시는 **실행 진행자를 통해** 반영. **개별 Agent와의 직접 turn-by-turn 채팅은 MVP 제외**.

## C. 본문 반영 위치 (이번 개정에서 직접 수정함)

- **01-project-overview/07-core-concepts.md** — §7.6 Result를 **에이전트/Task 2계층**으로 일반화, §7.9 매핑 표에 "실행 진행자 / Task 실행 콘솔 / 실행 요청 / 완료 응답(에이전트 Result)" 행 추가, §7.7에 오케스트레이션·콘솔·요청→Result 노트 추가.
- **03-wireframe-hifi-prd.md** — 화면 목록 S20 추가, "Hidden Flow → Layered Disclosure" 재서술, 핵심 컴포넌트·prototype interaction 보강.
- **03-wireframe-hifi-prd/screens/S20-task-execution-console.md** — 신규 화면 스펙. 에이전트 **실행 요청(📨)·완료 응답(✅ 에이전트 Result)** 이벤트와 드릴인 검토 포함.
- **03 .../screens/S05·S07** — "실행 콘솔 열기" 진입점 + 역할 분담(글랜스 vs 콘솔) 보정.
- **02-product-definition/05-screens.md** — §5.15 Task 실행 콘솔 신설(에이전트 실행 요청/완료 응답 포함), §5.10 역할 분담 보정.
- **02-product-definition/08-task-execution-policy.md** — §8.3 오케스트레이션·능동 조율·에이전트 Result 1급/조율→Task Result, §8.4 가시성 3계층.
- **02-product-definition/11-feature-priority.md** — R0에 실행 콘솔·드릴인·능동 조율 추가, R1 고급 로그 라인 보정.
- **02-product-definition.md** — §13 UX 원칙에 layered disclosure·실행 진행자 추가.

## D. 정합 체크리스트 (본문 검토용)

> **2026-06-02 검토 완료** — 7항목 모두 본문 대조 후 충족 확인. 항목 4(layered 노출 문구)만 보정이 필요해 `01 §8.3 차별화`에 단계적 노출 단서를 추가했고, 나머지는 이미 정합 상태였다.

- [x] §7.9 매핑 표에 "실행 진행자" 행이 있고, 어떤 문서도 내부 용어(Execution Loop / Conductor / DAG)를 사용자 표면 카피로 쓰지 않는다. → §7.9 line "Execution Conductor → 실행 진행자" 행 존재, S20·02 §5.10에 내부 용어 비노출 명시.
- [x] 화면 인벤토리(03 anchor·CLAUDE.md·02 §5)가 모두 S20을 포함하고 번호·제목이 일치한다.
- [x] 제안 Architect(S19)와 실행 진행자(S20)가 모든 문서에서 **별도 역할**로 일관 서술된다. → §7.9에 "제안 단계 Project Architect와 별도 역할" 명시.
- [x] "Task 상세에서만 / 대화보다 상태가 주인공" 문구가 layered 노출과 모순되지 않게 보정됐다. → `01-project-overview/08-differentiation.md §8.3`에 "숨김 = 단계적 노출(글랜스→콘솔 opt-in)" 단서 추가.
- [x] 가시성 3계층(글랜스 → 콘솔 → raw)이 02 §8.4와 S07·S20·S14에서 일관된다.
- [x] Result 2계층(에이전트 Result / Task Result)이 §7.6·S20·02 §5.15·§8.3에서 일관되고, 사용자 확정 게이트가 Task Result 한 곳으로 서술된다.
- [x] 로드맵에서 실행 콘솔이 R0, raw 고급 로그가 R2로 표기된다.

## E. 열린 항목 (2026-06-02 종결)

- ~~"실행 진행자"의 최종 사용자 노출 라벨(대안: 실행 조율자/지휘자)~~ → **확정: "실행 진행자" 유지**(라벨 치환 없음).
- ~~권한 요청의 "항상 허용 / 세션 허용" 범위 정책~~ → **확정: R0는 2단계 — [허용](1회) / [이 Task에서 허용](세션), [거부]. "항상 허용"은 R1로 이월.** 반영: `S20-task-execution-console.md`, `03-wireframe-hifi-prd.md`(prototype interaction), `02 §8.4` 계층 2.
- ~~design/ 프로토타입 구현(포커스 모드·이벤트 스트림·드릴인)~~ → **완료**: `design/project-view.jsx`의 `ExecutionConsoleView`(S20)·`apex-screens.html` 스크린 카탈로그로 구현됨(이 changelog 작성 이후 커밋).

---

# 2026-06-02 개정 — 프로젝트 내부 내비게이션(드릴다운 모델)

## 배경 / 문제

프로젝트 내부 "Canvas" 탭 하나가 서로 다른 **세 고도(altitude)** 를 한 화면에 담고 있었다 — ① Phase 지도(`PhaseFlowCanvas`), ② Task 상세(우측 `RightPanel` 6탭), ③ 실행 콘솔·제안 검토(전체 화면을 갈아끼우는 전역 모드). 그 결과 "지금 프로젝트 지도를 보는 중인지, 특정 Task 안에 들어와 있는지"가 화면에 드러나지 않아 **사용자가 위치를 잃기 쉬웠다**.

## 변경 — 고도 분리 + 드릴다운(zoom) + 빵부스러기

- **Canvas → Flow 개명.** Flow는 **Phase+Task 지도 전용**이다(우측 Task 패널 제거).
- **Task 선택 = 드릴인.** Task 카드를 클릭하면 그 Task **안으로 진입**해 전체폭 **Task 작업공간(S05)** 으로 전환된다(구 `RightPanel`을 승격, 하위 탭 Detail/Agents/Knowledge/실행/Result/History 유지).
- **빵부스러기.** 상단에 `프로젝트 ▸ Phase N · 이름 ▸ Task ▸ (자식 Task…)` 를 표시하고, 세그먼트 클릭으로 상위로 복귀한다. 자식 Task 드릴인 시 빵부스러기가 연장된다(재귀).
- **실행 콘솔(S20)·제안 검토(S16+S19) = 종속 하위 모드.** 전역 takeover가 아니라 **현재 들어와 있는 Task/컨테이너에 종속**된다. 콘솔은 작업공간 안에서 열리고(빵부스러기에 `… ▸ 실행 콘솔`), 제안은 요청한 컨테이너(Flow의 Phase 또는 작업공간의 부모 Task)에 종속된다(`… ▸ 제안 검토`). 빠져나오면 요청한 자리로 복귀한다.
- 멘탈 모델이 **"지도를 본다 / 한 Task 안에 들어가 있다"** 두 상태로 단순화된다.

## 본문/구현 반영 위치

- **design/app.jsx** — 내비게이션 상태를 `nav = { tab, taskPath, mode }`로 통합(구 `projectTab`/`consoleTaskId` 대체). `drillTask`/`drillChild`/`navigateTo`(빵부스러기) 핸들러 신설, 콘솔·제안 진입을 `mode` 기반으로 전환, 딥링크(`apex-screens.html`) 매핑(`canvas→flow`, `rightTab→작업공간`, `consoleTaskId→mode:'console'`, `proposal→mode:'proposal'`). `project.selectedTaskId`는 `taskPath` 끝과 **미러링**해 기존 reader·하이라이트 호환 유지.
- **design/project-view.jsx** — `Breadcrumb` 신설, `ProjectView` 라우터 재작성(지도/작업공간/콘솔/제안 분기), `PhaseFlowCanvas` 우측 패널 제거 + `onDrillTask`, `RightPanel → TaskWorkspace` 승격, `ProjectHome`·`TabDetail`(자식/상위 Task) 드릴/위로-이동 배선.
- **design/styles.css** — `.task-workspace`(전체폭 중앙 정렬 컬럼), `.breadcrumb` 규칙 신설. 2열 그리드는 `mode==='console'|'proposal'`일 때만.
- **03 .../screens/S04** — "Flow — Phase+Task 지도"로 재서술(우측 패널 제거·드릴인·제안 종속 모드).
- **03 .../screens/S05** — "전체폭 Task 작업공간 + 빵부스러기"로 재서술(자식 재귀 드릴, 콘솔/제안 종속).
- **CLAUDE.md / 02 §5·§6** — 화면 안내·정보 구조에 드릴다운 내비게이션 반영.

## 정합 노트

- §7.9 사용자 노출 용어 매핑은 **변경 없음**(Container/Execution Loop, 실행 진행자, 에이전트 실행 흐름 등 그대로). "Flow"는 구 "Canvas" 탭의 사용자 라벨 교체일 뿐 개념 신설이 아니다.
- 단일 확정 게이트(Task Result, S18)·Result 2계층·Layered Disclosure(글랜스→콘솔→raw) 원칙은 유지된다. 콘솔이 작업공간에 종속될 뿐 노출 계층은 동일하다.

---

# 2026-06-02 개정 — 제안 콘솔(S16/S19) 통합

## 배경 / 문제

Task 제안은 **S16 제안 카드(왼쪽) + S19 Architect Assistant(오른쪽)**로 **좌우 분리**돼 있었다. 같은 "의도를 말하면 제안을 받는" 동작인데, 실행 단계의 **S20 실행 콘솔**(가운데 이벤트 스트림 + 우측 레일, 포커스 모드)과 레이아웃이 달라 제품 안에 두 가지 제안 검토 패턴이 공존했다.

> (참고) 같은 패턴을 Phase 추가에도 적용하는 **Phase 제안** 화면을 시제품으로 만들었으나, **S20 실행 콘솔과 사실상 동일한 화면**이 되고 기존 Task 제안만으로 충분하다는 판단에 따라 **철회**했다. 이 개정에는 포함하지 않는다.

## 변경 — 제안 콘솔(Proposal Console)로 통합

- 구 **S16(제안 카드) + S19(Architect Assistant)** 좌우 분리를 **S20형 포커스 모드 단일 패턴**으로 합친다 — **가운데 대화 스트림(Project Architect) + 우측 컨펌 컬럼**(카드 left→right, 대화 right→center).
  - **S16 재정의** = "제안 콘솔(Proposal Console)". **S19** = S16 가운데 스트림으로 통합(페르소나 정의만 유지).
  - 제안 단계 대화 상대는 **Project Architect**(실행 단계 "실행 진행자"와 별도 역할) — 변경 없음.
- 앵커 pulse 방향이 (좌측 카드 → **우측 컨펌 카드**)로 바뀐다. 카드 inline 편집·S17 drawer·자연어 수정(스크립트 데모)·확정 액션은 유지.

## 본문/구현 반영 위치

- **02-product-definition/05-screens.md** — §5.8을 "제안 콘솔(Proposal Console)"로 재작성, §5.13을 Project Architect 페르소나 정의 + S16 통합 포인터로 축소.
- **02-product-definition/12-user-flows.md** — §12.2/§12.9 레이아웃을 제안 콘솔(가운데 대화/우측 컨펌)로 갱신.
- **03-wireframe-hifi-prd.md** — §6 화면 목록(S16="제안 콘솔"·S19="통합됨")·§8 링크·§13 prototype interaction 갱신.
- **03 .../screens/** — S16 재작성(제안 콘솔 스펙), S19 통합 포인터.
- **AGENTS.md** — 문서 안내(03 행·design 행)에 제안 콘솔 통합·`ProposalConsole` 반영.
- **design/** — `proposal.jsx` `ProposalConsole`(구 `ProposalReview`+`ArchitectAssistant` 통합), `project-view.jsx` `renderBody` 제안 분기 교체, `styles.css` `.proposal-foot`/`.proposal-rail__foot`, `screen-catalog.js` 제안 아트보드 갱신. (`app.jsx`·`data.js`는 변경 없음 — 콘솔은 기존 proposal state/props로 동작.)

## 정합 노트

- §7.9 사용자 노출 용어 매핑은 **변경 없음**. "제안 콘솔"은 구 S16+S19를 한 화면으로 부르는 라벨일 뿐 새 개념이 아니다.
- 단일 확정 게이트(Task Result, S18)·드릴다운 내비게이션 원칙 유지. 제안 콘솔은 요청한 컨테이너(Phase/Task)에 종속된 하위 모드(`mode:'proposal'`, 빵부스러기 `… ▸ 제안 검토`).

---

# 2026-06-02 개정 — 실행 순서 개념 정리 (S05 소유 / S06 집합)

## 배경 / 문제

제안 콘솔(S16)에서 제안 Task를 [수정]하면 **"Agents (실행 순서)"** 목록으로 *집합 + 순서 + 수정*을 한 화면에서 저작한다. 그런데 확정된 Task 화면에서는 이 "실행 순서" 개념이 **S05(Task Detail 에이전트 실행 흐름)와 S06(Agent Assignment) 양쪽에 중복**돼 있었다 — S06 스펙이 "Execution order (에이전트 실행 흐름 기반)"·"실행 순서가 중요한 경우 numbered list/drag handle"을 짊어지고, 구현 `TabAgents`도 "배정됨 · 실행 순서대로" 라벨과 번호 아바타(①②③)로 순서를 *주장*했다. "어떤 에이전트를 쓰나(집합)"와 "어떤 순서로 실행되나(순서)"의 경계가 흐렸다.

## 변경 — 집합(S06) / 순서(S05) 분리

- **S06 (Agent Assignment / 참여 에이전트) = 집합(SET).** 이 Task에서 쓸 수 있고 배정된 에이전트, 각자의 원본+수정, 추가/해제/편집, 자식 상속. **순서와 무관** — row에 순서 번호를 붙이지 않는다.
- **S05 (Task Detail → 에이전트 실행 흐름) = 실행 순서(ORDER).** 실제로 수행될 예정/완료된 에이전트의 실행 시퀀스(+상태). **실행 순서의 단일 출처(SoT).**
- **정합 규칙.** S06 집합이 멤버십의 출처, S05 흐름은 그 멤버들의 실행 시퀀스(같은 에이전트 반복 가능). **흐름에 등장하는 에이전트는 반드시 집합의 부분집합.**
- **제안 콘솔(S16)은 현행 유지** — 확정 전 단계라 집합+순서 동거가 맞다. 확정되면 집합→S06, 순서→S05 흐름으로 갈라진다.

## 본문/구현 반영 위치

- **03 .../screens/S06-agent-assignment.md** — Purpose에 "S06=집합, 순서는 S05" 한 줄, Primary Content의 "Execution order …" 삭제, High-Fi의 numbered list/drag handle 문구를 "순서 번호 붙이지 않음"으로 교체.
- **03 .../screens/S05-task-detail.md** — "실행 흐름이 순서의 단일 출처, 배정 에이전트 요약은 S06 집합의 읽기 전용 반영" 명시.
- **03 .../09-components.md** — 9.5 에이전트 Chip의 `Execution order` 제거(순서는 9.6 Agent Flow Step).
- **02-product-definition/05-screens.md** — §5.7에 "집합/순서 미소유" 노트, §5.6에 단일 출처 + 읽기 전용 반영 명시.
- **design/project-view.jsx** — `TabAgents` 라벨 "배정됨 · 실행 순서대로" → "배정된 에이전트 — N명", 번호 아바타(`i+1`) → 이니셜(집합 표현).
- **design/screen-catalog.js** — S06 인터랙션 라벨 "참여 에이전트 체크 토글(실행 순서 배지)" → 집합 표현.
- **design/modals.jsx** — 에이전트 배정 모달의 "실행 순서대로 작업/참여합니다" 어휘를 멤버십 표현으로 완화.

## 정합 노트

- §7.9 사용자 노출 용어 매핑은 **변경 없음** — "에이전트 실행 흐름"은 그대로 S05(Task 상세)에 귀속된다. 이번 개정은 그 어휘가 S06으로 새어 나간 것을 거둬들이는 정리일 뿐 새 개념이 아니다.
- 데이터 모델 무변경 — 집합은 `task.agents`, 순서는 `task.steps`로 이미 분리돼 있어 라벨·표현만 손봤다.

---

# 2026-06-03 개정 — 에이전트 실행 흐름 개념 명확화 (DAG형 순서 정의·3 상태·상태별 편집)

## 배경 / 문제

직전 개정(S05=순서 / S06=집합)으로 경계는 섰지만, **"에이전트 실행 흐름"이 정확히 무엇이고 누가·언제 편집할 수 있는지**는 흐릿했다. 또 S05 Primary Content가 여전히 "배정된 에이전트 (원본+수정 요약)" 로스터를 들고 있어 **S06 집합과 중복**됐다.

## 변경 — 흐름 개념 + 로스터 제거

- **정의** — 에이전트 실행 흐름 = 내부 **DAG 형태의 에이전트 실행 순서 정의**. 참여 에이전트 *집합*(S06)과 별개로, 그 집합 멤버들의 *실행 순서/관계*를 다룬다(흐름 ⊆ 집합). 사용자 노출어 "에이전트 실행 흐름"(= DAG, §7.9) 유지.
- **두 origin** — (a) **사용자 직접 구성**(MVP = 순서 변경 + 에이전트 추가/제거; 자유 토폴로지 작도는 R1+), (b) **Task 제안 시 시스템 생성**(Container Loop). 기존 "자유 빌더 MVP 제외"는 유지하되 "직접 구성 = 순서·추가/제거"로 정밀화.
- **3 상태 + 상태별 편집 범위** (Task 실행 상태에서 파생, 신규 어휘 없음):
  - 실행 전(`ready`) — 전체 순서 편집.
  - 실행 중(`running`) — **이후(pending) 순서만 S05에서 직접 드래그 재정렬**. 진행 중 단계는 중단/일시정지 후 이동, 완료 단계 고정. 실시간 개입(건너뛰기·일시정지 등)은 S20 실행 진행자와 병행.
  - 실행 완료(`completed`) — 읽기 전용.
- **S05 로스터 제거** — Detail 탭 실행 흐름엔 별도 참여 에이전트 목록을 두지 않는다(집합은 S06). 참여 에이전트는 흐름의 각 단계에서 드러난다.

## 본문 반영 위치

- **01 .../07-core-concepts.md** — §7.5에 "에이전트 실행 흐름(= DAG)" 정의 블록(2 origin·3 상태·편집 범위) 추가, §7.10 "자유 빌더 제외" 문구를 직접 구성 범위 정밀화로 갱신.
- **02-product-definition/05-screens.md** — §5.6에서 참여 에이전트 로스터 제거, 흐름을 상태-aware 편집으로 서술, 예시 갱신.
- **02-product-definition/08-task-execution-policy.md** — **§8.8 "실행 흐름 편집 범위 — 상태별"** 신설.
- **03 .../screens/S05-task-detail.md** — 로스터 제거, 상태별 편집 + drag handle affordance 서술, 예시 갱신.
- **03 .../09-components.md** — 9.6 Agent Flow Step에 상태별 편집 affordance 추가.

## 정합 노트

- §7.9 매핑 **변경 없음**(DAG → 에이전트 실행 흐름). "DAG" UI 비노출 유지.
- 단일 활성 Execution Loop(§8.6)·단일 확정 게이트(Task Result, S18) 원칙 유지 — S05 드래그 편집은 그 시점의 단일 루프에 반영되고, 실시간 조율은 여전히 실행 진행자 경유.
- 데이터 모델 무변경(`task.steps` + `step.status`).

## 검토 완료 (2026-06-04)

문서·프로토타입을 본문과 교차 대조한 결과, **본문 5곳과 프로토타입 모두 반영 완료**임을 확인했다(개정 당시 정합 노트의 "문서화만 — 프로토타입 후속" 단서는 이후 구현으로 해소됨).

- **본문 5곳** — 01 §7.5(실행 흐름=DAG 정의·2 origin·3 상태·편집 범위), §7.10(직접 구성 범위 정밀화); 02 §5.6(로스터 제거·상태별 편집·SoT), §8.8(상태별 편집 범위 표 신설); 03 S05-task-detail(편집 모드·drag handle·상태 잠금), §9.6(Agent Flow Step 편집 affordance). 모두 충족, §7.9 매핑 무변경. 교차 링크(§8.8↔§8.3 능동 조율, §7.5↔§7.9 등) 앵커 정합.
- **프로토타입** — `design/project-view.jsx`의 `TabDetail`(커밋 `f74aa6f`)이 상태별 편집(완료=읽기 전용, 실행 중=pending만 드래그, 실행 전=전체)·[수정] 편집 모드 게이트·진행 중 단계 "중단 후 이동" 잠금 힌트를 구현. `screen-catalog.js` S05 흐름 인터랙션 `live` 표기. 정적 서버 스모크 + 코드 점검으로 확인(브라우저 시각 클릭스루는 미수행).

### 해소된 항목 (2026-06-04) — S05 흐름의 에이전트 추가/제거

**문제** — 본문(§7.5·§7.10·§8.8·§9.6, 03 S05-task-detail)은 실행 전 직접 구성 범위를 "순서 변경 + **에이전트 추가/제거**"로 적고 추가/제거가 **S05 실행 흐름에서 직접** 가능하다고 서술했으나, 프로토타입 S05 흐름 편집 모드는 **순서 변경(드래그)만** 지원하고 에이전트 추가/제거는 S06 Agent Assignment에서만 된다(본문↔프로토타입 불일치).

**해소(본문 정정)** — 2026-06-02 구조 결정(S06=집합/SET, S05=순서/ORDER)과의 일관성상 **본문을 정정**했다 — 흐름(S05) 편집은 **순서 전담**, 참여 에이전트 **추가/제거(집합 변경)는 S06 Agent Assignment 소유**로 명확화. 수정 위치: 01 §7.5·§7.10, 02 §8.8(표 + "순서 vs 집합" 주), 03 S05-task-detail §본문·§9.6. 프로토타입(`project-view.jsx`) 변경 없음 — 기존 동작이 정정된 본문과 일치한다.

---

# 2026-06-04 개정 — PhaseStatus `in_review` 신설 · AgentInstance `edits` 구조화

## 배경

데이터 모델([`05-data-model`](./05-data-model.md)) 1차 작성 후, Phase 완료 흐름과 Agent 수정(edits) 구조를 더 정밀하게 다듬었다.

## 변경

- **PhaseStatus에 `in_review` 추가** — 기존 `not_started | active | done`에 **확정 대기** 상태를 끼운다. 하위 Task가 모두 `completed`가 되면 Phase가 자동으로 `in_review`로 전환되고, 사용자가 마무리를 확정하면 `done`이 된다. `in_review`에서 어떤 Task가 다시 실행되거나 새 Task가 추가되면 `active`로 복귀한다. **완료(done)는 여전히 수동 확정**이라는 원칙은 그대로다 — `in_review`는 "자동 완료"가 아니라 "확정을 권하는 대기" 상태다.
- **AgentInstance `edits` 구조화** — 기존 평면 `{ add, replace, remove }`를 **지침/도구 두 축**으로 재구성한다.
  - `edits.add` → **`edits.instruction`** (추가·수정 지침)
  - `edits.replace`(도구 교체) → **`edits.tools.{ add, remove, replace }`** (도구 추가/제거/교체로 세분화; `replace`는 `{from,to}`)
  - 기존 평면 `remove`는 흡수된다(도구 제거는 `tools.remove`, 지침은 `instruction` 목록을 직접 저작).
- **`depends_on` 유지(층위 명확화)** — `flow`로 대체 가능한지 검토한 결과, `depends_on`은 **같은 Phase 안 형제 Task 사이**의 의존(병렬 분기)이고 `flow`는 **한 Task 내부** 에이전트 순서(DAG)라 층위가 달라 대체 불가. 3층위(Phase 순서 / Task 간 `depends_on` / Task 내부 `flow`)로 명시했다.

## 본문 반영 위치

- **05-data-model/02-enums.md §2.1** — PhaseStatus에 `in_review` + 전이 규칙.
- **05-data-model/03-phase-task-agent.md** — §3.2 Phase 확정 대기 규칙, §3.3 `depends_on`≠`flow` 층위 규칙, §3.4 AgentInstance `edits` 표·규칙·프로토타입 매핑.
- **01 .../07-core-concepts.md** — §7.4 Phase 확정 대기, §7.8 Agent Instance 데이터 구조 예시(`edits` 신구조).
- **02 .../08-task-execution-policy.md §8.5** — Phase Completion에 `in_review` 자동 전환.

## 정합 노트

- §7.9 사용자 노출 어휘 매핑 **변경 없음**.
- **프로토타입 미반영** — `design/data.js`의 `agentMeta.edits`는 아직 구판 `{ add, replace, remove }`이고 Phase 샘플에 `in_review` 인스턴스가 없다. 프로토타입 코드(`data.js`·S17 `AgentEditor`·`project-view.jsx`) 마이그레이션은 후속 과제로 둔다(05 §3.4 매핑 노트에 명시).
