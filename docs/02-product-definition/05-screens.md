> 상위 문서: [02. 제품 정의와 정보 구조](../02-product-definition.md)

## 5. 화면별 역할

### 5.1 Top Bar

Top Bar는 workspace와 전역 상태를 보여준다.

요소:

- 현재 workspace 이름
- 전역 검색
- 승인 대기 알림 (Task 제안 / Result 확정 / User Memory 등)
- 파일 동기화 상태
- 설정

Top Bar의 목적은 사용자가 현재 작업 공간과 처리해야 할 전역 상태를 빠르게 확인하게 하는 것이다.

### 5.2 Left Sidebar

좌측은 project-first navigation을 담당한다.

요소:

- 새 프로젝트 생성
- 프로젝트 목록
- 최근 프로젝트
- 즐겨찾기 프로젝트
- 프로젝트 유형 필터
  - 도서 출판
  - 소설 쓰기
  - 개인 코딩
  - 기타
- 상태 필터
  - 진행 중
  - Task 제안 검토 대기
  - 사용자 답변 대기
  - 승인 대기
  - 완료
  - 보관됨

Task Execution 목록은 좌측의 1차 탐색 단위가 아니다. Execution 이력은 Task 또는 프로젝트 내부에서 조회한다.

### 5.3 Project Creation

프로젝트 생성 화면은 템플릿 선택을 중심으로 한다.

흐름:

```txt
1. 사용자가 새 프로젝트를 선택한다.
2. 프로젝트 이름을 입력한다.
3. 프로젝트 유형 템플릿을 선택한다.
4. 간단한 목표와 설명을 입력한다.
5. 선택적으로 초기 자료를 첨부한다.
6. 앱이 기본 자료 구조, Phase 구성, Phase별 초기 Task, 기본 Agent 구성을 생성한다.
7. 사용자는 생성된 캔버스에서 Phase와 Task를 확인한다.
```

템플릿 선택 화면에서 보여줄 정보:

- 템플릿 이름
- 적합한 사용 사례
- 기본 자료 구조 요약
- 기본 Phase 구성 요약
- Phase별 초기 Task 예
- 기본 Agent 목록

### 5.4 Project Home

Project Home은 현재 프로젝트의 상태 요약 화면이다.

요소:

- 프로젝트 목표
- 프로젝트 유형
- 현재 Phase
- 진행 중 Task
- Task 제안 검토 대기 항목
- 사용자 응답 대기 Task
- 승인 대기 항목
- 최근 업데이트된 자료
- 최근 산출물 (Result)
- 다음 추천 Task / Phase

Project Home은 사용자가 프로젝트에 다시 들어왔을 때 "지금 무엇을 해야 하는지"를 빠르게 파악하는 화면이다.

### 5.5 Flow — Phase + Task 지도

> **내비게이션 모델(2026-06-02).** 프로젝트 내부는 **드릴다운(zoom)** 구조다. **Flow**(구 "Canvas") 탭은 **Phase+Task 지도 전용**이고, Task 카드를 클릭하면 그 Task **안으로 드릴인**해 전체폭 **Task 작업공간(§5.6)** 으로 전환된다. 상단 빵부스러기(`프로젝트 ▸ Phase N ▸ Task`)가 위치를 표시하고 복귀 경로가 된다. 실행 콘솔(§5.15)·제안 검토(§5.13)는 현재 들어와 있는 Task/컨테이너에 **종속된 하위 모드**로 열린다. → 사용자는 "지도를 본다 / 한 Task 안에 들어가 있다" 두 상태만 구분하면 된다.

Flow 지도는 프로젝트의 작업 흐름을 **Phase + Task 2단계**로 보여준다(우측 상세 패널은 두지 않는다 — 상세는 드릴인 후 작업공간에서).

요소:

- **Phase 노드** (1차 시각 단위) — Phase 이름, 상태, 펼침/접힘
- Phase 안의 **Task 노드** — Task 이름, 상태, 참여 에이전트 chip, 주요 입력/출력, 승인 표시
- Phase 간 연결 (선형)
- 같은 Phase 안 Task 간 단순 의존성 표시
- 재귀 자식 Task는 Task 노드의 carded child count로 표시, 클릭 시 진입
- 충돌 또는 재인덱싱 필요 표시
- Task 제안 검토 대기 표시 (Phase / Task 양쪽 가능)

