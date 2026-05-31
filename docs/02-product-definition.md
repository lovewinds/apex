# 제품 정의와 정보 구조

> 이 문서는 **anchor**입니다. 큰 흐름은 여기서 훑고, 상세는 각 섹션의 세부 문서 링크(`02-product-definition/`)로 진입하세요.

## 1. 제품 정의

이 앱은 개인 프로젝트 단위로 자료, Phase·Task 흐름, Agent 구성, 실행 이력, 산출물을 관리하는 Electron 기반 AI 개인 프로젝트 워크스페이스다.

제품의 핵심은 채팅창이 아니라 개인 프로젝트다. 사용자는 도서 출판, 소설 쓰기, 개인 코딩 프로젝트 같은 장기 프로젝트를 만들고, 프로젝트 유형 템플릿에서 시작해 Phase와 Task 구성을 조정한다. 시스템은 각 Phase/Task 안에서 필요한 하위 Task 후보와 Agent 구성을 **Task 제안**으로 제시하고, 사용자는 이를 승인/수정/거부한다. 각 Task는 **실행**되어 Result(자료 변경 + 작업 요약)를 남긴다.

MVP는 다음 가치를 end-to-end로 보여주는 데 집중한다.

- 프로젝트 유형 템플릿으로 빠르게 시작할 수 있다.
- 도서 출판, 소설 쓰기, 개인 코딩 프로젝트가 같은 제품 구조 안에서 동등하게 표현된다.
- 사용자는 캔버스에서 Phase 단위 흐름과 Task 단위 실행을 함께 본다.
- 시스템이 **Task 제안**으로 Task·Agent 구성을 제안하고 사용자가 승인한다.
- Task **실행** 결과(Result)가 구조화된 프로젝트 자료와 메모리에 반영된다.
- 로컬 파일 변경 가능성을 전제로 자료 인덱싱과 충돌 상태를 관리한다.

MVP의 대표 제품 문장은 다음과 같다.

> 템플릿으로 개인 프로젝트를 시작하고, Phase + Task 캔버스에서 흐름을 조율하며, 시스템이 제안하는 Agent 구성을 사용자가 승인해 실행하고, 그 결과를 프로젝트 지식으로 누적하는 local-first AI 개인 프로젝트 워크스페이스.

### 제품 단계 (Release)

제품은 릴리스 단계(Release)로 정의한다. **R0가 MVP**이며, 이 문서의 상세 스펙(§4–§13)은 R0 정의다. R1·R2는 후속 단계로, 단계별 기능 목록은 §11 로드맵을 따른다.

| Release | 의미 | 비고 |
| --- | --- | --- |
| **R0** | MVP — 제품 구조 검증에 필요한 최소 기능 | 이 문서의 상세 정의 대상 |
| **R1** | 차별화 강화 | §11 로드맵 |
| **R2** | 확장·고급 자동화 기반 | §11 로드맵 |

