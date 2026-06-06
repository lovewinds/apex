> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S02. Project Create / Template Select

### Purpose

새 개인 프로젝트를 만들고 프로젝트 유형 템플릿을 선택한다.

### Primary Content

- Project name
- Project goal
- Template selector
- Template preview (Phase 구성 포함)
- Initial knowledge/files
- Local storage indication

### Wireframe Requirements

- full-page setup 또는 large modal 모두 가능하다.
- MVP high-fidelity에서는 large modal보다 dedicated setup screen이 적합하다. 템플릿 preview와 생성 결과를 충분히 보여줘야 하기 때문이다.
- 좌측에는 템플릿 목록, 우측에는 선택 템플릿의 preview를 둔다.
- 사용자가 선택 전후로 기본 자료 구조, **Phase 구성과 Phase별 초기 Task**, 기본 Agent를 볼 수 있어야 한다.

### Fields

- 프로젝트 이름
- 프로젝트 목표
- 프로젝트 유형 템플릿
- 초기 자료 첨부 또는 생성할 기본 자료 선택
- 프로젝트 폴더 위치

### Template Preview

템플릿 preview는 다음 정보를 보여준다.

- 적합한 사용 사례
- 기본 자료 구조
- **기본 Phase 구성 (선형 stepper로 표시)**
- 각 Phase의 초기 Task 예
- 기본 Agent 목록 (System.X@vN 명시)
- 대표 산출물

### High-Fidelity Requirements

- 템플릿 카드 3개가 동등한 레벨로 보여야 한다.
- 선택된 템플릿은 명확하지만 과도하게 장식적이지 않아야 한다.
- Phase 구성은 compact stepper로 표현한다.
- local-first 메시지는 짧게 표시한다.

Example copy:

```txt
이 프로젝트의 자료와 실행 이력은 기본적으로 이 기기에 저장됩니다.
```

