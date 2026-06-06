> 상위 문서: [01. 프로젝트 개요](../01-project-overview.md)

## 7. 핵심 개념

### 7.1 Project

Project는 하나의 개인 프로젝트 흐름을 나타낸다.

예:

- 도서 출판 프로젝트
- 소설 쓰기 프로젝트
- 개인 코딩 프로젝트
- 연구 노트 정리 프로젝트
- 강의 또는 콘텐츠 제작 프로젝트

Project는 단일 대화가 아니라 여러 Phase, Task, Agent, 자료, 산출물, 결정 사항, 프로젝트 메모리가 누적되는 컨테이너다. **Project 자체는 실행되지 않는다** (Result를 직접 만들지 않는다).

도서 출판, 소설 쓰기, 개인 코딩 프로젝트는 모두 같은 레벨의 Project다. 제품은 특정 프로젝트 유형을 상위 개념으로 두지 않고, 프로젝트 유형별 템플릿과 커스텀 가능한 구성을 통해 차이를 표현한다.

### 7.2 Project Type Template

Project Type Template은 특정 개인 프로젝트 유형을 시작하기 위한 기본 구성이다.

템플릿은 다음 요소를 포함한다.

- 기본 자료 구조 (Knowledge Schema)
- 기본 Phase 구성과 Phase별 초기 Task
- Phase/Task별 기본 참여 Agent (System Agent Catalog에서 어떤 원본을 default로 가져올지)
- 기본 산출물 유형
- 기본 검토 기준
- 기본 메모리 저장 정책

사용자가 새 프로젝트를 만들면 템플릿의 구성이 프로젝트 안으로 복사된다. 이후 사용자는 해당 프로젝트에 맞게 Phase·Task·Agent 구성을 수정할 수 있다.

예:

- 도서 출판 템플릿
- 소설 쓰기 템플릿
- 개인 코딩 프로젝트 템플릿

### 7.3 Project Knowledge Schema

Project Knowledge Schema는 프로젝트 유형별로 관리해야 하는 구조화된 자료 단위다.

자료는 단순 첨부 파일이 아니라, 각 Task와 Agent가 읽고 업데이트하는 프로젝트의 작업 지식이다.

도서 출판 프로젝트의 기본 자료 예:

- 전체 도서 구성
- 독자와 기획 의도
- 챕터 목록
- 각 챕터별 세부 내용
- 챕터별 초안
- 비평 메모
- 퇴고 이력
- 출판 준비 체크리스트

소설 쓰기 프로젝트의 기본 자료 예:

- 작품 기획
- 세계관
- 인물 설정
- 사건 구조
- 장면 목록
- 장면별 초안
- 플롯 수정 메모
- 문체와 톤 가이드

개인 코딩 프로젝트의 기본 자료 예:

- 프로젝트 개요 및 목표
- 요구사항
- 기술 결정 사항
- 프로젝트 진행사항
- 마일스톤
- 세부 마일스톤 단위 구현 점검
- 리뷰 결과
- 버그와 디버깅 기록
- 릴리스 메모

### 7.4 Phase

Phase는 Project 안의 **논리적 묶음**이다. 사용자가 머릿속에 그리는 "한 단계" 또는 "작은 목표"에 해당한다.

예 (도서 출판 프로젝트):

- 기획 정리
- 전체 구성 설계
- 챕터 초안 작성
- 비평
- 퇴고
- 출판 준비

Phase의 성격:

- **실행되지 않는다** — Phase 자체는 Result를 만들지 않는다. Result는 Phase 안의 Task에서만 생긴다.
- 하위 Task들을 묶고, 사용자에게 큰 흐름을 보여주는 단위다.
- Phase 간 순서는 **선형**이다 (위 → 아래). 캔버스에서 Phase는 1차 시각 단위로 표시된다.
- 하위 Task가 모두 끝나면 Phase는 **확정 대기**(`in_review`)로 자동 전환되어 사용자에게 마무리를 권한다. 단 완료는 **사용자 수동 확정**이다 — 확정 대기에서도 자동 완료되지 않고, 사용자가 "이 Phase 마무리"를 명시해야 닫힌다. 확정 대기 중 어떤 Task가 다시 실행되거나 새 Task가 추가되면 다시 **진행 중**(`active`)으로 되돌아간다.