> **용어 주의**: 여기서 Release(R0/R1/R2)는 **제품 릴리스 단계** 축이다. 프로젝트 내부의 **Phase**(기획 정리·초안·퇴고처럼 한 프로젝트 안의 단계, [01 §7.4](./01-project-overview/07-core-concepts.md#74-phase))와는 다른 개념이다.

## 2. R0 범위

R0(MVP)에 포함(Included)·제외(Excluded)하는 범위와 판단 기준.

→ 자세히: [R0 범위 (§2)](./02-product-definition/02-mvp-scope.md)

## 3. 대표 프로젝트 유형

도서 출판·소설 쓰기·개인 코딩 프로젝트별 자료 구조·Phase·Task·에이전트 구성 예시.

→ 자세히: [대표 프로젝트 유형 (§3)](./02-product-definition/03-representative-projects.md)

## 4. 첫 화면 구조

MVP 첫 화면은 프로젝트 중심 구조로 한다.

좌측은 프로젝트 전환, 중앙은 현재 프로젝트의 Phase + Task 캔버스와 실행 상태, 우측은 선택한 Task 또는 프로젝트 맥락을 보여준다.

```txt
┌───────────────────────────────────────────────────────────────┐
│ Top Bar                                                       │
│ 현재 워크스페이스 / 검색 / 승인 대기 / 설정                   │
├────────────────┬───────────────────────────────┬──────────────┤
│ Left Sidebar   │ Main Workspace                 │ Right Panel  │
│                │                               │              │
│ 프로젝트 목록   │ Project Home / Task Canvas     │ 프로젝트 맥락 │
│ 템플릿 필터     │ (Phase + Task 2단계)           │ Task 상세    │
│ 상태 필터       │                               │ Agent 구성    │
│                │ 진행 중 Task                   │ Result/이력   │
│                │ Task 제안 검토 대기            │              │
│                │ 승인 대기 항목                 │              │
│                │ 최근 산출물                    │              │
└────────────────┴───────────────────────────────┴──────────────┘
```

첫 화면에서 사용자는 다음 행동을 할 수 있어야 한다.

- 새 프로젝트 생성
- 기존 프로젝트 전환
- 프로젝트 템플릿 확인
- 현재 프로젝트의 Phase 흐름 확인
- 진행 중인 Task 확인
- Task 제안 검토 대기 항목 확인
- 사용자 응답 또는 승인 대기 항목 확인
- 최근 산출물(Result) 확인
- 선택한 Task의 에이전트 구성 확인

## 5. 화면별 역할

Top Bar·Sidebar·Project Home·Task Flow Canvas·Task Detail·에이전트 패널·Task 제안 검토·Knowledge·Task 실행 뷰·Result·승인함·Project Architect Assistant·에이전트 편집·Task 실행 콘솔 등 화면별 역할(03의 S01–S20에 대응).

→ 자세히: [화면별 역할 (§5)](./02-product-definition/05-screens.md)

## 6. 정보 구조

워크스페이스·프로젝트·Phase·Task·에이전트·자료·Result·메모리의 정보 구조와 관계.

→ 자세히: [정보 구조 (§6)](./02-product-definition/06-information-architecture.md)

## 7. Template and Customization Policy

Template Instance, 커스터마이즈 레벨, 템플릿 개선 정책.

→ 자세히: [Template/Customization 정책 (§7)](./02-product-definition/07-template-policy.md)

## 8. Task Execution Policy

Task 상태, Task 제안(내부: Container Loop)·실행(내부: Execution Loop) lifecycle, 실행 진행자 오케스트레이션·능동 조율, 실행 가시성 3계층(글랜스→실행 콘솔→raw 로그), Phase 완료, 동시성·쓰기 권한, 실패·재시도 정책.

→ 자세히: [Task Execution 정책 (§8)](./02-product-definition/08-task-execution-policy.md)

## 9. Knowledge and Storage Policy

Canonical Data, 프로젝트 폴더 구조, 파일 변경 정책.

→ 자세히: [Knowledge/Storage 정책 (§9)](./02-product-definition/09-knowledge-storage-policy.md)

## 10. Memory Policy

Project Memory, User Memory, 메모리 검토·승인 정책.

→ 자세히: [Memory 정책 (§10)](./02-product-definition/10-memory-policy.md)

## 11. 기능 로드맵 (R0/R1/R2)

R0(MVP)·R1·R2 기능 로드맵.

→ 자세히: [기능 로드맵 (§11)](./02-product-definition/11-feature-priority.md)

## 12. 주요 사용자 흐름

프로젝트 생성·Task 제안/승인·커스텀·실행·파일 변경 감지·Memory 승인 등 9개 핵심 사용자 흐름.

→ 자세히: [주요 사용자 흐름 (§12)](./02-product-definition/12-user-flows.md)

## 13. UX 원칙

- 첫 화면은 프로젝트 중심이어야 한다.
- 사용자는 채팅 목록보다 프로젝트 목록을 먼저 보아야 한다.
- 사용자는 프로젝트 홈에서 현재 Phase 상태와 다음 할 일을 바로 이해해야 한다.
- 캔버스는 복잡한 workflow builder가 아니라 **Phase + Task** 흐름 지도여야 한다.
- Phase는 큰 흐름의 마디, Task는 실행의 단위로 일관되게 보여야 한다.
- Task 노드에는 참여 에이전트가 명확히 보여야 한다.
- Task 상세에서 에이전트 실행 흐름(내부: DAG)을 친화적으로 시각화하되, "DAG"라는 용어는 노출하지 않는다.
- 일반 사용자에게 agent loop, MCP, tool call, Container Loop, Execution Loop 같은 내부 용어를 전면 노출하지 않는다. 사용자 노출 어휘 매핑은 **[01 §7.9 표](./01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념)**를 단일 출처로 따른다.
- 실행 가시성은 **점진적 노출(layered disclosure)** 로 둔다. 기본 표면은 Task-first·조용함을 유지하되(요약 글랜스), 내부 동작(도구·파일·실시간 허용 이벤트)을 깊게 보거나 실행 중 조율하려는 고급 사용자는 **Task 실행 콘솔(S20)** 로 opt-in 진입한다. 내부를 숨기는 것이 아니라, 원하는 사용자에게 단계적으로 연다. 3계층 정의는 [§ 8.4](./02-product-definition/08-task-execution-policy.md#84-execution-visibility).
- Task 실행을 이끄는 **실행 진행자**는 제안 단계의 "Project Architect"와 **별도 역할**이다. 각 Agent의 입력·응답(Result)을 조율하며, 사용자는 실행 콘솔에서 자연어로 능동 조율한다(개별 Agent 직접 채팅은 MVP 제외).
- Agent는 기술 단위가 아니라 역할 단위로 표현한다. 에이전트의 "원본 + delta"는 사용자에게 가시화한다.
- 시스템이 만든 모든 제안(Task 제안 / Phase 제안)은 항상 **제안(proposal)** 으로 표시되고, 사용자가 **그대로 받기 / 수정 / 거부** 중 선택할 수 있어야 한다. 자동 확정은 금지.
- Task 제안 요청은 **대화(Assistant tab) + 검토 화면(S16)** 의 혼합 인터페이스로 동작한다. "현재 안(current proposal)"의 single source of truth는 항상 S16이며, 대화는 의도 수집과 자연어 수정 채널이다.
- 자연어 수정 요청은 S16에 즉시 반영되고, 변경 항목은 짧은 시각 신호(highlight pulse)와 Assistant 응답의 한 줄 요약으로 사용자에게 통지된다.
- Assistant는 "Project Architect" 단일 페르소나로, 일반 채팅이 아니라 Task 제안 처리에 집중되어 있음을 카피로 명확히 한다.
- 자료는 단순 파일 목록이 아니라 프로젝트 유형별 작업 자료로 보여준다.
- Result는 **작업 요약 + 자료 변경 changelog + (선택) 결정** 으로 표시한다. 한 줄 결과로 줄이지 않는다.
- 산출물과 memory는 항상 source(어떤 Execution / Result)와 연결되어야 한다.
- 자동 저장되는 지식과 승인 필요한 지식을 명확히 구분한다.
- 파일 변경 상태는 숨기지 말고 사용자가 이해할 수 있는 말로 표시한다.
- 앱 내부 편집을 기본으로 하되, 외부 파일 변경 가능성은 정상 상태로 취급한다.
- 템플릿은 시작점이고, 프로젝트별 커스텀은 자연스러워야 한다.

## 14. R0 성공 기준

R0(MVP)가 성공했다고 판단할 수 있는 기준:

- 사용자가 3분 안에 템플릿 기반 새 프로젝트를 만들 수 있다.
- 사용자가 생성된 캔버스에서 Phase 흐름과 Task별 Agent를 설명할 수 있다.
- 사용자가 Task 제안의 "제안 → 승인" UX를 자연스럽게 받아들이고 그대로 받기/수정/거부를 적절히 사용한다.
- 사용자가 Task별 참여 Agent를 확인하고 변경할 수 있다.
- 사용자가 에이전트에 가벼운 delta(지침 추가, 도구 교체)를 적용할 수 있다.
- 사용자가 Task에 재귀 자식 Task를 추가하고 자식 화면으로 진입할 수 있다.
- 사용자가 Task를 실행하고 Result(작업 요약 + 자료 변경 + 선택적 결정)를 확인할 수 있다.
- Task Execution 결과가 연결된 프로젝트 자료에 반영된다.
- 프로젝트 메모리가 Result 기반으로 자동 업데이트된다.
- 사용자 전역 메모리 후보가 승인 대기함에 생성되고, 승인 여부를 선택할 수 있다.
- 외부 파일 변경이 발생했을 때 앱이 자동 재인덱싱 또는 충돌 가능 상태를 표시한다.
- 도서 출판, 소설 쓰기, 개인 코딩 프로젝트가 모두 같은 구조로 동작하되, 자료와 Phase·Agent 구성은 다르게 보인다.
- 사용자가 다음 Task를 시작할 때 이전 Task의 자료와 결정 사항을 다시 설명하지 않아도 된다.

## 15. 열린 질문

현재 남은 주요 열린 질문은 다음과 같다.

- 세 가지 starter template의 초기 완성도를 어느 수준까지 맞출지.
- MVP 데모의 primary scenario를 도서 출판으로 둘지, 개인 코딩 프로젝트로 둘지.
- Container Loop이 한 Task 안에 여러 Agent의 DAG를 어떤 패턴으로 생성하는지 (사전 정의된 패턴 카탈로그 vs 자유 생성).
- Container Loop의 Agent 카탈로그 검색 모델 (키워드 / 임베딩 / 태그).
- Task 재귀 깊이 노출 — UI 기본 2단계 외에 3단계 이상을 어떤 진입 패턴으로 노출할지.
- Result 반영 승인 정책을 모든 자료 업데이트에 적용할지, 주요 자료 덮어쓰기에만 적용할지.
- Result의 changeset 데이터 모델 세부 (operation 종류, diff 표현).
- 파일 충돌 처리 UI에서 diff view를 MVP에 포함할지.
- SQLite를 MVP부터 사용할지, 초기에는 JSON index로 시작할지.
- System Agent Catalog의 초기 sourcing 범위 및 버전 노출 정책.
- 사용자 전역 memory 후보를 언제 제안할지 (매 Execution / Phase 종료 / 사용자 트리거).
- 템플릿 개선 제안을 MVP에서 화면에 노출할지, 데이터 구조만 남길지.
- ~~Container Loop Assistant의 명확화 질문 트리거 기준 — 어떤 의도 모호도에서 질문을 던질지.~~ → **결정**: non-blocking. MVP는 단순 휴리스틱(도메인/기술/제약 중 둘 이상 누락 시 질문, [§ 8.2](./02-product-definition/08-task-execution-policy.md#82-task-제안-lifecycle-내부-메커니즘-container-loop)). 임계값 정교화만 후속 튜닝 과제로 남김.
- ~~Container Loop Assistant 대화 세션의 지속성 — 같은 컨테이너에 재의뢰할 때 이전 대화 컨텍스트를 이어 갈지, 새로 시작할지.~~ → **결정**: MVP는 재의뢰 시 새 세션으로 시작([§ 5.13](./02-product-definition/05-screens.md#513-project-architect-assistant)). 이전 대화 재개는 R1+.
