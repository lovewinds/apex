> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S05. Task 작업공간 (Task Detail)

> **내비게이션 모델(2026-06-02 개정).** S05는 더 이상 캔버스 우측의 좁은 패널이 아니라, Flow 지도(S04)에서 Task를 드릴인하면 열리는 **전체폭 Task 작업공간**이다. 상단 빵부스러기(`프로젝트 ▸ Phase N ▸ Task ▸ (자식 Task…)`)가 위치를 표시하고 세그먼트 클릭으로 상위로 복귀한다. 자식 Task로 드릴인하면 빵부스러기가 연장된다(재귀). 실행 콘솔(S20)·제안 검토(S16)는 이 작업공간에 **종속된 하위 모드**로 열린다(빵부스러기가 현재 Task를 유지).

### Purpose

선택한 Task의 목표, **Agent 실행 흐름**, 입력 자료, 출력 자료, 참여 에이전트, 재귀 자식 Task, Task 실행 이력을 확인한다. 하위 탭(Detail/Agents/Knowledge/실행/Result/History)으로 구성된다.

### Primary Content

- Task title
- Task objective
- Status
- 배정된 에이전트 (원본 + 수정 요약)
- **Agent 실행 흐름** (내부 실행 그래프를 친화적으로 시각화)
- Input knowledge
- Output knowledge
- 현재/최근 Task 실행 기록
- 재귀 자식 Task 목록 (있을 때)
- Recent Result preview
- Approval items
- History

### Wireframe Requirements

- **전체폭 작업공간**으로 표현한다. Flow 지도(S04)에서 Task를 드릴인해 진입하며, 상단에 빵부스러기를 둔다.
- 상단에는 빵부스러기, Task 제목, 상태, 주요 action(실행 / 제안 받기 / **실행 콘솔 열기**)이 있다. "실행 콘솔 열기"는 작업공간 안에서 [S20 Task 실행 콘솔](./S20-task-execution-console.md)을 하위 모드로 연다(빵부스러기에 `… ▸ 실행 콘솔` 꼬리 추가, 닫으면 같은 Task로 복귀).
- 본문은 하위 탭으로 나뉜다 — Detail(에이전트 실행 흐름), Agents(배정 에이전트), Knowledge(입력/출력 자료), 실행(Run), Result(S18), History.
- **Agent 실행 흐름**은 친화적 다이어그램으로 표시된다. 기본 선형, 분기/병렬이 있을 때만 분기 표시.
- **S05 실행 흐름이 실행 순서의 단일 출처(SoT)** 다 — 실제로 수행될 예정/완료된 에이전트의 실행 시퀀스(+상태)를 여기서 본다. Primary Content의 "배정된 에이전트" 요약은 [S06 참여 에이전트 집합](./S06-agent-assignment.md)의 **읽기 전용 반영**이며, 배정·수정 편집은 Agents 탭(S06)에서 한다.
- 재귀 자식 Task는 별도 섹션에 list로 표시되고, 클릭하면 그 자식 Task로 **드릴인**(빵부스러기 연장)한다. 상위 Task 링크/빵부스러기 세그먼트로 위로 복귀한다.

### High-Fidelity Requirements

- 기본 표면에서는 "대화"보다 "Task 실행 준비와 상태"가 주인공이어야 한다. 내부 동작(도구·파일·허용 이벤트)을 더 깊게 보거나 실행 중 조율하려는 고급 사용자는 [실행 콘솔(S20)](./S20-task-execution-console.md)로 opt-in 진입한다 (점진적 노출).
- Agent 실행 흐름은 사용자에게 "Agent 실행 흐름" 또는 "단계"로 표시한다. "DAG"라는 용어는 노출하지 않는다.
- 각 step에는 담당 에이전트와 input/output hint를 표시한다.
- 수정 사항이 적용된 에이전트는 step에서도 표시된다 (예: "조사 에이전트* — 메이저 언론사 출처").
- 실행 가능 여부가 명확해야 한다.
- 자료 부족, 승인 대기, 충돌 상태는 원인과 action을 함께 보여준다.

### Example Detail

```txt
Task: 주제 선정을 위한 인터뷰
Status: ready

Agents (Instances):
  - 인터뷰 에이전트 (System.Interview@v0.1)
  - 조사 에이전트 (System.Search@v0.2 + 수정 사항)
      추가: 검색 출처 지침 — 메이저 언론사 위주
  - 검증 에이전트 (System.Verify@v0.1)

Agent 실행 흐름:
  ① 인터뷰 → ② 조사 → ③ 검증 → ④ 결과 정리

Inputs:
  · 프로젝트 목표
  · 기획 의도

Outputs:
  · 주제 후보 정리 메모
  · (선택) 결정: 최종 주제 텍스트

자식 Task:
  · (없음)

최근 Result:
  · (아직 실행되지 않음)
```

