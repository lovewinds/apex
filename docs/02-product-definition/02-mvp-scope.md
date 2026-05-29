> 상위 문서: [02. 제품 정의와 정보 구조](../02-product-definition.md)

## 2. R0 범위

### 2.1 Included

MVP에 포함할 기능:

- 프로젝트 생성, 전환, 상태 조회
- 프로젝트 유형 템플릿 선택
- 도서 출판, 소설 쓰기, 개인 코딩 프로젝트의 starter template 제공
- 템플릿 기반 초기 자료 구조 생성
- 템플릿 기반 초기 Phase 구성 생성
- 템플릿 기반 Phase별 초기 Task 일부 생성
- 템플릿 기반 기본 Agent 구성 (System Catalog에서 default로 복사)
- 캔버스에서 Phase + Task 2단계 조회
- Phase 추가, 삭제, 이름·설명·순서 수정
- Task 추가, 삭제, 이름·설명·순서 수정
- Task 간 단순 의존성 표시
- Task 재귀 (자식 Task 생성, 데이터 모델 무제한 / UI 기본 2단계)
- Task별 에이전트 배정/해제
- 에이전트 delta 편집 (지침 추가, 도구 교체 — 사용자 친화 항목만)
- **"제안 → 승인" UX** (각 컨테이너에서 하위 구조를 Task 제안 / Phase 제안으로 제시, 사용자 승인 후 확정)
- Task 상세 조회 (목표, 입력/출력 자료, Agent 실행 흐름, 실행 이력, Result)
- Task Execution 생성 및 실행 상태 표시
- Task Execution 결과 산출물(Result) 생성·확정·조회
- Result의 작업 요약 + 자료 변경 changelog 표시
- (선택) Result의 명시적 결정 텍스트 기록
- 프로젝트 자료 자동 업데이트 (Result 반영)
- 프로젝트 메모리 자동 업데이트 후보 추출 (Result 기반)
- 사용자 전역 메모리 후보 승인
- 로컬 파일 기반 자료 저장
- 외부 파일 변경 감지
- 편집 중 충돌 가능 상태 표시
- Phase 수동 완료 처리
- 완료 보고

### 2.2 Excluded

MVP에서 제외할 기능:

- 팀 협업
- 실시간 공동 편집
- 복잡한 권한 관리
- 조직 공통 지식 저장소
- 전문 출판 편집 시스템 전체 대체
- IDE 전체 대체
- 사용자가 직접 Agent 내부 system prompt, tool permission, retry policy를 세밀하게 편집하는 기능 (에이전트의 가벼운 delta — 지침 추가, 도구 교체 — 만 허용)
- 사용자가 System Agent Catalog의 새 원본을 직접 생성하는 기능 (R2)
- 완전한 agent marketplace
- 에이전트 생성 페이지의 완성형 UX
- 사용자가 에이전트 실행 흐름을 임의로 그리는 워크플로우 빌더 (Task 내부 실행 흐름은 시스템이 Task 제안 시 생성, 사용자는 조회/대안 요청만)
- Task 제안 산출물을 사용자 승인 없이 자동 확정하는 기능
- 자동 연쇄 실행 (한 Task의 Result가 다음 Task 실행을 자동 트리거)
- 외부 시스템에 대한 자동 write action
- 로컬 Markdown 파일 직접 편집을 주요 UX로 제공하는 기능
- Git, GitHub, 배포 시스템과의 깊은 통합
- 무제한 웹 리서치 또는 deep research 제품화

### 2.3 R0 판단 기준

MVP는 기능 수보다 제품 구조 검증을 우선한다.

반드시 검증해야 하는 질문:

- 템플릿에서 시작하는 방식이 빈 프로젝트보다 빠른가.
- 사용자가 캔버스에서 Phase 단위 흐름과 Task 단위 실행을 자연스럽게 함께 이해하는가.
- Task 제안의 "제안 → 승인" UX가 사용자에게 통제권과 효율을 동시에 주는가.
- 사용자가 Task별 Agent 배정과 에이전트 delta를 직관적으로 다루는가.
- 구조화된 자료가 Agent 실행 품질과 재사용성에 기여하는가.
- Task Execution 후 Result가 자연스럽게 프로젝트 자료와 메모리에 반영되는가.
- 외부 파일 변경이 발생해도 사용자가 상태를 이해할 수 있는가.

