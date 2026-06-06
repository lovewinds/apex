> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S13. Memory Ledger

### Purpose

Project Memory와 User Memory를 확인하고 출처를 추적한다.

### Primary Content

- Project memory
- User memory proposals
- Approved user memory
- Memory source refs (Execution / Result / Task)
- Confidence
- Status
- Related Tasks / artifacts

### Wireframe Requirements

- memory는 단순 노트가 아니라 출처와 상태가 있는 ledger처럼 보여야 한다.
- scope별 tab이 필요하다.
  - Project
  - User
- 각 memory entry는 source execution, source task, updated time을 표시한다.

### High-Fidelity Requirements

- 자동 저장된 Project Memory와 승인된 User Memory를 label로 구분한다.
- 오래된 memory나 superseded memory는 낮은 강조도로 표시한다.
- "왜 저장되었는지"를 확인할 수 있는 source link를 제공한다 (해당 Result로 점프).

