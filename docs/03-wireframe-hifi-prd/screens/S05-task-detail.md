> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S05. Task Detail

### Purpose

선택한 Task의 목표, **Agent 실행 흐름**, 입력 자료, 출력 자료, 참여 에이전트, 재귀 자식 Task, Task 실행 이력을 확인한다.

### Primary Content

- Task title
- Task objective
- Status
- 배정된 에이전트 (원본 + delta 요약)
- **Agent 실행 흐름** (내부 실행 그래프를 친화적으로 시각화)
- Input knowledge
- Output knowledge
- 현재/최근 Task 실행 기록
- 재귀 자식 Task 목록 (있을 때)
- Recent Result preview
- Approval items
- History

### Wireframe Requirements

- 우측 panel 또는 full detail page로 표현할 수 있다.
- MVP prototype에서는 캔버스 우측 panel이 적합하다.
- 상단에는 Task 제목, 상태, 주요 action(실행 / 제안 받기 / **실행 콘솔 열기**)이 있다. "실행 콘솔 열기"는 중앙을 [S20 Task 실행 콘솔](./S20-task-execution-console.md)로 전환한다.
- 중앙에는 **Agent 실행 흐름**이 친화적 다이어그램으로 표시된다. 기본 선형, 분기/병렬이 있을 때만 분기 표시.
- 하단에는 입력/출력 자료와 최근 Execution / Result preview가 있다.
- 재귀 자식 Task는 별도 섹션에 list로 표시되고, 클릭하면 해당 자식 Task Detail로 전환된다.

### High-Fidelity Requirements

- 기본 표면에서는 "대화"보다 "Task 실행 준비와 상태"가 주인공이어야 한다. 내부 동작(도구·파일·허용 이벤트)을 더 깊게 보거나 실행 중 조율하려는 고급 사용자는 [실행 콘솔(S20)](./S20-task-execution-console.md)로 opt-in 진입한다 (점진적 노출).
- Agent 실행 흐름은 사용자에게 "Agent 실행 흐름" 또는 "단계"로 표시한다. "DAG"라는 용어는 노출하지 않는다.
- 각 step에는 담당 에이전트와 input/output hint를 표시한다.
- delta가 적용된 에이전트는 step에서도 표시된다 (예: "조사 에이전트* — 메이저 언론사 출처").
- 실행 가능 여부가 명확해야 한다.
- 자료 부족, 승인 대기, 충돌 상태는 원인과 action을 함께 보여준다.

### Example Detail

```txt
Task: 주제 선정을 위한 인터뷰
Status: ready

Agents (Instances):
  - 인터뷰 에이전트 (System.Interview@v0.1)
  - 조사 에이전트 (System.Search@v0.2 + delta)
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

