> 상위 문서: [02. 제품 정의와 정보 구조](../02-product-definition.md)

## 7. Template and Customization Policy

### 7.1 Template Instance

사용자가 템플릿으로 프로젝트를 만들면 다음 항목이 프로젝트 내부에 복사된다.

- knowledge schema
- initial knowledge files
- phase structure
- phase별 초기 task (일부)
- default agent picks (System Catalog에서 어떤 원본을 default로 가져올지)
- default agent instances (각 task별 초기 Agent Instance — 보통 원본 그대로, 수정 사항은 비어 있음)
- artifact type definitions
- memory policy

이후 사용자의 수정은 해당 프로젝트에만 적용된다.

### 7.2 Customization Level

MVP에서 일반 사용자가 수정할 수 있는 항목:

- Phase 이름·설명·순서·추가·삭제
- Task 이름·설명·순서·추가·삭제
- Task 간 단순 의존성
- Task 재귀 자식 추가
- Task별 참여 에이전트 배정
- 에이전트 수정 사항 (지침 추가, 도구 교체)
- Task별 입력/출력 자료 연결 확인

시스템이 **Task 제안**을 만들 때 사용자는 다음을 선택할 수 있다.

- 그대로 받기
- 항목별 수정
- 거부

MVP 이후로 미루는 항목:

- Agent 원본 (System Catalog) 신규 등록
- Agent 내부 system prompt 직접 편집
- tool permission 세밀 편집
- 세부 실행 조건 편집
- retry policy
- output schema 직접 편집
- 템플릿 버전 배포 관리
- 사용자가 Task 내부 에이전트 실행 흐름을 자유롭게 그리는 builder

### 7.3 Template Improvement

MVP에서는 템플릿 개선 제안을 데이터 구조로는 고려하되, 완성형 편집 UI는 후순위로 둔다.

예:

```txt
사용자가 도서 출판 프로젝트에서 매번 "챕터 초안 작성 후 바로 문체 퇴고를 먼저 하고 비평을 받기"로 순서를 바꾼다.

앱은 향후 다음 제안을 만들 수 있다.

Template improvement proposal:
- 도서 출판 템플릿의 기본 흐름에서 "비평"과 "문체 퇴고" 순서를 조정할지 검토
```

MVP에서는 프로젝트 local customization이 우선이며, 템플릿 자체 변경은 수동 또는 후속 기능으로 둔다.

