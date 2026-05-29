> 상위 문서: [03. Wireframe & High-Fidelity PRD](../03-wireframe-hifi-prd.md)

## 5. 사용자와 노출 수준

### 5.1 General User

일반 사용자는 프로젝트, 템플릿, Phase, Task, 에이전트 배정, 자료 업데이트 중심으로 앱을 사용한다.

볼 수 있는 것:

- 프로젝트 목록
- 프로젝트 생성과 템플릿 선택
- 프로젝트 홈 (Phase 단위 상태 포함)
- Phase + Task 캔버스
- Task 상세 + Agent 실행 흐름 (친화적 시각화)
- 에이전트 배정 패널 (원본 + delta)
- 구조화된 프로젝트 자료
- Task 제안 검토 화면
- Task Execution 진행 상태
- Result 산출물 + 자료 변경 changelog + (선택) 결정
- 승인 대기 항목 (제안 / Result / Memory 등)
- 파일 동기화 상태
- 프로젝트 메모리
- 승인된 사용자 메모리

숨겨야 하는 것:

- raw model messages
- Agent 내부 system prompt 원문
- reasoning trace에 가까운 내부 로그
- tool call payload
- MCP 세부 설정
- retry policy
- output schema 직접 편집 UI
- 내부 용어 ("Container Loop", "Execution Loop", "DAG", "Agent Catalog ID" 등) — 사용자 노출 어휘 매핑은 [01 §7.9 표](../01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념) 참조

### 5.2 Advanced User

고급 사용자는 실행 근거와 설정을 더 깊게 볼 수 있다.

추가로 볼 수 있는 것:

- DAG raw structure
- 에이전트의 base catalog id + version
- step input/output refs
- 사용된 source id
- tool call summary
- 파일 접근 이력
- search/index debug summary
- Agent role 설정 요약
- workflow version
- Task 제안 reasoning summary (제안의 근거 요약)

MVP에서는 advanced view를 주요 화면의 접힌 drawer 또는 secondary tab으로만 둔다.

