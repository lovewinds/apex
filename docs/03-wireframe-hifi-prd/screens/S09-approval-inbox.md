> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S09. Approval Inbox

### Purpose

사용자가 답변하거나 승인해야 하는 항목을 한곳에서 처리한다.

### Primary Content

- Approval list
- Approval type
- Risk or impact level
- Proposed action
- Reason
- Source refs (Execution / Result / Task)
- Alternatives
- Action buttons

### Approval Types

- **Task 제안 검토** (Phase / Task / Agent 구성)
- **Result 확정** (Task 완료를 위한 사용자 확인)
- 사용자 답변 요청
- 사용자 전역 메모리 저장
- 프로젝트 자료 반영
- 프로젝트 자료 덮어쓰기
- 외부 파일 변경 충돌 처리
- 위험한 파일 쓰기 작업
- 템플릿 개선 제안

### Wireframe Requirements

- 승인 항목은 list/detail 구조가 적합하다.
- 좌측 list, 우측 detail 또는 modal detail을 사용할 수 있다.
- detail에는 proposed action, reason, source refs, alternatives가 있어야 한다.
- 항목별 영향 범위가 명확해야 한다.
- Task 제안 항목은 detail에서 S16 Proposal Review로 진입하거나 inline에서 가벼운 승인이 가능해야 한다.
- Result 확정 항목은 detail에서 S18 Result View로 진입한다.

### High-Fidelity Requirements

- 승인 버튼은 명확해야 한다.
- 위험도가 높은 action은 색상과 문구로 구분한다.
- "승인", "이번 프로젝트에만 저장", "거부", "수정 후 승인" 같은 대안을 표시한다.
- memory 저장 승인 항목은 실제 저장될 문장을 그대로 보여줘야 한다.
- 파일 충돌 항목은 어떤 파일이 언제 바뀌었고 앱의 편집 상태와 어떻게 충돌하는지 보여줘야 한다.

Example memory approval:

```txt
사용자 메모리로 저장할까요?

"사용자는 챕터 초안을 받을 때 핵심 주장과 독자 기대효과를 먼저 요약받는 것을 선호합니다."

근거:
개인 에세이 출판 프로젝트의 1장/2장 초안 Task Execution에서 동일한 피드백을 제공했습니다.

[승인] [이번 프로젝트에만 저장] [거부]
```

