> 상위 문서: [02. 제품 정의와 정보 구조](../02-product-definition.md)

## 8. Task Execution Policy

### 8.1 Task State

Task는 다음 상태를 가진다.

```txt
not_started
proposal_pending     # Task 제안 검토 대기
ready
running
waiting_user_input
waiting_approval     # Result 확정 또는 자료 반영 승인 대기
blocked
completed
archived
```

상태 설명:

- `not_started`: 아직 실행 조건이 준비되지 않음
- `proposal_pending`: 시스템이 Task 제안으로 만든 Task 정의/Agent 구성이 사용자 승인 대기 중
- `ready`: 실행 가능
- `running`: Task 실행 중
- `waiting_user_input`: 사용자의 답변이 필요함
- `waiting_approval`: Result 확정 또는 자료 반영 승인 대기
- `blocked`: 필요한 자료나 결정이 없어 진행 불가
- `completed`: Result 확정 완료
- `archived`: 현재 흐름에서 제외됨

### 8.2 Task 제안 Lifecycle (내부 메커니즘: Container Loop)

> 이 절은 내부 구현 흐름을 다룬다. 사용자 노출 어휘는 [01 §7.9 매핑 표](../01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념)를 따른다.

Container Loop은 컨테이너 단위에서 동작한다. MVP의 주 진입점은 **Task 컨테이너 모드(자식 Task 제안)**이며, Project 자유 시작 시 Phase 후보 제안은 R1, Phase 안의 Task 후보 제안은 MVP 제외(Phase는 단순 form).

#### 인터페이스 모델 (D안 — 대화 + 검토 화면 혼합)

```txt
1. [Assistant] 사용자가 컨테이너의 의도를 자연어로 입력
   - 우측 Project Architect Assistant tab에서 대화 시작
   - 예: "이 Task에서 책 주제를 결정하고 싶어요. AI와 직장인 관련."

2. [Assistant] 시스템이 명확화 질문 (필요한 경우만)
   - 충분히 명확하면 바로 3단계로 넘어감
   - 모호하면 1~3개 질문 → 사용자 답변

3. [Container Loop] 산출
   - 하위 노드 후보 (Task)
   - 각 Task의 Agent Instance 후보 (원본 + 제안 수정 사항)
   - 각 Task의 Agent 실행 흐름 (DAG)

4. [Main → S16] Proposal Review 화면이 Main에 표시됨
   - 카드 list로 제안 표시 (compact 모드)
   - 카드 단위 [수정] / [제외], 화면 단위 [모두 그대로 받기] / [수정 후 확정] / [다시 제안 요청] / [전부 거부]
   - 우측 Assistant 메시지: "n개의 자식 Task를 제안했어요. 왼쪽에서 검토하세요." + 1~3줄 요약

5. [수정 — 두 경로]
   a. 카드 [수정] 클릭 → 카드 inline 확장 (form 모드)
      - 이름·목표·Agent 추가/제거/순서·실행 흐름·입출력 자료 연결을 같은 자리에서 편집
      - Agent Instance 수정은 카드 안의 [수정] → S17 drawer
   b. Assistant tab에 자연어 수정 요청
      - 시스템이 적용 → S16 해당 항목 즉시 갱신 (highlight pulse) + Assistant 응답에 변경 요약

6. [확정]
   - 사용자가 [수정 후 확정] 또는 [모두 그대로 받기] 클릭
   - proposal → 정식 Task / Agent Instance로 캔버스에 반영
   - Assistant 메시지: "확정했어요. 캔버스에서 확인하세요."
```

#### 데이터 상태

- 제안은 사용자 승인 전에는 데이터로 확정되지 않는다 (proposal 상태로 별도 보관).
- 캔버스에는 "초안" 톤(dashed border)으로 표시.
- 확정 시점에 정식 Task로 전환되고, 캔버스 톤도 정식으로 바뀐다.

#### 명확화 질문 트리거

"즉시 제안"과 "명확화 질문" 사이의 분기(위 2단계)는 **흐름을 막는 결정이 아니다.** 시스템이 질문을 생략하고 곧장 제안을 내놓아도, 사용자는 S16 수정과 Assistant 자연어 수정으로 결과를 수렴시킬 수 있기 때문이다. 따라서 트리거 임계값은 정확도보다 UX 품질의 문제이며, MVP는 단순 휴리스틱으로 시작한다.