MVP에서 지원할 편집:

- Phase 추가 / 삭제 / 이름·설명 수정 / 순서 변경
- Task 추가 / 삭제 / 이름·설명 수정 / 순서 변경
- Task 간 단순 의존성 표시
- Task별 에이전트 배정 (Task 제안 활용 가능)
- Task별 입력/출력 자료 연결 확인
- Task 선택 = 작업공간 드릴인 (§5.6), Task 재귀 자식은 작업공간에서 더 깊이 드릴인(빵부스러기 연장)

MVP에서 제한할 편집:

- 복잡한 조건 분기
- 반복 실행 루프
- 병렬 실행 정책의 명시적 편집
- Agent 내부 prompt 편집
- tool permission의 세밀한 편집
- 임의 코드 실행 설정
- 사용자가 Task 내부 DAG를 캔버스에서 직접 그리는 기능 (DAG는 Task 상세에서만 시각화)

### 5.6 Task Detail

Task Detail은 선택한 Task의 세부 실행 화면이다.

요소:

- Task 목표 / 설명
- 현재 상태
- 입력 자료
- 출력 자료
- 참여 에이전트 (각각의 원본 + 수정 사항 표시)
- **Agent 실행 흐름 (DAG, 친화적 시각화)** — Task 안 Agent들의 실행 순서/병렬 관계
- 재귀 자식 Task 목록 (있을 때, 클릭 시 자식 Task Detail로 진입)
- Task Execution 이력
- 최근 Result (산출물 + changelog + 결정)
- 승인 대기 항목

Agent 실행 흐름은 MVP에서 친화적 다이어그램으로 표현한다. 기본은 선형, 병렬이나 분기가 있을 때만 분기 표시. 사용자에게 "DAG"라는 용어는 노출하지 않는다.

예:

```txt
Task: 주제 선정을 위한 인터뷰
Status: ready
Agents:
  - 인터뷰 에이전트 (System.Interview@v0.1)
  - 조사 에이전트 (System.Search@v0.2 + edits: 출처 지침 추가)
  - 검증 에이전트 (System.Verify@v0.1)

Agent 실행 흐름:
  인터뷰 → 조사 → 검증 → (결과 정리)

Inputs:
  - 프로젝트 목표
  - 기획 의도

Outputs:
  - 주제 후보 정리 메모
  - 결정: 최종 주제
```

