> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S06. Agent Assignment Panel

### Purpose

Task에 참여하는 에이전트를 배정하고, 각 에이전트의 **원본 + 수정 사항**를 확인한다.

> **S06 = 참여 에이전트 집합(SET).** 이 Task에서 *쓸 수 있고 배정된* 에이전트와 각자의 원본+수정·추가/해제·자식 상속을 다룬다. **실행 순서는 S06이 소유하지 않는다** — 실제 실행 시퀀스는 [S05 에이전트 실행 흐름](./S05-task-detail.md)이 단일 출처다(흐름에 등장하는 에이전트는 이 집합의 부분집합).

### Primary Content

- 배정된 에이전트
  - 원본 (System.X@vN)
  - 적용된 수정 요약
- Available agents in System Catalog
- Task 제안 흔적 (시스템 제안으로 배정되었는지)
- Agent role summary
- Template default marker
- Add/remove controls
- Edit 수정 사항 → S17 에이전트 편집으로 진입
- 자식 Task 자동 상속 표시

### Wireframe Requirements

- Task Detail의 `Agents` tab 또는 side drawer로 제공한다.
- 각 에이전트는 "원본 칩 + 수정 요약" 형태로 표시한다.
- 새 Agent 추가는 카탈로그에서 검색/선택하는 작은 picker로 제공한다.
- 사용자는 checkbox, toggle, drag handle, add button 같은 익숙한 컨트롤로 배정한다.
- 새 원본을 카탈로그에 등록하는 entry는 R2 placeholder로 둔다.

### High-Fidelity Requirements

- 에이전트 row는 짧고 명확해야 한다.
  - 1줄: 역할 이름 (원본 카탈로그 ID + 버전)
  - 보조줄: 적용된 수정 요약 (없으면 "변경 없음")
- `템플릿 기본`, `제안에서 배정`, `사용자 추가` 같은 출처 라벨을 작은 chip으로 표시한다.
- 원본 버전 갱신 알림이 있을 때 row에 "v0.3 가능" badge 표시. 클릭 시 비교/적용 UI.
- remove action은 작은 icon button으로 제공하고 tooltip을 둔다.
- 에이전트 row에 **실행 순서 번호(①②③)를 붙이지 않는다** — S06은 멤버십(집합) 표현이다. 순서 저작은 제안 콘솔(S16), 순서 표시는 S05 실행 흐름이 맡는다.
- Agent 내부 prompt 편집으로 사용자를 끌고 가지 않는다.

### Empty State

프로젝트에 배정된 에이전트가 없을 때:

```txt
이 Task에는 아직 Agent가 배정되지 않았습니다.
시스템에 Task 제안을 요청하거나, System Catalog에서 직접 추가할 수 있습니다.

[Task 제안 받기]   [Catalog에서 추가]
```

