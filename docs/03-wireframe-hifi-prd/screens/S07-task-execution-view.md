> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S07. Task Execution View

### Purpose

Task의 1회 실행 인스턴스에서 Agent들이 어떤 단계로 실행 중인지, 어떤 산출물 후보를 만들고 있는지 **빠르게 글랜스**한다.

> 이전 명세의 "Task Execution Session"은 **Task Execution**으로 정정한다.

> **역할 분담**: S07은 우측 패널의 **요약 글랜스**(현재 단계·진행 자료·산출물 후보)다. 내부 동작(도구 사용·파일 접근·실시간 허용 이벤트)을 대화형으로 깊게 보거나 실행 진행자에게 자연어로 조율하려면 [S20 Task 실행 콘솔](./S20-task-execution-console.md)로 진입한다. 가시성 3계층(S07 글랜스 → S20 콘솔 → S14 raw 로그)은 [02 § 8.4](../../02-product-definition/08-task-execution-policy.md#84-execution-visibility) 참고.

### Primary Content

- Execution objective
- Current step (Agent 실행 흐름의 어느 노드)
- Active Agent (Instance)
- Used input knowledge (버전/시각 포함)
- Generated output candidate
- User action request
- Completion report
- Result candidate preview (확정 전)

### Wireframe Requirements

- 실행 화면은 Task Detail 내부의 `Run` tab 또는 중앙 하단 drawer로 표현한다.
- 현재 단계가 가장 잘 보여야 한다.
- 사용 중인 자료와 생성 중인 산출물은 별도 summary row로 보여준다.
- 사용자 승인 또는 답변이 필요하면 해당 위치에서 바로 처리할 수 있어야 한다.
- **[콘솔에서 자세히]** 액션으로 [S20 Task 실행 콘솔](./S20-task-execution-console.md)에 진입할 수 있다.
- 완료 시 S18 Result View로 자연스럽게 전환된다.

### High-Fidelity Requirements

- spinner만 보여주지 않는다.
- 현재 수행 중인 작업을 사람이 이해할 수 있는 문장으로 표시한다.
- 에이전트(원본 + delta 요약)는 보조 metadata로 보여준다.
- 완료 후에는 `생성된 산출물`, `업데이트될 자료`, `메모리 후보`, `남은 질문`을 함께 보여준다.

Example running state:

```txt
"1장 초안 작성" 진행 중
글 작성 에이전트(System.Writer@v0.3)가 전체 구성과 1장 세부 내용을 바탕으로 초안을 만들고 있습니다.

사용 자료:
- 전체 도서 구성 (last modified 2026-05-25)
- 1장 세부 내용 (last modified 2026-05-26)
- 독자와 기획 의도 (last modified 2026-05-20)

Agent 실행 흐름:
  ① 자료 확인 ✓
  ② 초안 작성 ◀ 진행 중
  ③ 비평 검토 (대기)
  ④ 수정안 제안 (대기)
```

