> 상위 문서: [02. 제품 정의와 정보 구조](../02-product-definition.md)

## 11. 기능 로드맵 (R0/R1/R2)

### 11.1 R0

R0 기능은 MVP 데모와 검증에 반드시 필요하다.

- 프로젝트 생성/전환
- 템플릿 선택
- 세 가지 starter template 제공
- 템플릿 기반 초기 자료/Phase/Task/Agent 구성 생성
- 프로젝트 홈
- Phase + Task 캔버스 조회
- **Phase 단순 form 기반 추가/삭제/이름·순서 수정** (Task 제안 미사용)
- Task 두 진입점: **(a) 직접 추가 form** / **(b) Task 제안 받기**
- Task 추가/삭제/이름·순서 수정
- Task 재귀 자식 추가/진입 (UI 2단계)
- Task별 에이전트 배정 (dropdown picker)
- 에이전트 delta 편집 (지침 추가, 도구 교체) — S17 에이전트 편집 drawer
- **"제안 → 승인" UX (Task 제안, D안 — 대화 + 검토 화면 혼합)**
  - 우측 Project Architect Assistant tab (대화로 의도 수렴 + 자연어 수정)
  - Main S16 Proposal Review (카드 list + inline 확장 수정)
- S16 카드 inline 편집 (이름·목표·Agent·순서·입출력 자료)
- 자연어 수정 → S16 자동 갱신 (highlight pulse)
- Task 상세 조회 + Agent 실행 흐름 친화적 시각화
- Task Execution 생성/실행 상태 표시 (요약 글랜스)
- **Task 실행 콘솔 (S20) — 대화형 실행 노출 + 능동 조율 (고급 사용자 opt-in)**
  - 실행 진행자가 이끄는 이벤트 스트림 (도구 사용·파일 접근·실시간 허용 요청·단계 전환)
  - 실행 진행자에게 자연어 지시 (재지시·우선순위·단계 스킵·특정 Agent 지침 주입)
  - 우측 실행 중 에이전트 목록 + 에이전트 드릴인 (개별 작업 스트림)
- Result 생성 + 작업 요약 + 자료 변경 changelog + (선택) 결정
- Result 확정 → Task 완료
- 프로젝트 자료 자동 업데이트
- 프로젝트 메모리 자동 업데이트 후보 (Result 기반)
- 사용자 메모리 후보 승인
- 로컬 파일 변경 감지
- 자동 재인덱싱 상태 표시
- 충돌 가능 상태 표시
- Phase 수동 완료
- 완료 보고

### 11.2 R1

R1 기능은 제품 차별화를 강화한다.

- Task 간 분기 의존성
- Task 안 Agent 실행 흐름의 분기/병렬 표현
- Task별 입력/출력 자료 편집
- 산출물 version 관리
- 프로젝트 자료 검색
- 에이전트 카탈로그 둘러보기 화면 (역할 설명·예시 포함)
- 에이전트 원본 갱신 비교/적용 UI
- 자식 Task에 자동 상속된 에이전트 명시적 가시화
- Project 자유 시작 시 Phase 제안 (R0는 템플릿 기반만)
- 템플릿 개선 제안
- 사용자 전역 memory 관리 화면
- 고급 실행 로그 raw 계층 일부 제한 공개 (curated 실행 콘솔은 R0 S20, raw 전체 로그는 R2 S14 — [§ 8.4](./08-task-execution-policy.md#84-execution-visibility) 3계층)
- 프로젝트별 스타일/규칙 관리 (Project Default Agent Layer)
- 외부 자료 링크 관리
- Phase 단위 결과 요약 메모

### 11.3 R2

R2 기능은 확장성과 고급 자동화를 위한 기반이다.

- System Agent Catalog 원본 신규 등록 (사용자 제작 에이전트)
- Agent Catalog 관리 화면
- Agent marketplace
- custom tool permission 편집
- Agent 내부 prompt 직접 편집
- 복잡한 workflow builder (사용자가 임의 DAG 편집)
- 임의 DAG 편집
- 자동 연쇄 실행 정책
- Git/GitHub 연동
- IDE 연동
- 출판 플랫폼 연동
- cloud sync
- 팀 공유 프로젝트
- 조직 공통 지식 저장소

