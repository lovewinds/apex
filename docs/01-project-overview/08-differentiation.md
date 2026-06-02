> 상위 문서: [01. 프로젝트 개요](../01-project-overview.md)

## 8. 차별화 전략

### 8.1 Personal Project-first AI

기존 AI 채팅 도구의 중심은 대화 목록이다. 이 앱의 중심은 개인 프로젝트다.

좌측 탐색의 핵심 단위는 프로젝트이며, Phase·Task·Execution은 프로젝트 내부에 속한다. 사용자는 프로젝트를 쉽게 전환하고, 각 프로젝트 안에서 진행 중인 Phase·Task, 사용자 응답 대기 항목, 완료 항목을 확인한다.

### 8.2 Template-based but Customizable

제품은 처음부터 빈 화면을 주지 않는다.

도서 출판, 소설 쓰기, 개인 코딩 프로젝트는 각각 기본 자료 구조, Phase 구성, Agent 구성을 가진 템플릿에서 시작한다. 사용자는 템플릿을 그대로 쓰거나, 프로젝트에 맞게 Phase·Task·Agent 배치를 수정한다.

이 방식은 범용성과 특화성을 동시에 제공한다.

### 8.3 Phase + Task Canvas with Hidden DAG

사용자는 프로젝트 흐름을 캔버스에서 본다.

캔버스는 **Phase의 선형 흐름**과 **Task별 Agent 배정**을 먼저 보여준다. 사용자는 어떤 작업에 어떤 Agent가 참여하는지 빠르게 이해하고, 필요하면 Task를 추가하거나 Agent를 다시 배정한다.

복잡한 내부 실행 구조(Agent 간 DAG)는 캔버스에서 숨기고, Task 상세에서만 친화적으로 보여준다. 사용자가 실제로 조정해야 하는 프로젝트 흐름을 중심으로 본다. 다만 "숨김"은 완전 은폐가 아니라 **단계적 노출(layered disclosure)**이다 — 기본은 글랜스 요약이고, 원하는 사용자는 실행 콘솔(S20)에서 curated 이벤트로 더 펼쳐 보며 능동적으로 조율할 수 있다(저수준 raw 로그는 R2 S14).

### 8.4 Structured Knowledge Schema

자료는 단순 파일 목록이 아니다.

프로젝트 유형별로 의미 있는 자료 단위를 정의하고, 각 Task가 이 자료를 입력과 출력으로 사용한다. Result는 어떤 자료가 어떻게 바뀌었는지 명시적 changelog로 남는다. 이 구조 덕분에 Agent는 매번 배경 설명을 새로 받지 않고, 현재 프로젝트의 실제 자료를 근거로 작업할 수 있다.

### 8.5 Inherit-then-Customize Agent

Agent는 앱 전체에 고정된 도구가 아니라, 시스템 카탈로그의 원본을 상속받아 Task 안에서 가볍게 커스텀되는 참여자다.

- System Agent Catalog는 versioned 원본을 제공한다.
- Task에 배정되는 것은 Agent Instance이며, 원본 + 수정 사항(추가/교체/제거) 구조다.
- 같은 "검색 에이전트"라도 Task A에서는 블로그 위주로, Task B에서는 메이저 언론사 위주로 다르게 동작할 수 있다.
- 자식 Task는 부모 Instance를 자동 상속한다.
- 원본 버전은 잠금되어 과거 실행의 재현성을 보장한다.

사용자에게는 "원본 + 어떤 부분을 바꿨는지"가 가시화되어, AI 동작의 변화 이유가 데이터 자체에서 읽힌다.

### 8.6 Proposal-then-Approve Agentic Loop

시스템이 Phase/Task 구성, Agent 선택, Agent 실행 흐름(DAG)을 자동으로 짜되, 그 결과는 항상 **제안(proposal)** 으로 사용자에게 노출된다.

- 사용자는 제안을 그대로 받기 / 수정 / 거부 중 선택한다.
- 자동 확정 / 자동 연쇄 실행은 MVP 제외.
- 사용자 통제권을 잃지 않으면서도 시스템의 계획 능력을 활용할 수 있다.

### 8.7 Local-first Workspace

Electron desktop app의 장점을 살려 로컬 파일 접근과 개인 PC 기반 저장을 우선한다.

사용자의 개인 프로젝트 자료는 민감하고 장기적으로 보존되어야 한다. 따라서 초기 제품은 개인 로컬 중심으로 설계한다. 다만 향후 동기화, 백업, 공유 워크스페이스로 확장할 수 있도록 project storage, memory store, source index, agent catalog, workflow registry를 추상화한다.

