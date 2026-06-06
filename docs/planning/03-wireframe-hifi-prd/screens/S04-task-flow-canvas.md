> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S04. Flow — Phase + Task 지도

> **내비게이션 모델(2026-06-02 개정).** Flow는 프로젝트 내부 탭 중 하나이며 **Phase+Task 지도 전용**이다(이름: "Flow", 구 "Canvas"). 여기서는 우측 Task 상세 패널을 **두지 않는다** — Task 카드를 클릭하면 그 Task **안으로 드릴인**해 전체폭 **Task 작업공간(S05)** 으로 전환되고, 상단 빵부스러기(`프로젝트 ▸ Phase N ▸ Task`)가 위치를 표시한다. 이로써 "프로젝트 지도를 본다 / 한 Task 안에 들어가 있다" 두 상태로 단순화된다.

### Purpose

프로젝트의 **Phase 단위 흐름**과 각 Phase 안의 **Task·참여 Agent** 구성을 한눈에 보고 구조를 수정하는 **지도(map)** 다. 깊은 작업(상세·실행·결과)은 Task 드릴인 후 작업공간(S05)에서 한다.

### Primary Content

- Phase nodes (1차 시각 단위)
- Phase 간 선형 연결
- Phase 안의 Task nodes (펼침/접힘)
- Task status
- 배정된 에이전트 chips (원본 + 수정 사항 hint)
- Task 간 단순 의존성 표시
- 재귀 자식 Task 카운트 표시
- 입력/출력 자료 indicator
- Approval / Task 제안 / Sync warning markers
- Canvas toolbar

### Wireframe Requirements

- **전체폭 지도**로 구성한다. 우측 상세 패널은 두지 않는다 — Task 선택은 작업공간(S05) 드릴인으로 처리한다.
- **Phase 노드**는 캔버스 상단에서 하단으로 선형 배치된다. Phase 헤더에 이름·상태·펼침 버튼·진척 표시.
- Phase를 펼치면 내부에 Task 노드들이 카드로 표시된다.
- Task 노드는 이름, 상태, 참여 에이전트 chip, 주요 자료 수를 포함한다.
- 재귀 자식 Task가 있을 때 노드에 child count badge ("+N children" 또는 작은 트리 아이콘)를 표시한다. 클릭 시 자식 Task 탐색으로 진입.
- 연결선은 Phase 간 선형 + Task 간 단순 의존성 정도만 표시. 복잡한 실행 흐름은 캔버스에서 노출하지 않는다.
- 캔버스 상단 toolbar에는 보기 전환, zoom, fit, add Phase, add Task, layout action을 둔다.
- 캔버스 하단 또는 좌상단에 legend를 둘 수 있다.

### MVP Canvas Interaction

- Phase 선택 / 펼침 / 접힘
- **Phase 추가 = 단순 form** (이름·설명·위치). Task 제안 미사용.
- Phase 삭제 / 이름·설명 수정 / 순서 변경
- Phase 수동 완료 확정
- **Task 선택 = 드릴인** — Task 카드 클릭 시 그 Task 작업공간(S05)으로 진입(빵부스러기로 위치 표시·복귀)
- **Task 추가 = 두 진입점**
  - **(a) 직접 추가** — 단순 form (이름·설명·Agent 직접 선택)
  - **(b) Task 제안 받기** — Project Architect Assistant → S16
- Task 삭제 / 이름·설명 수정 / 순서 변경
- Task 간 단순 의존성 추가/제거
- Task별 에이전트 배정 (직접 picker 또는 Task 제안 활용)
- 재귀 자식 Task 진입
- 입력/출력 자료 연결 확인

### Phase Add Form

Phase 추가는 작은 inline form 또는 modal로 처리한다.

- 이름 (required)
- 설명 (선택)
- 삽입 위치 (앞 / 뒤 또는 drag로 배치 후 확정)
- [추가] / [취소]

Phase 자체는 Task 제안을 요청하지 않는다 — Phase 안의 Task에서 Task 제안을 요청하는 것이 MVP의 기본 경로.

### Task 제안 트리거 (Task 단위)

- Task 노드 또는 Task Detail의 [+ Task 제안 받기] 액션이 진입점이다.
- 빈 Phase에서 "Task 추가" 메뉴를 열면 두 옵션 — [+ 직접 Task 추가] / [+ Task 제안 받기] — 가 표시된다.
- [+ Task 제안 받기] 클릭 시:
  1. 해당 컨테이너(Phase)에 **종속된 제안 검토 모드**로 전환된다 — S16 Proposal Review(좌) + S19 Architect Assistant(우) 2열. 빵부스러기는 `프로젝트 ▸ Phase N ▸ 제안 검토`.
  2. 제안 대기 Task는 "제안 대기 중"(dashed border) 상태로 표시.
- 확정 시 정식 Task(또는 자식 Task들)로 반영되고 제안 모드를 빠져나와 요청한 자리(Flow 지도)로 복귀한다.

### High-Fidelity Requirements

- Phase 노드는 캔버스 폭에 맞춰 자연스럽게 확장된다 (펼침 상태).
- Task 노드는 220-280px 너비를 기준으로 안정적인 크기를 가진다.
- 에이전트 chip은 2-3개까지 직접 표시하고 초과분은 `+N`으로 표시한다. 수정 사항이 있는 Instance는 chip에 작은 마커(점 또는 "수정됨" 표시).
- 상태는 색상과 텍스트/아이콘을 함께 사용한다.
- 선택된 노드는 border, background, focus ring으로 명확히 구분한다.
- running Task는 subtle progress indicator를 포함한다.
- waiting approval Task는 action이 필요하다는 것을 badge로 표시한다.
- 제안 대기 Phase/Task는 dashed border 또는 "초안" 톤으로 표시한다.
- 파일 충돌이 있는 Task는 sync warning marker를 표시한다.

### Phase Node Example

```txt
┌─────────────────────────────────────────────────────────────┐
│ ▼ Phase 1: 기획 정리                              진행 중   │
│   Task 2/4 완료 · 제안 대기 1 · 승인 대기 0                  │
│                                                             │
│   ┌───────────────────┐ ┌───────────────────┐               │
│   │ 주제 선정         │ │ 글의 흐름 정하기  │               │
│   │ ready             │ │ proposal_pending  │               │
│   │ [인터뷰] [조사*]  │ │ —                 │               │
│   │ children +3       │ │                   │               │
│   └───────────────────┘ └───────────────────┘               │
└─────────────────────────────────────────────────────────────┘
```

`*` 는 에이전트에 수정 사항이 있음을 의미한다.

