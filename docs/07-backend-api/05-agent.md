# 05 · Agent 계층

> ⚠️ **초안(Draft)** — 확정 전 검토용. anchor: [`07-backend-api`](../07-backend-api.md) · 규약: [`01-conventions`](./01-conventions.md).

3계층 상속 모델([`01 §7.8`](../01-project-overview/07-core-concepts.md))을 다룬다: **System Agent Catalog**(전역·불변·버전) → **Project Default Layer**(선택, R1) → **AgentInstance**(Task 배정 단위). 정본(SoT)은 데이터 모델 [`05-data-model`](../05-data-model.md) — CatalogAgent/AgentInstance는 [`05 §3.4·§3.6`](../05-data-model/03-phase-task-agent.md). 화면 S06(에이전트 배정 집합), S17(에이전트 편집 drawer).

## 데이터 형태 (canonical — 05 §3.6 / §3.4)

```jsonc
// CatalogAgent (05 §3.6) — 전역, 불변, 버전. 프로토타입 catalogId ↔ canonical base.{catalog_id,version}
{
  "id": "System.Writer",
  "name": "작성",
  "role": "초안을 작성한다",
  "version": "v0.3",
  "default_tools": ["..."]            // nullable
}
```

MVP 시드 9종: `System.Writer`(작성) · `System.Reviser`(퇴고) · `System.Planner`(설계) · `System.Critic`(비평·리뷰) · `System.Search`(검색) · `System.Interview`(인터뷰) · `System.Verify`(검증) · `System.Coder`(코딩) · `System.Debugger`(디버깅). 사용자 신규 원본 추가 = R2.

```jsonc
// AgentInstance (05 §3.4) — Task 배정 단위, S06 집합 멤버
{
  "id": "string",
  "task_id": "string",
  "base": { "catalog_id": "System.Writer", "version": "v0.3" },  // 생성 시점 버전 잠금
  "source": "template | proposal | user",       // AgentInstanceSource
  "inherited": true,                            // 부모 Task 자동 상속 여부
  "update_available": "v0.4",                    // nullable — 최신 버전 알림만(자동 추종 없음)
  "edits": {
    "instruction": ["독자 적합성 — 30대 직장인 페르소나 우선"],   // 추가·수정 지침
    "tools": {
      "add": ["..."],
      "remove": ["..."],
      "replace": [{ "from": "tool_a", "to": "tool_b" }]
    }
  }
}
```

> `edits`가 비면 원본(CatalogAgent) 그대로다. 수정은 **지침(`edits.instruction`) + 도구(`edits.tools`) 차이만** 저장한다. 불변식: flow의 에이전트 ⊆ `agent_instances`. 프로토타입 `task.agentMeta[agentId]={source,inherited,edits}`가 AgentInstance에 대응하나 프로토타입 `edits`는 구판 `{add,replace,remove}`(미마이그레이션) — canonical 매핑: proto `add`→`edits.instruction`, proto tool `replace`→`edits.tools.replace`.

## 엔드포인트

### System Catalog (R0: 읽기 전용)

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `GET /agents/catalog` | 9종 시드 목록(`version`·`default_tools` 포함). 전역 자원. |
| 🔵 | `GET /agents/catalog/:catalogId` | 단일 원본 상세(역할·도구·버전 이력). |
| 🟣 | `POST /agents/catalog` | 사용자 신규 원본 등록. *향후 확장(R2)* — 관리 UI·마켓플레이스 포함. |

### AgentInstance (Task 스코프)

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `GET /projects/:id/tasks/:taskId/agents` | 배정된 인스턴스 + 메타(`source`·`inherited`·`edits`·`update_available`). |
| 🔵 | `POST /projects/:id/tasks/:taskId/agents` | 배정(`base.catalog_id`·`base.version`). 기본 `inherited=false`. |
| 🔵 | `DELETE /projects/:id/tasks/:taskId/agents/:agentId` | 해제. |
| 🔵 | `PATCH /projects/:id/tasks/:taskId/agents/:agentId` | **경량 편집** — `edits.instruction[]` + `edits.tools.{add[],remove[],replace[{from,to}]}` + `inherited` 토글. |
| 🔵 | `POST /projects/:id/tasks/:taskId/agents/:agentId/copy-to` | 다른 Task로 **명시적 복사**(`targetTaskId`). 암묵 전파 금지. |

> R0 편집은 **지침 추가·도구 교체** 등 경량만(`edits.instruction` + `edits.tools`). 에이전트 내부 시스템 프롬프트·도구 권한 미세편집·재시도/출력 스키마 직접 편집은 🟣 R2. 자식 Task는 부모 인스턴스를 `inherited:true`로 자동 상속하며, 다른 Task로 옮기려면 `copy-to`가 필요하다.

### Project Default Layer (R1)

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🟡 | `GET /projects/:id/agent-defaults` | 프로젝트 공통 `edits`(instruction·tools) 조회. *향후 확장.* |
| 🟡 | `PUT /projects/:id/agent-defaults` | 프로젝트 공통 지침 설정(예: "모든 검색은 한국어 출처 우선"). |

## 호출 흐름 — 에이전트 편집 (S06 → S17)

1. `GET /projects/:id/tasks/:taskId/agents` → S06 배정 집합.
2. 특정 에이전트 "수정" → S17 drawer 열림(원본 카탈로그 + 현재 `edits` 로드).
3. 적용 → `PATCH .../agents/:agentId`(새 `edits.instruction`/`edits.tools`, `inherited`). 자식 상속 토글 시 하위 Task 인스턴스에 반영.
4. 다른 Task에 재사용 → `POST .../agents/:agentId/copy-to`.

> **카탈로그 버전 잠금**: 인스턴스의 `base.{catalog_id,version}`은 생성 시점 버전(`@v0.3`, 예 `System.Search@v0.2`)으로 고정된다. 새 버전이 나오면 `update_available`로 알리되 자동 추종하지 않는다(비교·업데이트 UI는 🟡 R1).