> Phase가 "실행되지 않는다"는 것은 **Result를 직접 만들지 않는다**는 의미다. Phase의 정의 시점에 시스템이 Task 구성을 짜는 메타 작업(Container Loop)은 실행된다.

> Phase는 한 프로젝트 **내부의 단계**다. 제품 릴리스 단계인 **Release**(R0/R1/R2, [02 제품 정의](../02-product-definition.md#제품-단계-release))와는 다른 개념이다.

### 7.5 Task

Task는 프로젝트 안에서 사용자가 이해하는 **실제 실행 단위**다. 여러 Agent가 조합되어 동작하고, 끝나면 반드시 Result를 남긴다.

예:

- "주제 선정을 위한 인터뷰"
- "소재 검색과 신뢰성 검토"
- "1장 초안 작성"
- "2장 비평"
- "주요 장면 플롯 점검"
- "로그인 기능 구현"
- "마일스톤 1 리뷰"

각 Task는 다음 정보를 가진다.

- 목표
- 설명
- 입력 자료
- 출력 자료
- 참여 Agent Instance(들)
- Agent 실행 흐름 (DAG, Task 내부)
- 현재 상태
- Task Execution 이력 (0..N 회)
- Result (완료 시)
- 자식 Task (선택, 재귀)

Task의 핵심 특성:

- **재귀 가능** — Task는 자식 Task를 가질 수 있다. 컨텍스트를 분리하거나 일부 로직을 재사용하기 위함.
  - 데이터 모델의 깊이는 무제한.
  - UI는 기본 2단계까지 펼치고, 그 이상은 접기/네비게이션으로 진입.
- 같은 Phase 안의 Task 간 순서는 **선형 + 단순 의존성**. 의존성이 없으면 병렬 실행을 허용한다.
- 재귀 자식 Task 간 순서는 **부모 Task가 관리**하며, 기본 선형이다.
- Task 내부의 Agent 실행 흐름은 **DAG**다. 다만 캔버스에는 노출하지 않고, Task 상세 화면에서만 친화적으로 시각화한다.
- **완료 = Result 확정** (사용자가 Result를 확인하고 닫는 행위).

#### 에이전트 실행 흐름 (= DAG)

Task 안 에이전트들이 **어떤 순서로 실행되는지**를 정의한 것. 내부 표현은 **DAG**이고, 사용자에게는 "에이전트 실행 흐름"으로 노출한다("DAG" 용어 비노출 — [§7.9 매핑](#79-container-loop--execution-loop-내부-구현-개념)). 참여 에이전트 **집합**(누가 배정됐나)과는 별개의 개념으로, 흐름은 그 집합 멤버들의 **실행 순서/관계**를 다룬다(흐름에 등장하는 에이전트는 집합의 부분집합).

- **생성(origin)** — 둘 중 하나로 만들어진다.
  - **사용자 직접 구성** — MVP에서는 **실행 순서 변경**과 **참여 에이전트 추가/제거**까지. 단, 순서는 에이전트 실행 흐름(S05)에서 직접 다루고, 추가/제거(집합 변경)는 참여 에이전트 **집합을 소유하는 Agent Assignment(S06)** 에서 한다 — 흐름 편집은 순서 전담. 분기/병렬 등 자유로운 토폴로지 작도는 R1+(§7.10 제한).
  - **Task 제안 시 시스템 생성** — Container Loop이 제안으로 짜고, 사용자가 승인/수정한다.
- **3 상태와 상태별 편집 범위** — Task 실행 상태에서 자연스럽게 파생된다.
  - **실행 전**(`ready`/`not_started`) — 전체 순서 편집 가능.
  - **실행 중**(`running`) — **이후(아직 시작 안 한) 순서만** 편집 가능. 진행 중인 단계는 **중단/일시정지 후** 위치를 바꿀 수 있다(단일 활성 Execution Loop 전제).
  - **실행 완료**(`completed`) — 편집 불가. 읽기 전용 이력.
  - 상세 정책·적용 경로는 [02 §8 Task 실행 정책](../02-product-definition/08-task-execution-policy.md) 참조.

### 7.6 Result

Result는 **실행 단위가 남기는 1급 시민**이다. 실행에는 두 계층이 있고, 각 실행 후 Result가 **반드시 존재**한다.

- **에이전트 Result** — 한 에이전트의 1회 실행이 남기는 산출/응답. 실행 진행자가 그 에이전트에 보낸 **실행 요청(받은 의뢰)에 대한 완료 응답**이다.
- **Task Result** — Task 실행이 남기는 Result. 실행 진행자가 참여 에이전트들의 Result를 **조율해 구성**하며, 사용자 확정([03 § 8 S18](../03-wireframe-hifi-prd/screens/S18-result-view.md)) 대상이다.

아래 정의(포함 요소·운용)는 두 계층 공통이되, **사용자 확정·Phase 진척·Memory 추출은 Task Result 기준**으로 운용한다. 에이전트 Result는 1급 기록으로 남고 실행 콘솔([03 § 8 S20](../03-wireframe-hifi-prd/screens/S20-task-execution-console.md))에서 검토되지만, MVP에서 **개별 확정 게이트는 두지 않는다**.

Result는 다음을 포함한다.

- **신규 산출물 생성** — 새 파일/문서/자료를 만든 경우
- **기존 자료의 변경 (수정/추가/삭제) + 작업 요약** — git commit의 changeset과 유사한 모델
- (선택) **명시적 결정 (Decision)** — 예: "주제 = AI 시대에 적응하기 위한 직장인 생존기"

즉 Result = "이번 Task 실행이 프로젝트 자료를 어떻게 바꿨는가" + "사람이 읽을 작업 요약" + "(선택) 사용자가 확정한 결정 텍스트".

Result의 운용:

- **Task 완료 = Task Result 확정** — 사용자가 Task Result를 확인하고 확정한다. (에이전트 Result는 1급 기록이지만 개별 확정하지 않고, 실행 진행자가 조율한 Task Result 한 곳에서 확정한다.)
- Result의 작업 요약은 단순 한 줄이 아니라, 어떤 자료가 어떻게 바뀌었는지 사람이 읽을 수 있는 changelog 형태다.
- Phase의 진척은 하위 Task들의 Result 누적으로 본다.
- Project Memory 자동 업데이트 후보는 Result의 작업 요약과 결정 텍스트로부터 추출된다.

### 7.7 Task Execution

Task Execution은 Task의 **1회 실행 인스턴스**다. 한 Task는 여러 번 실행될 수 있고, 각 Execution은 독립된 run record를 남긴다.

> 이전 문서에서 사용한 "Task Session" 용어는 폐기한다. 채팅 뉘앙스를 남기는 단어이고, 실행 모델과 거리가 멀기 때문이다.

각 Task Execution은 다음 정보를 가진다.

- 시작/종료 시각
- 사용한 Agent Instance(들)
- 사용한 입력 자료의 버전 또는 수정 시각
- DAG 실행 로그 (어떤 노드가 언제 실행되었는지)
- 산출 Result에 대한 참조
- 사용자 확인 요청 이력
- 완료 보고

> Execution Loop의 실제 진행은 **실행 진행자**(내부: Execution Conductor)가 오케스트레이션한다 — 각 Agent에 **실행을 요청**하고 그 **완료 응답(에이전트 Result, [§7.6](#76-result))** 을 조율해 전체 흐름을 이끌며, 이를 합쳐 **Task Result**를 구성한다. 이는 제안 단계의 **Project Architect**(Container Loop 페르소나)와 **별도 역할**이다. 고급 사용자는 이 내부 동작(도구 사용·파일 접근·실시간 허용 요청)을 **Task 실행 콘솔**([03 § 8 S20](../03-wireframe-hifi-prd/screens/S20-task-execution-console.md))에서 대화형으로 보고 자연어로 조율할 수 있다. 단, "Execution Loop / Conductor / DAG"는 내부 용어이며 사용자 노출 어휘는 [§7.9 매핑 표](#79-container-loop--execution-loop-내부-구현-개념)를 따른다.

### 7.8 Agent

Agent는 Task 안에서 역할을 수행하는 단위다. **3계층 상속 모델**로 정의된다.

#### System Agent Catalog (전역, 불변, versioned)

- 시스템이 제공하는 역할별 원본 에이전트들의 카탈로그.
- MVP 시드는 다음 9개 원본으로 시작한다(전부 v0.1): `작성`, `퇴고`, `설계`, `비평·리뷰`, `검색`, `인터뷰`, `검증`, `코딩`, `디버깅`. 능력/도구 프로파일 기준으로 묶었으며 도메인 차이는 Agent Instance 수정으로 흡수한다. 상세는 [System Catalog 시드 설계](../superpowers/specs/2026-06-03-system-catalog-seed-design.md).
- 카탈로그의 원본은 **versioned이며 불변**이다. 시스템 업데이트로 새 버전이 나올 수 있다.
- 사용자가 카탈로그에 새 원본을 추가하는 기능은 R2로 분리한다.

#### Project Default Layer (선택)

- 프로젝트 전체에 공통 적용할 지침이 반복될 때만 사용한다 (예: "이 프로젝트의 모든 검색은 한국어 자료 우선").
- 평소에는 비어 있다. 사용자가 명시적으로 지정한 경우에만 활성화된다.

#### Agent Instance (Task에 배정되는 단위)

- 원본 또는 Project Default를 상속하고, Task 단위 차이(수정 사항)를 기록한다.
- 데이터 구조 (개념):
  ```
  Agent Instance {
    base: System.search@v0.1
    edits: {
      instruction: [ "검색 출처 지침: 네이버 블로그 중심" ]
      tools: {
        add:     []
        remove:  []
        replace: [ { from: "default-search", to: "naver-blog-mcp" } ]
      }
    }
  }
  ```
- 같은 검색 에이전트라도 한 Task에서는 "개인 후기 파악(블로그 위주)"으로, 다른 Task에서는 "신뢰성 확보(메이저 언론사 위주)"로 다르게 동작할 수 있다.

#### Child Task Instance (재귀 자식 Task의 Agent)

- 자식 Task는 부모 Task의 Agent Instance를 **자동 상속**한다.
- 자식에서 추가 수정 사항을 적용할 수 있다.
- 다른 Task로 가져다 쓰려면 **명시적 복제 액션**이 필요하다 (의도하지 않은 전파를 막기 위해).

#### 원본 버전 정책

- Agent Instance는 만든 시점의 원본 버전을 **잠근다** (예: `v0.2` 그대로 가리킴).
- 원본이 `v0.3`으로 갱신되면 **알림만 표시**하고, 자동 follow 하지 않는다.
- 사용자는 비교 후 명시적으로 갱신을 적용할 수 있다.
- 이유: Task의 과거 실행 결과가 재현 가능해야 한다.

### 7.9 Container Loop / Execution Loop (내부 구현 개념)

실제 구현 관점에서, agentic loop는 **두 종류로 분리**된다. 단, `Container Loop` / `Execution Loop` / `DAG`는 모두 **내부 구현 개념**이며 사용자 UI에는 노출하지 않는다. 사용자에게 전달되는 어휘는 이 절 끝의 "내부 개념 ↔ 사용자 노출 어휘 매핑" 표를 따르며, 이 표가 제품 전체의 **단일 출처(single source)**다.

#### Container Loop

Project / Phase / Task(컨테이너 모드, 즉 자식을 가질 수 있는 모드) 모두에서 동작한다.

```
Container Loop
  Input:  사용자의 의도(목표 텍스트) + 부모 컨텍스트
  Action:
    - 필요한 하위 노드(Phase / Task) 후보 제안
    - System Agent Catalog 검색
    - Agent 실행 흐름(DAG) 정의
  Output: 하위 구조 제안(proposal) → 사용자 승인 후 확정
```

핵심 정책:

- 산출물은 항상 **제안(proposal)**이며, **사용자 승인 없이 확정되지 않는다**.
- 사용자는 그대로 받기 / 수정 / 거부 중 선택할 수 있다.
- 자동 확정 / 자동 연쇄 실행은 MVP 제외.

#### Execution Loop

Task에서만 동작한다 (Task가 컨테이너 모드가 아닐 때, 즉 직접 실행될 때).

```
Execution Loop
  Input:  확정된 Task definition + Agent Instance(들) + 입력 자료
  Action: DAG에 따라 Agent들을 순차/병렬 실행
  Output: Result → 사용자 확정 → Task 완료
```

#### 두 loop의 관계

- **"Phase는 실행되지 않는다"** = "Phase는 Result를 만들지 않는다" 의 의미다. Phase에서도 Container Loop는 돈다(=Task 구성을 짜는 메타 작업은 일어난다). 단지 Result로 기록되는 사용자 작업은 아니다.
- Project / Phase / Task가 모두 같은 패턴의 Container Loop를 가질 수 있다. 책임만 다르다 (각각 Phase / Task / 자식 Task를 제안).
- Result를 만드는 것은 오직 Task의 Execution Loop다.

#### 내부 개념 ↔ 사용자 노출 어휘 매핑 (단일 출처)

내부 용어는 사용자 표면(화면명·버튼·흐름·상태·시나리오)에 노출하지 않는다. 02·03·04를 비롯한 다른 문서의 사용자 노출 어휘는 모두 이 표를 따른다.

| 내부 구현 개념 | 사용자 노출 어휘 | 적용 위치 |
| --- | --- | --- |
| Container Loop (제안 메커니즘) | **Task 제안** (Phase/Task 안에서 자식 Task 제안), **Phase 제안** (Project 안에서 Phase 제안, R1) | 화면 제목·시나리오. 패턴 = "[제안되는 단위] 제안" |
| Container Loop 의뢰 (제안 요청 행위) | **Task 제안 받기** / **Task 제안 요청** | 버튼·액션 라벨 |
| proposal (산출물) | **Task 제안 (초안)** | 확정 전 "초안" 톤 |
| Container Loop 진행 중 (상태) | "Task를 구성하는 중", "필요한 에이전트를 찾는 중" | 상태 표시 카피 |
| Execution Loop | **(Task) 실행** | 상태: "실행 중", "[Agent명] 작업 중" |
| Execution Loop 오케스트레이션 역할 (Execution Conductor) | **실행 진행자** (제안 단계 "Project Architect"와 **별도 역할**) | 실행 콘솔(03 § 8 S20)의 대화 상대·조율자. 에이전트들의 입력·Result를 조율 |
| Execution Loop 가시화 표면 (도구·파일·허용 이벤트 + 조율 대화) | **Task 실행 콘솔** | 03 § 8 S20. 고급 사용자 opt-in 심화 뷰 |
| 에이전트 실행 의뢰 (Conductor → Agent) | **실행 요청** | 실행 콘솔·드릴인. "에이전트에 보낸 의뢰" |
| 에이전트 1회 실행의 산출(=에이전트 Result) | **완료 응답** / **(에이전트) Result** | 실행 콘솔·드릴인. Task 확정 대상 **Task Result**와 구분 |
| Task Execution (1회 실행, run) | **실행 기록** / **실행 이력** | History |
| DAG | **에이전트 실행 흐름** | Task 상세에서만 시각화 |
| Agent Instance | **에이전트** / **배정된 에이전트** (수정 사항은 "원본 + 추가 지침/도구 교체"로 가시화) | 화면·카피 |
| System Agent Catalog | **에이전트 카탈로그** | 화면·카피 |

> "구성 제안"은 무엇의 구성인지 모호하므로 쓰지 않는다. 사용자 노출은 항상 제안되는 단위를 밝힌 **"Task 제안 / Phase 제안"**으로 한다.

### 7.10 Task Flow Canvas

Task Flow Canvas는 프로젝트의 업무 흐름을 그래프 형태로 보여주는 화면이다.

캔버스의 1차 목적은 고급 workflow builder가 아니라, 사용자가 현재 프로젝트 흐름과 Task별 Agent 구성을 쉽게 이해하고 수정하는 것이다.

#### 표현 단위 (2단계)

- **Phase** = 1차 시각 단위 (큰 흐름 마디)
- **Task** = Phase 안의 실행 단위 (Phase를 펼치면 표시)
- **DAG** (Task 내부 Agent 실행 흐름) = 캔버스에 노출하지 않음. **Task 상세 화면에서만** 시각화.

캔버스에서 보여줄 정보:

- Phase 노드와 Phase 간 선형 순서
- Phase 안의 Task 노드 (펼침 가능)
- Task 상태
- Task별 참여 Agent Instance (이름 + 원본 + 수정 사항 표시 여부)
- 승인 대기 여부 (Task 제안, Result 확정 대기 등)
- 주요 입력 자료와 출력 자료

#### MVP의 캔버스 편집 범위

- Phase 추가 / 삭제 / 이름·설명 수정 / 순서 변경
- Task 추가 / 삭제 / 이름·설명 수정 / 순서 변경
- Task 간 단순 의존성 표시
- Task별 에이전트 배정 (Task 제안 활용)
- Agent Instance의 수정 (지침 추가, 도구 교체 — 사용자 친화 항목만)

#### 제한

- Agent 내부 프롬프트, 도구 권한, 상세 실행 조건의 세밀한 편집은 MVP 제외.
- 사용자가 에이전트 실행 흐름을 **자유로운 토폴로지로 그리는 builder**(분기/병렬 작도)는 MVP 제외 — R1+. MVP의 사용자 직접 구성은 **흐름의 순서 변경(S05)** 과 **참여 에이전트 추가/제거(S06 집합)** 까지이며, 그 이상의 흐름은 Task 제안 시 시스템이 생성한다.
- 자동 확정 / 자동 실행은 MVP 제외.

### 7.11 Layered Memory

개인 프로젝트 지식은 두 계층을 우선으로 관리한다.

1. **Project Memory**
   - 프로젝트별 목표, 배경, 결정 사항, 제약, 현재 상태, 주요 자료, Task 진행 상황을 저장한다.
   - 낮은 위험의 프로젝트 상태 요약은 자동 저장한다.
   - Task Execution이 끝날 때 **Result의 작업 요약**과 **결정 텍스트**로부터 Project Memory 후보가 자동 추출된다.

2. **User Memory**
   - 사용자의 글쓰기 스타일, 코딩 스타일, 선호하는 리뷰 기준, 반복 프로젝트 방식, 개인 판단 기준을 저장한다.
   - 프로젝트 밖으로 영향을 주므로 사용자 승인 후 저장한다.

조직 공통 지식은 MVP 범위에서 제외한다. 다만 향후 팀 또는 공유 워크스페이스로 확장할 수 있도록 storage interface는 분리한다.

### 7.12 Local Storage and File Sync

프로젝트 자료는 local-first로 저장한다.

권장 저장 구조:

```txt
my-project/
  project.json
  phases.json
  tasks.json
  agent-instances.json

  knowledge/
    overview.md
    tasks/
    artifacts/
    notes/

  executions/
    <execution-id>.json

  index/
```

역할 분리:

- Markdown: 사용자가 읽을 수 있는 프로젝트 지식과 산출물
- JSON: 프로젝트 설정, Phase·Task 구성, Agent Instance(원본 ref + 수정 사항), schema version
- SQLite 또는 index store: 검색 인덱스, 실행 이력, 참조 관계, 임베딩, 상태 조회용 캐시

MVP에서는 앱 내부 편집을 기본으로 한다. 로컬 파일 직접 수정은 공식 주요 UX로 제공하지 않는다. 하지만 사용자가 파일을 수정할 수 있으므로 다음 정책을 따른다.

- 앱에서 편집 중이지 않은 파일이 바뀌면 자동으로 재인덱싱한다.
- 앱에서 편집 중인 자료가 외부에서 바뀌면 충돌 가능 상태를 표시한다.
- 충돌 가능 상태에서는 다시 불러오기, 현재 편집 유지, 비교 후 반영 같은 선택지를 제공할 수 있다.
- Agent 실행 중 사용한 자료의 수정 시각 또는 버전을 Task Execution에 기록한다.

