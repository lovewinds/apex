> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S01. Workspace Home

### Purpose

사용자가 앱을 열었을 때 개인 프로젝트 목록, 최근 진행 상황, 처리해야 할 승인 항목을 즉시 확인한다.

### Primary Content

- 좌측 프로젝트 목록
- 중앙 최근 프로젝트 요약
- 진행 중 Task
- Task 제안 검토 대기
- 승인 대기 항목 (Result / Memory / Sync)
- 최근 산출물 / Result
- 파일 sync warning
- 새 프로젝트 생성 진입

### Wireframe Requirements

- 3-column layout을 사용한다.
- 좌측에서 프로젝트를 선택하면 중앙과 우측이 해당 프로젝트로 갱신되는 구조를 보여준다.
- 중앙 상단에는 최근 선택 프로젝트 또는 pinned project summary가 있다. 현재 Phase가 명시되어야 한다.
- 중앙 하단에는 active task, waiting approval(종류별), recent artifact/result group이 있다.
- 승인 대기와 파일 충돌은 빠르게 눈에 띄어야 한다.

### High-Fidelity Requirements

- 실제 생산성 도구처럼 차분한 시각 톤을 사용한다.
- 프로젝트 list item은 작은 상태 badge와 유형 icon을 포함한다.
- 최근 진행 중 Task는 현재 단계와 참여 Agent가 빠르게 읽혀야 한다.
- 제안 검토 대기 항목은 "초안" 톤으로 명확히 구분한다.
- 빈 프로젝트 상태에서는 템플릿 선택으로 바로 이동할 수 있어야 한다.

### Empty State

프로젝트가 없을 때:

- 중앙에는 "새 프로젝트 만들기" primary action
- 바로 선택 가능한 starter template 3개
  - 도서 출판
  - 소설 쓰기
  - 개인 코딩 프로젝트
- 마케팅 문구가 아니라 실제 생성 가능한 템플릿 카드로 보여준다.

