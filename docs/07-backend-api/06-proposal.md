# 06 · Proposal 계층 (Container Loop)

> ⚠️ **초안(Draft)** — 확정 전 검토용. anchor: [`07-backend-api`](../07-backend-api.md) · 규약: [`01-conventions`](./01-conventions.md).

Container Loop(내부)의 제안 메커니즘을 담당한다. Project Architect가 사용자 의도로부터 하위 구조(Task)와 에이전트 구성·실행 흐름을 **제안**하고, 사용자가 검토·수정·확정한다([`01 §7.9`](../01-project-overview/07-core-concepts.md), [`02 §8.2`](../02-product-definition/08-task-execution-policy.md)). 정본(SoT)은 데이터 모델 [`05-data-model`](../05-data-model.md), 런타임 접점은 [`06-runtime-execution`](../06-runtime-execution.md). 화면 S16(제안 콘솔).

**핵심 원칙 — 휘발성 세션**: 제안은 확정 전까지 **Task 데이터에 커밋되지 않는 별도 세션 자원**이다. 자동 확정은 없다. 제안 카드는 **ProposalTask 후보**이며, 확정(commit) 시 실제 **Task + AgentInstance + Flow**로 물질화된다. 확정 전까지 생성될 Task는 논리적으로 `proposal_pending`(TaskState — Container Loop 산출, 사용자 확정 대기) 상태에 대응한다([`05 §3.3`](../05-data-model/03-phase-task-agent.md)).

## 데이터 형태 (canonical 정합 — 카드는 ProposalTask 후보)

```jsonc
// Proposal 세션 (휘발성)
{
  "id": "string",
  "container_type": "phase | task",
  "container_id": "string",
  "phase_id": "string",
  "tasks": [ {                         // 제안 카드 = ProposalTask 후보
    "id": "string",
    "name": "string",
    "objective": "string",
    "agents": [ {                      // AgentInstance 후보 (05 §3.4)
      "base": { "catalog_id": "System.Search", "version": "v0.2" },
      "source": "proposal",            // AgentInstanceSource
      "edits": {
        "instruction": [],             // 추가·수정 지침
        "tools": { "add": [], "remove": [], "replace": [] }  // replace: [{from,to}]
      }
    } ],
    "excluded": false
  } ],
  "messages": [ { "role": "user | system", "text": "string", "bullets": ["..."] } ],
  "highlight_id": "string | null",     // 편집 후 UI 펄스 대상
  "archived": false
}
```

> 카드 내 에이전트 후보의 `edits`는 AgentInstance와 동일한 canonical 구조(`edits.instruction` + `edits.tools.{add,remove,replace}`)를 따른다. 구판 `{add,replace,remove}` 평면 구조는 미사용. 프로토타입 `proposal.jsx`/`data.js`의 카드 `edits`는 구판이며 매핑: proto `add`→`edits.instruction`, proto tool `replace`→`edits.tools.replace`.

## 엔드포인트

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `POST /projects/:id/proposals` | 제안 요청(`container_type·container_id·intent`). 세션 생성 → `proposal_id` + 초기 카드/명확화 질문. **06 접점: `createProposal`.** |
| 🔵 | `GET /projects/:id/proposals/:pid` | 현재 상태(`tasks[]·messages[]·highlight_id`). **단일 출처는 카드 상태**(채팅 스트림 아님). |
| 🔵 | `GET /projects/:id/proposals/:pid/stream` | **SSE** — Architect 메시지·편집 적용·하이라이트 푸시. |
| 🔵 | `POST /projects/:id/proposals/:pid/clarify` | 명확화 질문 답변(`answers`). |
| 🔵 | `POST /projects/:id/proposals/:pid/messages` | **자연어 수정**(`instruction`) → 적용된 `edits` + 영향 카드 `highlight_id`. **06 접점: `refineProposal`(자연어 수정).** |
| 🔵 | `PATCH /projects/:id/proposals/:pid/cards/:cardId` | 인라인 카드 편집(`name·objective·agents·order`). **06 접점: `refineProposal`(inline card PATCH).** |
| 🔵 | `PATCH /projects/:id/proposals/:pid/cards/:cardId/agents/:agentId` | 제안 내 에이전트 편집(S17 drawer) — `edits.instruction`/`edits.tools`. **06 접점: `refineProposal`(inline card PATCH).** |
| 🔵 | `POST /projects/:id/proposals/:pid/cards/:cardId/exclude` | 카드 제외 토글(`excluded`). |
| 🔵 | `POST /projects/:id/proposals/:pid/commit` | **확정** — `action: accept_all | accept_modified` → 실제 Task + AgentInstance + Flow 생성, 생성된 `task_ids[]` 반환. **06 접점: `confirmProposal`.** |
| 🔵 | `POST /projects/:id/proposals/:pid/reask` | 다시 제안(현재 폐기 후 Container Loop 재실행). |
| 🔵 | `DELETE /projects/:id/proposals/:pid` | 전부 거부/폐기. |

## 호출 흐름 — Task 제안 → 확정 (S16 → S04)

1. 사용자 의도 입력 → `POST /projects/:id/proposals`(`container_type·container_id·intent`) — `createProposal`.
2. (선택) 명확화 질문 → `POST .../clarify`. 즉시 제안과 질문 분기는 UX 휴리스틱일 뿐 흐름을 막지 않는다.
3. FE는 `GET .../stream` 구독(Architect 응답·편집 실시간 반영).
4. 검토·수정(병렬 경로) — `refineProposal`:
   - 인라인: `PATCH .../cards/:cardId`, `PATCH .../cards/:cardId/agents/:agentId`(canonical `edits`), `POST .../cards/:cardId/exclude`.
   - 자연어: `POST .../messages` → `highlight_id` 펄스 + 1줄 변경 요약.
5. 확정: `POST .../commit`(`accept_all` 또는 `accept_modified`) — `confirmProposal` → Task/AgentInstance/Flow 생성(`proposal_pending` 해소) → 캔버스가 점선→실선으로 갱신.
   - 또는 `POST .../reask`(다시 제안) / `DELETE`(전부 거부).

> 세션은 컨테이너(Phase/Task)에 종속되며, 재요청은 새 세션이다(대화 연속성은 🟡 R1). 만료/폐기된 세션 호출은 `410 PROPOSAL_EXPIRED`.
