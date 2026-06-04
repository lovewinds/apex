# 12 · 호출 흐름 (end-to-end)

> ⚠️ **초안(Draft)** — 확정 전 검토용. anchor: [`07-backend-api`](../07-backend-api.md) · 규약: [`01-conventions`](./01-conventions.md).

계층을 가로지르는 대표 시퀀스. FE 화면 전이(`app.jsx`의 `nav={tab,taskPath,mode}`)와 1:1로 엮어 정합성을 확인한다.

## 1. 프로젝트 생성 (S02 → S03/S04)

```
FE                          BE
│ GET /templates            │  3종 스타터
│ GET /templates/:type      │  선택 미리보기(schema/phases/tasks/agents)
│ POST /projects            │  생성 + 초기 Phase/Task/Agent/Knowledge 스키마
│ GET /projects/:id/phases  │  (필요 시) 캔버스용 Phase+Task
└─ nav={tab:'flow',taskPath:[],mode:null}
```

## 2. Task 제안 → 확정 (S04 → S16 → S04)

```
│ POST /projects/:id/proposals            (container_type·container_id·intent)  → proposal_id
│ GET  …/proposals/:pid/stream            SSE 구독 (Architect 응답·편집)
│ POST …/proposals/:pid/clarify           (선택) 명확화 답변
│ PATCH…/proposals/:pid/cards/:card_id    인라인 편집
│ POST …/proposals/:pid/messages          자연어 수정 → highlight_id 펄스
│ POST …/proposals/:pid/commit            accept_all | accept_modified → task_ids[]
└─ nav.mode:'proposal' → 확정 후 nav.mode:null, 캔버스 점선→실선
```
대안 분기: `POST …/reask`(다시 제안) · `DELETE …/proposals/:pid`(전부 거부).

## 3. Task 실행 → Result → 메모리 (S05/S07 → S20 → S18 → S09)

```
│ POST /projects/:id/tasks/:taskId/executions      409 EXECUTION_IN_PROGRESS 체크 → exec_id, running
│ GET  …/executions/:execId                        계층1 글랜스 (S07)
│ GET  …/executions/:execId/events                 계층2 콘솔 SSE (S20, opt-in)
│   ├ permission_request   → POST …/permissions/:permId   allow_once|allow_task|deny
│   ├ clarification        → POST …/clarifications/:cid
│   └ 자유 지시            → POST …/directives
│ (실행 완료 → Task waiting_approval)
│ GET  …/executions/:execId/result                 Result 후보 (ResultState: draft) (S18)
│ POST …/executions/:execId/result/confirm         → Result confirmed, Task completed, 자료 반영, memory_candidates 추출
│ POST …/executions/:execId/result/reject          → Task ready 복귀 (reject는 액션; ResultState에 rejected 상태 없음)
│ GET  /memory/inbox                                User Memory 후보 (S09)
│ POST /memory/:memoryId/resolve                    approve|project_only|reject
└─ nav: taskPath 유지, mode:'console'→null
```
> Phase 전이: 한 Phase의 **마지막 Task가 confirmed completed**되면 Phase는 `active → in_review`로 자동 전이된다(`in_review → done`은 별도 **수동**; Task가 재실행되거나 새 Task가 추가되면 `in_review → active`).

## 4. 파일 충돌 처리 (S08)

```
│ (외부 편집 감지) ── 프로젝트 SSE: event sync.conflict
│ GET  /projects/:id/sync-state           충돌 목록
│ POST /projects/:id/sync/resolve         file_path + reload|keep|merge_preview
└─ 또는 교차 인박스: GET /projects/:id/approvals → resolve(type:conflict)
```

## 상태 ↔ 엔드포인트 매핑 (Task lifecycle)

Task 상태값의 단일 출처는 [`05 §2 Enum`](../05-data-model/02-enums.md)(TaskState)이다.

| Task 상태 | 진입 트리거(엔드포인트) |
| --- | --- |
| `proposal_pending` | `POST …/proposals` (확정 전) |
| `ready` | `POST …/proposals/:pid/commit` 또는 `POST /tasks` |
| `running` | `POST …/executions` |
| `waiting_user_input` | 실행 중 `clarification`/`permission_request` 발생 |
| `waiting_approval` | 실행이 Result 후보 생성 |
| `completed` | `POST …/result/confirm` |
| `ready`(복귀) | `POST …/result/reject` (reject는 액션 — Task를 `ready`로 되돌린다) |
| `archived` | `PATCH /tasks/:taskId` (status) |

## 06 논리 호출 ↔ 07 엔드포인트

위 흐름이 실현하는 [`06 런타임 실행`](../06-runtime-execution.md)의 논리 touchpoint 대응(상세표는 anchor [`07-backend-api`](../07-backend-api.md) 참조):

| 06 논리 호출 | 07 엔드포인트 |
| --- | --- |
| `createProposal` | `POST /projects/:id/proposals` |
| `refineProposal` | `POST .../proposals/:pid/messages` (+ 카드 `PATCH`) |
| `confirmProposal` | `POST .../proposals/:pid/commit` |
| `startExecution` | `POST .../tasks/:taskId/executions` |
| `executeAgentStep` | 내부 에이전트 실행 경계 (FE 엔드포인트 아님) |
| `subscribeEvents` | `GET .../executions/:execId/events` (SSE) |
| `intervene` | `POST .../executions/:execId/directives` |
| `resolvePermission` | `POST .../executions/:execId/permissions/:permId` |
| `answerClarification` | `POST .../executions/:execId/clarifications/:cid` |
| `confirmResult` / `rejectResult` | `POST .../result/confirm` / `.../result/reject` |

> 엔티티·필드·Enum 단일 출처는 [`05 데이터 모델`](../05-data-model.md), 런타임 흐름·논리 touchpoint는 [`06 런타임 실행`](../06-runtime-execution.md)이다. 모든 SSE 채널·에러 코드·멱등성 규약은 [`01-conventions`](./01-conventions.md)를 따른다.
