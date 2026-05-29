> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S08. Knowledge View

### Purpose

프로젝트 유형별 구조화된 자료를 조회하고 Task / Result와의 연결을 확인한다.

### Primary Content

- Knowledge tree
- Knowledge type filters
- Selected knowledge content
- Related Tasks
- Related Task Executions / Results (Last update가 어느 Result에서 왔는지)
- Related artifacts
- Last updated (Result 참조)
- File sync state
- Edit action

### Wireframe Requirements

- 좌측 또는 상단에 자료 트리/필터를 둔다.
- 중앙은 선택한 자료의 읽기/편집 영역이다.
- 우측 또는 하단에는 related Task / Execution / Result / artifact / source metadata를 둔다.
- 프로젝트 유형별로 자료 구조가 다르게 보여야 한다.

### Project-specific Structures

도서 출판:

```txt
도서 개요
독자와 기획 의도
전체 도서 구성
챕터
  1장
  2장
비평 메모
퇴고 이력
출판 준비
```

소설 쓰기:

```txt
작품 기획
세계관
인물
플롯
장면
문체 가이드
수정 메모
```

개인 코딩 프로젝트:

```txt
프로젝트 개요
요구사항
기술 결정
마일스톤
구현 점검
리뷰
디버깅
릴리스 노트
```

### High-Fidelity Requirements

- 파일 탐색기처럼만 보이면 안 된다. 자료 유형과 작업 맥락이 같이 보여야 한다.
- 각 자료에 최근 갱신을 만든 Task Execution/Result 링크가 함께 표시된다.
- 외부 파일 변경 상태는 자료 row 또는 detail header에 표시한다.
- 편집 모드는 명확히 구분한다.
- 앱 내부 편집을 기본으로 하되 외부 파일 직접 편집을 권장하는 문구는 넣지 않는다.

