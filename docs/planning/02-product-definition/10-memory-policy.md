> 상위 문서: [02. 제품 정의와 정보 구조](../02-product-definition.md)

## 10. Memory Policy

### 10.1 Project Memory

Project Memory는 프로젝트 내부에만 영향을 준다.

자동 저장 가능 항목:

- 프로젝트 목표
- 현재 상태
- 주요 결정 사항 (Result의 명시적 결정 텍스트 포함)
- Phase / Task 진행 상황
- 선택한 템플릿
- 프로젝트별 용어
- 사용자가 명시한 제약
- 완료된 Task 요약 (Result 작업 요약)
- 산출물 요약

자동 저장 시에도 출처(어떤 Task Execution / Result로부터 추출되었는지), 생성 시점, 관련 자료를 기록해야 한다.

### 10.2 User Memory

User Memory는 여러 프로젝트에 영향을 준다.

승인 필요 항목:

- 선호하는 글쓰기 스타일
- 선호하는 소설 문체 또는 장면 구성 방식
- 선호하는 코딩 스타일
- 반복적으로 사용하는 리뷰 기준
- 프로젝트 진행 방식에 대한 개인 규칙
- Agent 응답 형식 선호

예:

```txt
제안된 사용자 메모리:
"사용자는 챕터 초안을 받을 때 먼저 핵심 주장과 독자 기대효과를 요약한 뒤 본문 초안을 받는 것을 선호한다."

근거:
- 개인 에세이 출판 프로젝트의 1장/2장 초안 Task Execution에서 동일한 피드백을 제공함

Actions:
[승인] [이번 프로젝트에만 저장] [거부]
```

### 10.3 Memory Review

MVP에서는 복잡한 memory 정리 정책을 제공하지 않는다.

단, 다음 정보는 저장해야 한다.

- memory id
- scope
- source execution
- source task
- source project
- created at
- updated at
- approval state
- confidence
- related artifacts

향후 오래되거나 충돌하는 memory를 정리하기 위한 기반이다.

