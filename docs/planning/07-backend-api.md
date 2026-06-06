# 07 · BE 서버 계층 API (anchor)

> ⚠️ **초안(Draft)** — 확정 전 검토용. 계층 구분·엔드포인트·스키마는 변경될 수 있다. 본 문서는 구현/계약(contract)/목 서버의 출발점이며, 합의되면 "확정"으로 승격한다.

myspace/apex는 현재 기획·제품 정의·디자인 문서와 React/JSX **인메모리 프로토타입**(`docs/design/`)만 존재한다. FE 상태 변이는 전부 클라이언트(`data.js` + `app.jsx`의 `updateProject`)에서 일어난다. 이 문서는 그 인메모리 동작을 실제 제품으로 옮기기 위해, **FE가 호출할 BE 서버 계층**을 개념적 단위(계층)별로 그룹화하고 각 계층의 **엔드포인트 목록 · 요청/응답 스키마 · 호출 흐름**을 정의한다.

- 범위: **R0(MVP)를 상세히**, R1/R2는 **확장 윤곽**(엔드포인트 자리와 시그니처 골격만)으로 표기.
- 프로토콜: **REST + 액션 하이브리드** — 엔티티 CRUD는 리소스 기반 REST, 도메인 상태 전이(제안·확정·실행·승인)는 액션 엔드포인트.
- 용어: BE 계층이므로 **내부 개념명**(Container Loop / Execution Loop / AgentInstance / DAG / Architect / Conductor)을 그대로 사용한다. 사용자 노출 문구 매핑은 FE 책임이며 단일 출처는 [`01 §7.9`](./01-project-overview/07-core-concepts.md)다.

## 계층(API 그룹) 지도

| # | 계층 | 책임 | 문서 | 주요 화면 |
| --- | --- | --- | --- | --- |
| 0 | 공통 규약 | base path·ID·에러·페이지네이션·SSE·멱등성·용어 | [`01-conventions`](./07-backend-api/01-conventions.md) | 전역 |
| 1 | Project / Template | 프로젝트 CRUD·생애주기, 템플릿 미리보기·초기화 | [`02-project-and-template`](./07-backend-api/02-project-and-template.md) | S01, S02, S03 |
| 2 | Phase | Phase CRUD, 수동 완료, Phase 제안(R1) | [`03-phase`](./07-backend-api/03-phase.md) | S04 |
| 3 | Task | Task CRUD(재귀), 의존성, 실행 흐름(DAG) 편집 | [`04-task`](./07-backend-api/04-task.md) | S04, S05 |
| 4 | Agent | Catalog(읽기), AgentInstance 배정·편집·복사, 기본 레이어(R1) | [`05-agent`](./07-backend-api/05-agent.md) | S06, S17 |
| 5 | Proposal (Container Loop) | 제안 요청·명확화·수정·확정 | [`06-proposal`](./07-backend-api/06-proposal.md) | S16 |
| 6 | Execution (Execution Loop) | 실행 시작·글랜스·콘솔 스트림·진행자 지시·인라인 승인 | [`07-execution`](./07-backend-api/07-execution.md) | S07, S20 |
| 7 | Result | Result 조회·확정·거부, 자료 반영 | [`08-result`](./07-backend-api/08-result.md) | S18 |
| 8 | Memory | Project/User Memory 추출·승인 | [`09-memory`](./07-backend-api/09-memory.md) | S09(부분) |
| 9 | Knowledge / Sync | 지식 트리·아티팩트·파일 동기화·충돌 | [`10-knowledge-and-sync`](./07-backend-api/10-knowledge-and-sync.md) | S08 |
| 10 | Approvals | 교차 승인 인박스 | [`11-approvals`](./07-backend-api/11-approvals.md) | S09 |
| 11 | Call Flows | 계층을 가로지르는 end-to-end 시퀀스 | [`12-call-flows`](./07-backend-api/12-call-flows.md) | 전역 |

## 06 touchpoint ↔ 07 엔드포인트

[`06 런타임 실행`](./06-runtime-execution.md)이 정의한 **논리 API touchpoint**(좌)를 본 계층의 **구체 REST 엔드포인트**(우)로 실현한다.

| 06 논리 호출 | 07 구체 엔드포인트 |
| --- | --- |
| `createProposal` | `POST /projects/:id/proposals` |
| `refineProposal` | `POST .../proposals/:pid/messages` (+ 인라인 카드 `PATCH`) |
| `confirmProposal` | `POST .../proposals/:pid/commit` |
| `startExecution` | `POST .../tasks/:taskId/executions` |
| `executeAgentStep` | (FE 엔드포인트 아님) **내부** 에이전트 실행 경계 |
| `subscribeEvents` | `GET .../executions/:execId/events` (SSE) |
| `intervene` | `POST .../executions/:execId/directives` |
| `resolvePermission` | `POST .../executions/:execId/permissions/:permId` |
| `answerClarification` | `POST .../executions/:execId/clarifications/:cid` |
| `confirmResult` / `rejectResult` | `POST .../result/confirm` / `.../result/reject` |

## 릴리스 배지

`🔵 R0(MVP)` · `🟡 R1` · `🟣 R2`. R1/R2 엔드포인트는 시그니처 골격과 "향후 확장" 주석만 둔다.

## 읽는 순서

1. [`01-conventions`](./07-backend-api/01-conventions.md) — 공통 규약을 먼저 본다.
2. 계층별 문서(02~11)를 필요한 깊이로 펼친다.
3. [`12-call-flows`](./07-backend-api/12-call-flows.md) — 화면 전이와 엮인 end-to-end 흐름으로 정합성을 확인한다.

## 정합 출처(읽기 전용)

- **엔티티·필드·불변조건**(스키마 단일 출처): [`05 데이터 모델`](./05-data-model.md), 특히 [§3 Phase→Task→Agent](./05-data-model/03-phase-task-agent.md)·[§2 Enum](./05-data-model/02-enums.md)
- **런타임 흐름·API touchpoint**(논리 시그니처): [`06 런타임 실행`](./06-runtime-execution.md) — 본 문서는 06이 범위 밖으로 둔 엔드포인트/페이로드 계약을 구체화한다
- 도메인 모델: [`01 §7.1~7.9`](./01-project-overview/07-core-concepts.md)
- 라이프사이클: [`02 §8 Task 실행 정책`](./02-product-definition/08-task-execution-policy.md), [`02 §10 메모리 정책`](./02-product-definition/10-memory-policy.md)
- R0 범위: [`02 §2 MVP 범위`](./02-product-definition/02-mvp-scope.md), 로드맵 [`02 §11`](./02-product-definition/11-feature-priority.md)
- 구체 필드 형태(프로토타입): `docs/design/data.js`, `project-view.jsx`, `proposal.jsx`