MVP에서 `Inputs`는 사용자가 사전에 연결하는 항목이 아니라, 실행 중 시스템이 직접 접근해 **실제로 참조한 자료를 실행 후 채워 보여주는 목록**이다 ([§ 8.3 입력 자료 접근](./08-task-execution-policy.md#83-task-실행-lifecycle-내부-메커니즘-execution-loop)). `Outputs`는 Result의 자료 변경 changelog(§ 5.11)에서 파생된다. 입력/출력의 명시적 편집은 R1.

### 5.7 Agent Assignment & Instance Panel

Agent Assignment Panel은 Task에 참여할 에이전트를 배정하고, 각 에이전트의 수정 사항을 확인/편집하는 UI다.

요소:

- 현재 배정된 에이전트 목록
  - 원본 (System.X@vN)
  - 적용된 수정 사항 (add / replace / remove)
- 에이전트 카탈로그에서 추가 가능한 에이전트 목록
- Agent 역할 요약
- Task 제안의 흔적 (이 Agent가 시스템 제안으로 배정되었는지)
- 실행 순서 표시 (에이전트 실행 흐름 기반)
- 자식 Task로 자동 상속될 항목 표시

MVP에서는 다음 동작에 집중한다.

- 원본을 선택해 새 에이전트 추가
- 기존 Instance에 가벼운 수정 (지침 추가, 도구 교체)
- Instance 제거
- 부모 Task에서 자동 상속된 Instance 확인 (자식 Task 화면에서)

원본 버전 알림이 있을 때:

- "이 에이전트의 새 버전(v0.3)이 있습니다. 비교 후 적용할 수 있습니다."
- 사용자가 명시적으로 적용해야 반영. 자동 follow X.

새 원본 생성(카탈로그 등록)은 R2로 분리한다. UI에는 placeholder만 둔다.

### 5.8 Task 제안 검토 (Proposal Review)

시스템이 산출한 **Task 제안**을 사용자가 검토/승인하는 화면이다. 우측의 **Project Architect Assistant** (§ 5.13)와 함께 동작한다 — 대화로 의도를 수렴하고, 이 화면에서 정형화된 제안을 검토·수정한다.

대상:

- (R1) Project 자유 시작 시 — **Phase 제안**
- (MVP 제외) Phase 정의 시의 Task 제안 — Phase는 단순 form 기반 생성 (이름·설명·위치) 으로 한정하며 Task 제안을 쓰지 않는다.
- (R0) **Task 정의 시 (컨테이너 모드)** — 자식 Task 후보 + Agent 구성 + 실행 흐름 제안. MVP의 핵심 진입점.

#### 진입점

Task에는 두 진입점이 있다.

- **(a) 직접 추가** — 단순 form (이름·설명·Agent 직접 선택). 의도가 명확할 때.
- **(b) Task 제안 받기** — Project Architect Assistant 대화 → S16 검토 화면.

#### 요소

- 제안 컨텍스트 (어떤 의도/입력으로부터 만들어졌는지)
- 제안된 하위 노드 목록 (Task 카드 list)
- 각 카드의 정보 (compact 모드)
  - Task 이름
  - 제안된 에이전트 chip 목록 (원본 + 수정 표시)
  - 제안된 실행 흐름 한 줄 요약 (예: "인터뷰 → 조사 → 검증 → 정리")
  - 카드 액션: [수정] / [제외]
- 화면 단위 액션
  - 모두 그대로 받기
  - 수정 후 확정
  - 다시 제안 요청
  - 전부 거부

#### 카드 [수정] = inline 확장 (form 모드)

카드의 [수정]을 누르면 **그 자리에서 카드가 확장**되어 form 모드가 된다. 다른 카드는 compact 유지. 검토 흐름이 끊기지 않게.

inline 편집 가능 항목:

- 이름 (text input)
- 목표·설명 (textarea, 선택)
- Agents (실행 순서) — drag handle로 순서 변경, 각 항목에 [수정] / [제거]
- + Catalog에서 Agent 추가 (dropdown picker, MVP)
- 실행 흐름 (Agent 순서 기반 자동 표시 — 병렬/분기는 R1)
- 입력/출력 자료 연결 (선택, 기본 비어 있음 — 확정 후 Task Detail에서 채울 수 있음)
- 카드 단위 액션: [완료] / [취소]

#### Agent 수정 = S17 drawer 분리

카드의 [수정] 버튼은 **S17 에이전트 편집**을 우측 drawer로 연다. S16 카드는 그대로 유지 — 사용자가 검토 컨텍스트를 잃지 않게 한다.

S17 drawer에서는:

- base 원본 정보 (System.X@vN)
- add / replace / remove 수정
- 자식 Task 자동 상속 toggle
- 원본 버전 갱신 알림(있을 때) + 비교 보기

상세는 § 5.14 에이전트 편집 및 [03 § 8 S17](../03-wireframe-hifi-prd/screens/S17-agent-editor.md) 참고.

#### 자연어 수정 (Assistant 연동)

사용자가 우측 Assistant tab에 자연어로 수정 요청을 보내면 (예: "두 번째 Task의 조사 Agent에 검색 출처 제한 추가해줘") 시스템이 적용하고 S16 화면이 즉시 갱신된다. 변경된 항목은 짧은 highlight pulse로 표시되고, Assistant 응답 메시지에 변경 요약 한 줄이 함께 온다.

#### 제안의 데이터 상태

제안은 사용자 승인 전에는 데이터로 확정되지 않는다 (proposal 상태로 별도 보관). 캔버스에는 "초안" 톤으로 표시된다. [수정 후 확정] 또는 [모두 그대로 받기]를 누른 시점에 정식 Task로 캔버스에 반영된다.

### 5.9 Knowledge View

Knowledge View는 프로젝트의 구조화된 자료를 보여준다.

요소:

- 프로젝트 자료 트리
- 자료 유형별 필터
- 최근 업데이트 자료
- Task / Result와 연결된 자료
- 산출물과 연결된 원본 자료
- 외부 변경 감지 상태
- 재인덱싱 상태

각 자료에는 최근 갱신을 만든 Task Execution과 Result 참조가 함께 표시된다.

MVP에서 사용자는 앱 내부에서 자료를 조회하고 필요한 범위에서 수정한다. 로컬 파일을 직접 열어 편집하는 UX는 주요 흐름으로 제공하지 않는다.

### 5.10 Task Execution View

Task Execution View는 Task 안에서 Agent들이 실행되는 1회 인스턴스를 보여준다.

요소:

- 실행 목표
- 현재 실행 단계 (DAG의 어느 노드)
- 진행 중 Agent
- 사용한 입력 자료 (버전/시각 포함)
- 생성 중인 산출물
- 사용자 확인 요청
- 완료 보고
- 실행 로그 요약

> 이전 문서의 "Execution Session" 용어는 "Task Execution"으로 정정한다. 채팅 뉘앙스를 가진 "Session"은 제품 모델과 거리가 멀다.

일반 사용자에게는 agent loop, tool call, DAG, MCP 같은 내부 용어를 전면 노출하지 않는다. 내부 동작을 깊게 보거나 실행 중 조율하려는 고급 사용자는 **[Task 실행 콘솔(§ 5.15)](#515-task-실행-콘솔-task-execution-console)** 로 opt-in 진입한다. Task Execution View는 그 콘솔의 **요약 글랜스**이며, [§ 8.4](./08-task-execution-policy.md#84-execution-visibility)의 가시성 3계층(글랜스 → 콘솔 → raw 고급 로그)을 따른다.

### 5.11 Result View

Result View는 Task Execution의 최종 산출 Result를 보여주는 화면이다.

요소:

- 작업 요약 (사람이 읽을 한두 단락)
- 자료 변경 목록 (changelog 형태)
  - target (자료/파일)
  - operation (create / update / append / delete)
  - diff 또는 내용 요약
- 신규 산출물 목록
- (선택) 명시적 결정 텍스트
- 반영 대상 자료 (Project Knowledge)
- 메모리 후보 (Project Memory / User Memory 후보)
- 사용자 액션 (Result 확정 → Task 완료)

### 5.12 Approval Inbox

Approval Inbox는 사용자의 명시적 확인이 필요한 항목을 모은다.

대상:

- **Task 제안 검토** (Phase / Task / Agent 구성)
- **Result 확정** (Task 완료를 위한 사용자 확인)
- 사용자 답변 요청
- 사용자 전역 메모리 저장 승인
- 프로젝트 자료 덮어쓰기 승인
- 외부 파일 변경 충돌 처리
- 위험한 파일 쓰기 작업 승인
- 템플릿 개선 제안 승인

MVP에서는 다음 항목을 우선한다.

- Task 제안 검토
- Result 확정
- 사용자 전역 메모리 저장 승인
- 편집 중 외부 파일 변경 충돌 처리
- 위험 파일 쓰기 승인

### 5.13 Project Architect Assistant

Project Architect Assistant는 **Task 제안을 위한 의도 수렴과 자연어 수정**을 담당하는 대화형 인터페이스다.

#### 위치

- 우측 Right Panel의 새 tab "Assistant"
- Task Detail의 다른 tab(Detail / Agents / Knowledge / Run / Result / History)과 같은 레이어에 위치
- 검토 화면(S16)이 Main에 표시될 때 함께 보이도록 default open

#### 페르소나

- 단일 페르소나 — "Project Architect"
- Task definition, Agent 구성, 실행 흐름을 짜는 데 특화된 어시스턴트 역할
- 일반 대화봇이 아님 — 제품 컨텍스트(Project / Phase / 현재 Task / 자료)를 기본 인지

#### 동작 흐름

```txt
1. 사용자가 의도를 자연어로 입력
   예: "이 Phase에서 책 주제를 결정하고 싶어요. AI와 직장인 관련."

2. 시스템이 의도를 평가
   - 충분히 명확하면: 즉시 제안 생성 → S16 검토 화면 표시
   - 모호하면: 명확화 질문 1~3개 → 사용자 답변 → 충분해지면 제안

3. 제안이 만들어지면 S16 Proposal Review가 Main에 표시되고,
   Assistant 메시지로 "n개의 자식 Task를 제안했어요. 왼쪽에서 검토하세요."
   + 핵심 요약 1~3줄.

4. 사용자가 자연어 수정 요청
   예: "2번 Task의 조사 Agent에 검색 출처: 메이저 언론사 위주 추가해줘."

5. 시스템이 적용:
   - S16의 해당 카드/항목을 즉시 갱신 (highlight pulse)
   - Assistant 응답에 "적용했어요. ②번 Task 조사 Agent의 추가 지침에 'X' 가
     반영됐어요." 한 줄 요약.

6. 사용자가 [수정 후 확정] 또는 [모두 그대로 받기] 액션 시
   - 초안이 정식 Task로 캔버스 반영
   - Assistant 메시지: "확정했어요. 캔버스에서 확인하세요."
```

#### MVP 제약

- 대화 세션은 **컨테이너(Phase / Task) 단위**로 분리. 한 Task의 Task 제안 요청이 끝나면 해당 세션은 archived.
- 같은 컨테이너에 다시 요청하면 **새 세션으로 시작**한다 (archived된 이전 대화를 이어 가지 않음). 이전 대화 컨텍스트 재개는 R1+.
- 멀티 세션 동시 진행은 MVP 제외 (한 번에 한 컨테이너의 요청).
- 자연어 수정으로 처리 가능한 범위는 S16에서 클릭으로 가능한 모든 편집 + 에이전트 수정 사항 까지. 그 외 동작(예: 캔버스 전체 구조 변경)은 거부 또는 "캔버스에서 직접 해주세요" 응답.
- 일반 채팅(프로젝트 무관 잡담, deep research)은 MVP 범위 외. Assistant는 "Task 제안 처리에 집중되어 있습니다" 정도로 응답.

#### UI 요구

- 채팅 메시지 표시 영역 + 입력 영역
- 사용자 메시지와 시스템 메시지를 시각적으로 구분 (강한 채팅 bubble은 피하고 가벼운 흐름)
- 메시지 안에서 S16 항목을 가리키는 anchor link 가능 (예: "②번 Task" 클릭 시 해당 카드로 scroll/highlight)
- 시스템이 진행 중일 때 inline status (예: "Agent 구성을 검토하는 중...")
- 길어진 대화는 panel 안에서 scroll, 최신 메시지가 하단 고정

### 5.14 에이전트 편집 (Agent Editor)

에이전트 편집 화면은 에이전트의 **원본(versioned) + 수정 사항(add / replace / remove)** 를 확인하고 편집하는 화면이다. S16 카드의 [수정] 또는 S06 Agent Assignment Panel에서 진입한다.

#### 위치

- 우측 drawer 형태. 진입 시 main 컨텍스트(S16 또는 Task Detail)는 그대로 유지.
- 사용자가 검토 또는 작업 흐름을 잃지 않게 한다.

#### 요소

- Base 원본 정보 (System.X@vN) + role summary
- 적용된 수정 사항
  - Add — 추가 지침 / 추가 도구 / 추가 출처 정책 등
  - Replace — 도구 교체 / 출력 형식 교체 등
  - Remove — 제외 항목
- 자식 Task 자동 상속 toggle
- 사용 중인 Task 표시
- 원본 버전 갱신 알림 (있을 때) + [비교 보기]
- 적용 / 취소 actions

#### MVP 제약

- 수정은 **form + 자유 텍스트** 혼합. 사전 정의된 항목 (검색 출처, 도구 ID 등)은 선택지로 제공하고, 자유 텍스트(추가 지침)는 textarea.
- 새 원본을 System Catalog에 등록하는 entry는 placeholder만 둠 (R2).
- 원본 갱신 알림의 [비교 보기]는 R1 — MVP는 알림 표시 + 명시적 "v0.3으로 갱신" 버튼만.

### 5.15 Task 실행 콘솔 (Task Execution Console)

Task 실행 콘솔은 Task 실행의 **내부 동작을 대화형으로 노출**하고, 사용자가 실행 흐름에 능동적으로 개입하는 심화 화면이다 ([03 § 8 S20](../03-wireframe-hifi-prd/screens/S20-task-execution-console.md)). § 5.10 Task Execution View가 **요약 글랜스**라면, 이 콘솔은 같은 실행을 깊게 들여다보는 계층이다. 진입은 **opt-in** — 진입하지 않은 사용자의 기본 경로(캔버스 + 글랜스)는 그대로다.

#### 위치 (포커스 모드)

- Task 실행 또는 "실행 콘솔 열기" 시 **Task 작업공간(§5.6) 안에서** 전체 폭 포커스 모드로 열린다(전역 takeover 아님 — 빵부스러기가 현재 Task를 유지하고 `… ▸ 실행 콘솔` 꼬리를 더한다). 좌측 Sidebar는 유지, **우측은 "실행 중 에이전트 목록"** 으로 전환된다.
- 닫으면 같은 Task 작업공간으로 복귀(빵부스러기 유지). 진입점: Task Detail / Task Execution View의 진입 액션, 또는 실행 시작 시 자동 진입(선택).

#### 조율자 — 실행 진행자

- 실행을 이끄는 대화 상대는 **실행 진행자**다. 각 Agent의 입력과 응답(Result)을 조율해 전체 실행 흐름을 이끈다.
- 제안 단계의 **Project Architect**(§ 5.13)와는 **별도 역할**이다. 사용자 노출 어휘는 [01 §7.9 매핑 표](../01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념)를 단일 출처로 따른다.

#### 두 상태

- **Task 레벨(기본)** = 오케스트레이션 스트림: **에이전트 실행 요청(의뢰) ↔ 완료 응답(에이전트 Result, 한 줄 롤업)**·단계 전환·진행자↔사용자 대화, 그리고 사용자 개입이 필요한 **실시간 허용 요청·명확화 질문**(에이전트 내부에서 발생해도 Task 레벨로 올리고 어느 에이전트인지 귀속 표시). **개별 도구·파일·추론은 여기 노출하지 않는다.**
- **에이전트 드릴인** = 그 에이전트의 내부 스트림: 우측 목록에서 에이전트 선택 → 중앙이 (원본 + 수정 사항 지침, **실행 요청(받은 의뢰)**, 도구 호출, 파일 접근, 추론 요약, 진행 중 입·출력, **완료 응답(에이전트 Result) 전체**)로 전환. 브레드크럼으로 Task 레벨 복귀. 도구·파일·추론은 **이 드릴인에서만** 본다(두 레벨이 내용상 겹치지 않음).

각 에이전트의 한 실행은 **실행 요청 → 완료 응답(에이전트 Result)** 한 쌍을 남긴다. 에이전트 Result는 Task Result와 같은 **1급 시민**([01 §7.6](../01-project-overview/07-core-concepts.md#76-result))이며, 실행 진행자가 이를 조율해 최종 **Task Result**(§ 5.11, S18 확정 대상)를 구성한다. 에이전트 Result의 **개별 확정 게이트는 MVP 제외** — 사용자 확정은 Task Result 한 곳이다.

콘솔은 상세 검토 공간이므로, 요약·롤업을 넘어 **에이전트 Result 전체**(드릴인 하단 — 작업 요약·산출물·자료 변경·결정)와 **Task Result(구성 중)**(우측 레일의 [Task Result] 진입 — 기여 에이전트 Result + 누적 자료 변경)를 모두 콘솔 안에서 **읽기·검토**할 수 있다. 확정은 실행 완료 후 Result View(§ 5.11, S18)에서 한다.

#### 개입 범위 (능동 조율형)

- 관전 + 응답(권한 허용/거부, 명확화 답변, Result 확정)에 더해, 하단 입력창에서 **실행 진행자에게 자연어로 지시**해 흐름을 바꿀 수 있다 — 재지시 / 우선순위 변경 / 단계 건너뛰기 / 특정 에이전트에 추가 지침 주입 / 일시정지·재개.
- 지시는 **항상 실행 진행자를 통해** 반영된다. 개별 에이전트와의 직접 turn-by-turn 채팅은 MVP 제외.
- 완료 시 Result View(§ 5.11)로 전환한다.

#### MVP 제약

- 콘솔이 노출하는 것은 **curated 이벤트**(사람이 읽는 도구/파일/허용/추론 요약)다. raw model message·임베딩/검색 debug·DAG raw 구조 등 저수준 로그는 고급 실행 로그([§ 8.4](./08-task-execution-policy.md#84-execution-visibility), R2)로 분리한다.
- 단일 활성 Execution Loop 전제([§ 8.6](./08-task-execution-policy.md#86-실행-동시성과-쓰기-권한))를 따르므로, 콘솔도 한 번에 하나의 실행을 다룬다.

