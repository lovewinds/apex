# 02 · Project / Template 계층

> ⚠️ **초안(Draft)** — 확정 전 검토용. anchor: [`07-backend-api`](../07-backend-api.md) · 규약: [`01-conventions`](./01-conventions.md).

프로젝트 생애주기(생성·조회·수정·보관)와, 생성 시 사용하는 프로젝트 타입 템플릿(미리보기·초기화)을 담당한다. 화면 S01(워크스페이스 홈), S02(생성/템플릿 선택), S03(프로젝트 홈). 엔티티·필드·enum의 단일 출처(SoT)는 [`05-data-model`](../05-data-model.md)(특히 [`05 §5.5 Project`](../05-data-model/05-template-workspace.md), [`05 §5.4 ProjectTypeTemplate`](../05-data-model/05-template-workspace.md)).

## 데이터 형태 (canonical · 05-data-model)

필드명은 **snake_case**가 정본이다. 프로토타입(camelCase)과의 대응은 본문 말미 "프로토타입 매핑" 참고.

```jsonc
// Project — 05 §5.5. Project 자체는 실행되지 않는다(Task만 실행).
{
  "id": "string",
  "workspace_id": "string",
  "name": "string",
  "template_id": "string",                  // 생성 시 참조한 ProjectTypeTemplate
  "template_copy": { /* json */ },           // 생성 시점에 복사한 템플릿 local copy(원본 역참조 없음)
  "goal": "string | null",
  "status": "active | waiting_user | completed | archived",
  "stage_label": "string | null",            // 현재 단계 라벨(사용자 표시용)
  "project_default_agent_layer": null,       // json | null — 프로젝트 기본 에이전트 레이어. 평소 비어 있음
  "folder": "string",                        // 로컬 파일 경로
  "favorite": false,
  "phases": [ /* Phase — 03-phase */ ],
  "created_at": "ISO-8601",
  "updated_at": "ISO-8601"
}
```

```jsonc
// ProjectTypeTemplate — 05 §5.4. 생성 시 Project로 복사(local copy)되며 원본을 역참조하지 않는다.
{
  "id": "string",
  "workspace_id": "string",
  "name": "string",
  "description": "string",
  "knowledge_schema": { /* json — 지식 단위 정의 */ },
  "phase_structure": [ { "name": "string", "description": "string", "order": 0 } ],
  "initial_tasks": null,                      // json | null — 초기 Task 시드
  "default_agent_picks": [ "catalog_id" ],    // 카탈로그 에이전트 id 목록
  "artifact_types": [ "string" ],
  "review_criteria": null,                    // json | null
  "memory_policy": null,                      // json | null
  "version": 1
}
```

> `Project.status` enum은 `active | waiting_user | completed | archived`만 정본이다(05 §5.5). 프로토타입의 `running / waiting_approval / done / ready / not_started`는 정본 enum이 아니다 — 실행 진행/대기 상태는 Task·Approval 계층이 보유한다.

## 엔드포인트

### Project

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `GET /projects` | 홈 카드 목록. `status·favorite·updated_at` 및 파생 카운트(승인 대기·동기화 경고) 포함. `?status=active` 필터, 커서 페이지네이션. |
| 🔵 | `POST /projects` | 생성. **템플릿 적용까지 단일 호출** — `template_id`로 지정한 ProjectTypeTemplate을 프로젝트로 **복사**(`template_copy`)하고, `phase_structure`·`initial_tasks`·`default_agent_picks`·`knowledge_schema`로 초기 Phase/Task/Agent/Knowledge를 함께 생성한다. |
| 🔵 | `GET /projects/:id` | 상세. `?expand=phases,tasks,approvals`로 트리 요약·승인 카운트 포함. |
| 🔵 | `PATCH /projects/:id` | `name / goal / favorite / status / stage_label` 수정. |
| 🔵 | `POST /projects/:id/archive` | `status → archived`. (액션 — 단순 PATCH 대신 의미 고정.) |
| 🟡 | `DELETE /projects/:id` | 영구 삭제. *향후 확장.* |

> `POST /projects` ≈ **템플릿을 프로젝트로 복사**하는 동작이다 — `template_id` 참조 + `template_copy` local copy 생성이 핵심 부수효과.

**`POST /projects` 요청 예**

```json
{ "name": "AI 생존 가이드", "goal": "지식 노동자 대상 실용서 출판", "template_id": "tmpl_publishing", "folder": "~/projects/ai-guide" }
```

응답: 생성된 `Project`(복사된 `template_copy` + 초기화된 `phases`·`tasks` 포함). FE는 곧장 S03/S04로 진입한다.

### Template

| 배지 | 메서드·경로 | 설명 |
| --- | --- | --- |
| 🔵 | `GET /templates` | 스타터 ProjectTypeTemplate 목록. |
| 🔵 | `GET /templates/:id` | 미리보기 — `knowledge_schema·phase_structure·initial_tasks·default_agent_picks·artifact_types`. S02 선택 화면에서 사용. |

## 호출 흐름 — 프로젝트 생성 (S02 → S03/S04)

1. `GET /templates` → 사용자에게 스타터 제시.
2. `GET /templates/:id` → 선택한 템플릿 구조 미리보기(`phase_structure`·`default_agent_picks` 등).
3. `POST /projects` (name·goal·template_id·folder) → 프로젝트 생성 + 템플릿 복사(`template_copy`) + 초기 Phase/Task/Agent 기본 생성.
4. FE는 응답으로 받은 `phases`/`tasks`로 Flow 캔버스(S04)를 그린다. 추가 조회가 필요하면 [`03-phase`](./03-phase.md) `GET /projects/:id/phases`.

런타임 터치포인트(생성·실행 흐름)의 단일 출처는 [`06-runtime-execution`](../06-runtime-execution.md).

> 템플릿은 생성 시점에 프로젝트로 **복사**(`template_copy`)되며 원본을 역참조하지 않는다(로컬 편집은 원본에 영향 없음). 템플릿 개선 제안은 데이터 구조만 R0, UI는 🟡 R1.

## 프로토타입 매핑 (참고)

| 프로토타입(camelCase) | 정본(snake_case) |
| --- | --- |
| `template`(`publishing/novel/coding`) | `template_id` + `template_copy` |
| `stage` | `stage_label` |
| `updatedAt` | `updated_at` |
| `knowledgeSchema` | `knowledge_schema` |
| `phases[].tasks` | `phase_structure` / `initial_tasks` |
| `agentDefaults` | `default_agent_picks` |
| `status: running/waiting_approval/done/ready/not_started` | 정본 enum 아님(`active|waiting_user|completed|archived`) |