- 의도 입력에서 **도메인 / 기술 / 제약 중 둘 이상이 비어 있으면** 명확화 질문 1~3개를 던진다. 그 외에는 즉시 제안.
- 임계값 정교화는 후속 튜닝 과제로 둔다([§ 15](../02-product-definition.md#15-열린-질문)).

### 8.3 Task 실행 Lifecycle (내부 메커니즘: Execution Loop)

> 이 절은 내부 실행 메커니즘과 정책을 다룬다. 사용자 노출 어휘는 [01 §7.9 매핑 표](../01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념)를 따른다.

Execution Loop은 확정된 Task에서 동작한다.

```txt
1. 사용자가 Task를 실행 시작한다.
2. 앱이 입력 자료, 에이전트, 에이전트 실행 흐름을 확인한다.
3. 부족한 자료나 질문이 있으면 사용자에게 요청한다.
4. Task Execution 인스턴스가 생성된다.
5. DAG에 따라 Agent들이 실행된다.
6. 산출물 후보(Result 후보)가 생성된다.
7. 사용자가 Result를 검토하고 확정한다 (필요한 경우 항목별 승인).
8. 프로젝트 자료와 메모리가 업데이트된다.
9. Task가 completed 상태로 전환된다.
```

#### 오케스트레이션과 능동 조율

Execution Loop의 진행은 **실행 진행자**(내부: Execution Conductor)가 오케스트레이션한다 — 각 Agent에 **실행을 요청**하고 그 **완료 응답(에이전트 Result)** 을 조율해 위 흐름을 이끈다. 이는 제안 단계의 Project Architect(Container Loop 페르소나, [§ 5.13](./05-screens.md#513-project-architect-assistant))와 **별도 역할**이다.

각 에이전트의 1회 실행은 **실행 요청 → 완료 응답(에이전트 Result)** 한 쌍을 **1급 기록**으로 남긴다([01 §7.6](../01-project-overview/07-core-concepts.md#76-result)). 실행 진행자가 이 에이전트 Result들을 조율해 **Task Result**([§ 5.11](./05-screens.md#511-result-view))를 구성한다. **사용자 확정 게이트는 Task Result 한 곳**이며, 개별 에이전트 Result의 확정은 단일 활성 실행·단일 확정 원칙([§ 8.6](#86-실행-동시성과-쓰기-권한))과 같은 선상에서 **MVP 제외**다.

고급 사용자는 Task 실행 콘솔([§ 5.15](./05-screens.md#515-task-실행-콘솔-task-execution-console))에서 이 진행을 대화형으로 보며 **능동적으로 조율**할 수 있다 — 관전·응답(권한 허용/거부, 명확화 답변, Result 확정)을 넘어, 실행 진행자에게 자연어로 재지시·우선순위 변경·단계 건너뛰기·특정 Agent 지침 주입·일시정지/재개를 지시한다. 모든 지시는 실행 진행자를 통해 반영되며, 개별 Agent와의 직접 채팅은 MVP 제외다. 사용자 노출 어휘는 [01 §7.9 매핑 표](../01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념)를 따른다.

#### 입력 자료 접근

MVP에서 Task는 입력 자료를 사전에 일일이 연결(wiring)하지 않는다. Execution Loop이 실행 중 필요한 Project 자료(소스 트리 + `knowledge/`)에 **직접 접근**하고, 실제로 읽은 파일과 그 버전만 Task Execution의 `used_input_versions`에 기록한다. 따라서 Task Detail의 "입력 자료"는 사전 선언 목록이 아니라 **실행 후 참조한 자료 목록**으로 표시된다. (입력/출력 자료의 명시적 편집은 R1 — [§ 11.2](./11-feature-priority.md#112-r1).) 출력 측은 Result의 자료 변경 changelog([§ 5.11](./05-screens.md#511-result-view))가 담당한다.

### 8.4 Execution Visibility

실행 가시성은 **3계층(layered disclosure)** 으로 둔다. 기본 표면은 조용하게 유지하되, 고급 사용자는 더 깊은 계층으로 opt-in 진입한다.

#### 계층 1 — 요약 글랜스 (Task Execution View, [§ 5.10](./05-screens.md#510-task-execution-view))

기본 경로에서 모든 사용자에게 보여주는 정보. 우측 패널에서 빠르게 확인한다.

- 현재 단계 (에이전트 실행 흐름의 어느 노드)
- 어떤 Agent가 작업 중인지
- 어떤 자료를 사용 중인지 / 어떤 산출물이 생성되는지
- 사용자 확인이 필요한 항목
- 완료 후 업데이트된 자료
- Result의 작업 요약 + 자료 변경 changelog + (선택) 결정

#### 계층 2 — Task 실행 콘솔 (curated, [§ 5.15](./05-screens.md#515-task-실행-콘솔-task-execution-console))

고급 사용자가 opt-in으로 진입하는 **대화형 콘솔**. 내부 동작을 **사람이 읽을 수 있는 curated 이벤트**로 노출하고, 실행 진행자에게 자연어로 조율한다.

콘솔은 **두 레벨**로 분리해 내용 중복을 없앤다.

- **Task 레벨(기본)** — 오케스트레이션: 에이전트 의뢰 ↔ 완료 응답(한 줄 롤업)·단계 전환·진행자↔사용자 대화, 그리고 사용자 개입이 필요한 **실시간 허용 요청·명확화 질문**(귀속 표시로 bubble up).
- **에이전트 드릴인** — 그 에이전트의 내부: 도구 호출·파일 접근·추론 요약·진행 중 입·출력·받은 의뢰·완료 응답(전체). **도구·파일·추론은 드릴인에서만 노출**(Task 레벨엔 없음).

권한 요청(⚠)의 인라인 허용 범위는 R0에서 **2단계**다 — **[허용](이번 1회)** / **[이 Task에서 허용](현재 Task 실행 세션 동안 같은 종류 요청을 재차 묻지 않음)**, 그리고 **[거부]**. 프로젝트·계정 범위의 "항상 허용"은 별도 설정/철회 UI가 필요하므로 R1로 이월한다.

#### 계층 3 — 고급 실행 로그 (raw, [03 § 8 S14](../03-wireframe-hifi-prd/screens/S14-advanced-execution-log.md), R2)

가장 깊은 디버그 계층. 콘솔의 curated 이벤트로도 부족한 저수준 정보.

- raw model messages
- tool call의 raw 인자/응답 detail
- retry detail
- internal planner state
- embedding/search debug data
- DAG raw structure

### 8.5 Phase Completion

Phase 완료는 **사용자 수동 확정**이다.

- 하위 Task가 모두 completed가 되면 Phase는 `in_review`(확정 대기)로 자동 전환되지만, `done`으로는 자동 닫히지 않는다. `in_review`에서 어떤 Task가 다시 실행되거나 새 Task가 추가되면 `active`로 되돌아간다.
- 사용자가 "이 Phase 마무리" 액션을 트리거하면 Phase가 done 상태로 전환된다.
- Phase 완료 시 사용자는 선택적으로 Phase 단위 결과 요약 메모를 남길 수 있다 (R1, MVP에서는 단순 확정 버튼).
- **다음 Phase로의 자동 전환은 없다.** 다음 Phase 진입은 Project Home의 "다음 추천 Task / Phase"([§ 5.4](./05-screens.md#54-project-home))가 안내하고, 사용자가 캔버스에서 직접 이동한다. (자동 advance를 두지 않는 것은 자동 연쇄 실행 금지 — [§ 2.2](./02-mvp-scope.md#22-excluded) — 와 같은 선상이다.)

### 8.6 실행 동시성과 쓰기 권한

MVP는 **한 번에 하나의 Execution Loop만 활성**으로 둔다. 자동 연쇄 실행([§ 2.2](./02-mvp-scope.md#22-excluded))과 멀티 세션 동시 진행([§ 5.13](./05-screens.md#513-project-architect-assistant) MVP 제약)을 제외하는 것과 같은 선상이며, 단일 사용자 local-first 전제에서 동시 실행 충돌을 원천적으로 없앤다. 따라서 MVP에서는 "동일 자료를 여러 Task가 동시에 수정"하는 충돌이 발생하지 않고, 필요한 것은 외부 파일 변경 감지([§ 9.3](./09-knowledge-storage-policy.md#93-file-change-policy))뿐이다.

동시 실행은 R1에서 도입하며, 그때의 쓰기 권한 모델을 다음으로 정의한다 (Reader-Writer Lock 차용).

- Execution Loop은 기본 **읽기 모드**로 동작하고, 여러 Loop이 Project 자료를 동시에 읽을 수 있다.
- 쓰기 도구(파일 생성/수정 등)를 호출하는 시점에 해당 Loop의 권한이 **쓰기로 에스컬레이션**된다. 쓰기는 project-level 단일 배타 권한이다.
- 에스컬레이션은 **suspend-and-enqueue** 방식이다 — 쓰기를 원하는 Loop은 자기 읽기 점유를 양보하고 쓰기 큐에 FIFO로 들어간다. (읽기를 쥔 채 대기하는 hold-and-wait는, 두 Loop이 동시에 쓰기로 올라갈 때 서로의 종료를 기다리는 lock-upgrade 교착을 일으키므로 금지한다.)
- 프로젝트가 quiescent(활성 실행 Loop 없음)해지면 쓰기 큐의 head에 쓰기 권한을 부여한다.
- 쓰기 권한 부여 시, 해당 Loop이 읽었던 입력 자료 버전(`used_input_versions`, § 8.3)을 현재 버전과 대조한다. 달라졌으면 Result를 "재검토 필요"로 표시한다([§ 9.3](./09-knowledge-storage-policy.md#93-file-change-policy)의 변경 경고 재사용). **자동 merge는 하지 않으며**, 사용자가 Result View([§ 5.11](./05-screens.md#511-result-view))에서 판단한다.

### 8.7 실패와 재시도

- Execution Loop이 실패하면 Result 후보를 **failed로 표시**하고, 실제로 발생한 자료 변경은 changelog로 노출한다. 사용자가 Result View([§ 5.11](./05-screens.md#511-result-view))에서 확정 또는 거부를 선택한다.
- **자동 rollback과 자동 재시도는 MVP 범위가 아니다 (R1+).** 코딩 프로젝트는 실행 도중 실제 파일 쓰기(테스트 실행 등)가 필요하므로, 부분 쓰기가 남은 상태의 복구는 R1 이후로 둔다.

### 8.8 실행 흐름 편집 범위 — 상태별

에이전트 실행 흐름(= DAG, [01 §7.5](../01-project-overview/07-core-concepts.md#75-task))은 **Task 실행 상태에 따라 편집 범위가 달라진다.** 흐름은 Task Detail([§ 5.6](./05-screens.md#56-task-detail))의 실행 흐름이 단일 출처이며, 편집은 그 위에서 한다. 흐름 편집은 **[수정] 버튼으로 편집 모드에 진입한 뒤에만** 활성화된다(편집 모드 밖에서는 읽기 전용).

| 상태 | 편집 범위 | 경로 |
| --- | --- | --- |
| **실행 전** (`ready`/`not_started`) | 전체 순서 편집 — 드래그 재정렬 | S05 실행 흐름에서 직접. 참여 에이전트 추가/제거(집합 변경)는 S06 Agent Assignment, 또는 제안 단계(§8.2)에서 in-place(line 62)·제안 콘솔 S16 |
| **실행 중** (`running`) | **이후(pending) 단계 순서만** 직접 드래그로 재정렬 | S05 실행 흐름에서 직접 |
| **실행 완료** (`completed`) | 편집 불가 (읽기 전용 이력) | — |

> **순서 vs 집합** — 이 표의 '편집'은 **실행 순서**(흐름)에 한정된다. 참여 에이전트 **집합**(누가 들어오나)의 추가/제거는 흐름이 아니라 **S06 Agent Assignment**([§ 5.7](./05-screens.md#57-agent-assignment--instance-panel))가 소유하며, 그 결과가 흐름의 단계로 반영된다. S05 흐름 편집 모드는 순서 재정렬만 제공한다([01 §7.5](../01-project-overview/07-core-concepts.md#75-task)·§5.6 SoT 분리와 일관).

실행 중 세부 규칙:

- **진행 중(`running`) 단계는 잠금**이다 — 위치를 바꾸려면 먼저 **중단/일시정지**해야 한다(단일 활성 Execution Loop 전제, [§ 8.6](#86-실행-동시성과-쓰기-권한)). 이미 **완료(`completed`)된 단계는 고정**.
- S05 흐름의 직접 드래그 편집은 **앞으로의 순서 재구성**이고, **실시간 개입**(단계 건너뛰기·우선순위 변경·일시정지/재개·특정 Agent 지침 주입)은 [§ 8.3 능동 조율](#오케스트레이션과-능동-조율)의 **실행 진행자**(S20 콘솔)가 맡는다 — 둘은 병행한다. 편집·개입 모두 그 시점의 단일 활성 Execution Loop에 반영된다.
- 자유로운 토폴로지 작도(분기/병렬 신설)는 어느 상태에서도 MVP 제외 — R1+([01 §7.10](../01-project-overview/07-core-concepts.md#710-task-flow-canvas)).
- 확정 게이트는 실행 후 Task Result 한 곳([§ 5.11](./05-screens.md#511-result-view))으로 유지된다.

