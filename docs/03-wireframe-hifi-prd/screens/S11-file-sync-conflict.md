> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S11. File Sync / Conflict Detail

### Purpose

외부 파일 변경, 재인덱싱, 충돌 가능 상태를 사용자가 이해하고 처리한다.

### Primary Content

- Changed file
- Knowledge item
- Change source
- Last indexed time
- External modified time
- App editing state
- Conflict summary
- Available actions

### Sync States

- 최신 상태
- 재인덱싱 중
- 외부 변경 감지됨
- 충돌 가능
- 재인덱싱 실패

### Wireframe Requirements

- Top Bar 또는 Knowledge View에서 sync warning을 볼 수 있어야 한다.
- 상세는 drawer 또는 Approval Inbox detail로 열 수 있다.
- 충돌 가능 상태에서는 자동 덮어쓰기를 하지 않는다.

### High-Fidelity Requirements

- 경고는 과하게 불안하게 만들지 않는다.
- 사용자가 해야 할 action을 짧게 보여준다.
- diff view가 없더라도 변경 시각, 대상 파일, 관련 자료, 선택지를 보여준다.
- primary actions:
  - 다시 불러오기
  - 현재 편집 유지
  - 비교 후 반영

