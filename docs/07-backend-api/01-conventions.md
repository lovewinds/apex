# 01 · 공통 규약

> ⚠️ **초안(Draft)** — 확정 전 검토용. 규약은 변경될 수 있다. anchor: [`07-backend-api`](../07-backend-api.md).

모든 계층 문서가 공유하는 전역 규약. 개별 문서는 이 규약을 전제로 엔드포인트만 정의한다.

## Base path & 버전

- 모든 엔드포인트는 `/api/v1` 접두사. (계층 문서에서는 접두사 생략 표기.)
- 변이(쓰기) 리소스는 원칙적으로 **프로젝트 스코프로 중첩**한다: `/projects/:id/...`. 단, 전역 자원(System Agent Catalog, User Memory)은 프로젝트 밖에 둔다.

## 식별자 & 참조

- ID는 문자열. 프로토타입 컨벤션을 따른다: 프로젝트/Phase/Task `t3`·`p1`, 에이전트 `writer`, 카탈로그 참조 `System.Writer@v0.3`.
- 참조 필드는 ID만 담고, 확장 표현은 쿼리로 요청한다: `?expand=tasks,agents`.

## 표준 요청/응답

- 요청·응답 본문은 JSON. 타임스탬프는 ISO‑8601(UTC). 단, 카드 표시용 상대 시간(`updated: "2분 전"`)은 **서버가 절대 시각을 주고 FE가 포맷**하는 것을 원칙으로 한다(초안 — 확정 시 결정).
- 컬렉션 응답: `{ items: [...], nextCursor?: string }`.

## 필드 표기 & Enum 단일 출처

- 필드 표기는 canonical 데이터 모델([05](../05-data-model.md))과 동일하게 **snake_case**를 쓴다(직렬화 단계에서 camelCase 변환은 구현 선택). 즉 `project_id`·`phase_id`·`parent_task_id`·`agent_instances`·`used_input_versions`·`content_or_diff_ref`·`new_artifacts`·`memory_candidates`·`needs_approval`·`created_at`/`updated_at` 형태를 그대로 따른다.
- Enum 값의 단일 출처는 [05 §2 Enum](../05-data-model/02-enums.md)이며, 본 계층 문서는 그 값을 그대로 인용한다.

## 페이지네이션

- 커서 기반: `?cursor=<opaque>&limit=<n>` (기본 `limit=20`, 최대 100).

## 에러 봉투

```json
{ "error": { "code": "EXECUTION_IN_PROGRESS", "message": "이미 실행 중인 Task가 있습니다.", "details": { "runningTaskId": "t3" } } }
```

| 상황 | HTTP | code |
| --- | --- | --- |
| 입력 검증 실패 | 400 | `VALIDATION_FAILED` |
| 미인증 / 권한 없음 | 401 / 403 | `UNAUTHORIZED` / `FORBIDDEN` |
| 리소스 없음 | 404 | `NOT_FOUND` |
| 단일 실행 제약 위반(프로젝트당 1 active) | 409 | `EXECUTION_IN_PROGRESS` |
| 상태 전이 불가(예: completed Task 흐름 편집) | 409 | `INVALID_STATE_TRANSITION` |
| 제안 세션 만료/폐기 | 410 | `PROPOSAL_EXPIRED` |
| 파일 동기화 충돌 | 409 | `SYNC_CONFLICT` |

## 멱등성

- 변이 **액션** 엔드포인트(`/execute`, `/commit`, `/confirm`, `/resolve` 등)는 `Idempotency-Key` 헤더를 받아 재시도 안전성을 보장한다.

## 실시간(SSE)

- 서버→클라이언트 푸시는 **SSE**를 1차 채널로 한다. 양방향이 필요해지면 WebSocket으로 승격(초안 — R1 검토).
- 표준 채널 3종:
  - 프로젝트 이벤트 버스: `GET /projects/:id/stream` — 상태 변경·승인 추가·동기화 경보.
  - 제안 스트림: `GET /projects/:id/proposals/:pid/stream` — [`06-proposal`](./06-proposal.md).
  - 실행 콘솔 스트림: `GET /projects/:id/tasks/:taskId/executions/:execId/events` — [`07-execution`](./07-execution.md).
- 이벤트 포맷(공통): `event: <type>\ndata: <json>\n\n`. 재연결 시 `Last-Event-ID` 지원.

## 내부 ↔ 사용자 용어

- 본 API는 **내부 개념명**을 사용한다: Container Loop(제안), Execution Loop(실행), AgentInstance, DAG(실행 흐름), Architect(제안 진행자), Conductor(실행 진행자).
- 사용자 노출 문구로의 매핑은 **FE 책임**이며 단일 출처는 [`01 §7.9`](../01-project-overview/07-core-concepts.md)다. API 응답에는 사용자 노출 문구를 넣지 않는다.

## 06 touchpoint와의 관계

- 본 계층의 엔드포인트는 [06 런타임 실행](../06-runtime-execution.md)이 정의한 **논리 API touchpoint**(createProposal·confirmProposal·startExecution·confirmResult 등)의 **구체 REST 실현**이다. 각 계층 문서는 자신이 실현하는 06 호출을 인라인으로 매핑하며, 전체 대응표는 anchor([`07-backend-api`](../07-backend-api.md))의 "06 touchpoint ↔ 07 엔드포인트" 절을 참조한다.

## 릴리스 배지

`🔵 R0` · `🟡 R1` · `🟣 R2`. R1/R2 엔드포인트는 골격과 "향후 확장" 주석만 둔다.
