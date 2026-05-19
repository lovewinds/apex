# 데이터 모델 v0.1

## 1. 모델링 원칙

데이터 모델은 "채팅 기록 저장"이 아니라 "업무 프로젝트 실행과 지식 축적"을 중심으로 설계한다.

핵심 원칙:

- Project가 1차 소유 단위다.
- TaskSession은 대화가 아니라 작업 실행 단위다.
- WorkflowTemplate과 WorkflowRun을 분리해 template version과 실행 이력을 보존한다.
- Source, Artifact, MemoryEntry는 모두 provenance를 가져야 한다.
- Project Memory는 자동 저장 가능하지만, User Memory와 Organization Knowledge는 승인 기반이다.
- 로컬 파일과 웹 자료는 모두 Source로 표현하되 source_type과 trust policy를 구분한다.
- 고급 실행 로그와 tool call은 일반 사용자 UI와 분리하되 데이터 모델에는 보존한다.
- local-first를 기본으로 하되, organization workspace로 확장할 수 있도록 scope와 owner를 명확히 둔다.

## 2. 논리적 소유 구조

```txt
Workspace
  ├─ UserProfile
  ├─ UserMemory
  ├─ OrganizationKnowledge
  ├─ WorkflowTemplates
  └─ Projects
       └─ Project
           ├─ Sources
           ├─ TaskSessions
           │    └─ WorkflowRun
           │         └─ AgentStepRuns
           ├─ Artifacts
           ├─ ProjectMemory
           ├─ ApprovalItems
           ├─ Decisions
           └─ Events
```

## 3. 주요 Enum

### 3.1 ProjectStatus

```txt
active
waiting_user
completed
archived
```

### 3.2 TaskSessionStatus

```txt
draft
running
waiting_user_input
waiting_approval
completed
failed
cancelled
```

### 3.3 WorkflowRunStatus

```txt
pending
running
paused
waiting_user_input
waiting_approval
completed
failed
cancelled
```

### 3.4 AgentStepStatus

```txt
pending
running
blocked
completed
failed
skipped
```

### 3.5 MemoryScope

```txt
project
user
organization
```

### 3.6 MemoryStatus

```txt
auto_saved
proposed
approved
rejected
archived
superseded
```

### 3.7 SourceType

```txt
local_file
local_folder
web_page
web_search_result
user_input
generated_artifact
project_memory
user_memory
organization_knowledge
```

### 3.8 ArtifactType

```txt
report_brief
source_summary
comparison_table
draft_report
final_report
review_findings
completion_report
workflow_change_proposal
```

### 3.9 ApprovalType

```txt
user_input_request
memory_save
workflow_change
tool_permission
web_search
file_access
external_write
```

### 3.10 RiskLevel

```txt
low
medium
high
```

## 4. Core Entities

## 4.1 Workspace

Workspace는 로컬 앱의 최상위 작업 공간이다. MVP에서는 개인 workspace 하나를 기본으로 하지만, 향후 조직 workspace를 추가할 수 있다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | workspace id |
| name | string | workspace 이름 |
| mode | string | personal 또는 organization |
| storage_root | string | 로컬 저장 위치 |
| default_project_id | string nullable | 마지막으로 사용한 프로젝트 |
| settings | json | 전역 설정 |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

관계:

- Workspace has many Projects
- Workspace has many WorkflowTemplates
- Workspace has one UserProfile
- Workspace may connect to OrganizationKnowledgeStore

## 4.2 UserProfile

사용자 전역 설정과 개인 memory의 소유자를 표현한다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | user profile id |
| workspace_id | string | workspace id |
| display_name | string | 사용자 이름 |
| role_hint | string nullable | 사용자가 선택한 역할 힌트 |
| preferences | json | 기본 언어, 문체, UI 설정 |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

관계:

- UserProfile owns User Memory
- UserProfile creates Projects and TaskSessions

## 4.3 Project

Project는 하나의 업무 흐름이다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | project id |
| workspace_id | string | workspace id |
| title | string | 프로젝트 이름 |
| description | text nullable | 프로젝트 설명 |
| status | ProjectStatus | 프로젝트 상태 |
| goal | text nullable | 업무 목표 |
| background | text nullable | 업무 배경 |
| current_state | text nullable | 현재 상태 요약 |
| default_workflow_template_id | string nullable | 기본 workflow |
| pinned | boolean | 즐겨찾기 여부 |
| created_by | string | user profile id |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |
| archived_at | datetime nullable | 보관 시각 |

관계:

- Project has many TaskSessions
- Project has many Sources
- Project has many Artifacts
- Project has many MemoryEntries with scope=project
- Project has many ApprovalItems
- Project has many DecisionRecords

규칙:

- project_id는 task session, source, artifact, project memory의 기본 context boundary다.
- 기본 retrieval은 현재 project 안의 source와 memory를 우선한다.
- 다른 project의 memory를 참조하려면 명시적 사용자 선택 또는 승인 정책이 필요하다.

## 4.4 TaskSession

TaskSession은 project 내부에서 실행되는 작업 단위다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | task session id |
| project_id | string | project id |
| title | string | 작업 제목 |
| status | TaskSessionStatus | 작업 상태 |
| user_request | text | 원래 사용자 요청 |
| normalized_goal | text nullable | 정리된 작업 목표 |
| acceptance_criteria | json nullable | 완료 기준 |
| workflow_template_id | string nullable | 선택된 workflow template |
| workflow_run_id | string nullable | 실행된 workflow run |
| current_step_run_id | string nullable | 현재 실행 단계 |
| priority | string nullable | 우선순위 |
| created_by | string | user profile id |
| started_at | datetime nullable | 시작 시각 |
| completed_at | datetime nullable | 완료 시각 |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

관계:

- TaskSession belongs to Project
- TaskSession has one WorkflowRun
- TaskSession has many Artifacts
- TaskSession has many ApprovalItems
- TaskSession has many TaskEvents

상태 전이:

```txt
draft -> running
running -> waiting_user_input
running -> waiting_approval
running -> completed
running -> failed
waiting_user_input -> running
waiting_approval -> running
running -> cancelled
failed -> running
```

규칙:

- 사용자가 중앙 입력창에서 작업을 요청하면 TaskSession이 생성된다.
- 일반 UI의 "진행 중", "사용자 답변 대기", "완료" 그룹은 TaskSessionStatus를 기반으로 한다.

## 4.5 WorkflowTemplate

WorkflowTemplate은 특정 업무 유형을 처리하는 reusable workflow다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | workflow template id |
| workspace_id | string | workspace id |
| name | string | template 이름 |
| description | text | 설명 |
| task_type | string | report_writing 등 |
| scope | MemoryScope | user 또는 organization |
| version | integer | template version |
| status | string | draft, active, archived |
| created_by | string | 작성자 |
| parent_template_id | string nullable | 이전 template |
| default_approval_policy | json | 기본 승인 정책 |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

관계:

- WorkflowTemplate has many WorkflowStepTemplates
- WorkflowTemplate has many WorkflowRuns
- WorkflowTemplate may be created by WorkflowChangeProposal

규칙:

- 실행된 workflow run은 template id와 version을 snapshot으로 보존해야 한다.
- template 변경은 기존 workflow run의 재현성을 깨지 않아야 한다.

## 4.6 WorkflowStepTemplate

WorkflowStepTemplate은 workflow 안의 agent step 정의다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | step template id |
| workflow_template_id | string | workflow template id |
| order_index | integer | 실행 순서 |
| name | string | 단계 이름 |
| agent_role_id | string | 담당 agent role |
| objective | text | 단계 목표 |
| required_inputs | json | 필요한 입력 |
| expected_outputs | json | 기대 출력 |
| skill_ids | json | 사용할 skill 목록 |
| tool_permissions | json | 허용된 tool/MCP |
| approval_policy | json | 단계별 승인 정책 |
| retry_policy | json nullable | 재시도 정책 |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

보고서 작성 MVP의 기본 step:

```txt
1. 업무 지시 정리
2. 내부 자료 분석
3. 보조 웹 리서치
4. 초안 작성
5. 리뷰
6. 최종 보고
```

## 4.7 WorkflowRun

WorkflowRun은 특정 TaskSession에서 실행된 workflow instance다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | workflow run id |
| task_session_id | string | task session id |
| project_id | string | project id |
| workflow_template_id | string | template id |
| workflow_template_version | integer | 실행 당시 version |
| status | WorkflowRunStatus | 실행 상태 |
| input_snapshot | json | 실행 시작 시 입력 |
| template_snapshot | json | 실행 당시 template snapshot |
| current_step_run_id | string nullable | 현재 단계 |
| result_summary | text nullable | 실행 결과 요약 |
| started_at | datetime nullable | 시작 시각 |
| completed_at | datetime nullable | 완료 시각 |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

관계:

- WorkflowRun belongs to TaskSession
- WorkflowRun has many AgentStepRuns

규칙:

- template이 변경되어도 과거 run은 template_snapshot을 통해 당시 실행 방식을 확인할 수 있어야 한다.

## 4.8 AgentStepRun

AgentStepRun은 workflow의 특정 단계 실행 이력이다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | step run id |
| workflow_run_id | string | workflow run id |
| project_id | string | project id |
| task_session_id | string | task session id |
| step_template_id | string | step template id |
| order_index | integer | 실행 순서 |
| name | string | 단계 이름 |
| agent_role_id | string | 실행 agent role |
| status | AgentStepStatus | 단계 상태 |
| input_refs | json | 참조한 source/artifact/memory refs |
| output_refs | json | 생성한 artifact/memory/approval refs |
| summary | text nullable | 일반 사용자용 요약 |
| blocker_reason | text nullable | blocked 사유 |
| error_message | text nullable | 실패 메시지 |
| started_at | datetime nullable | 시작 시각 |
| completed_at | datetime nullable | 완료 시각 |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

관계:

- AgentStepRun has many ToolCallLogs
- AgentStepRun may create Artifacts
- AgentStepRun may create MemoryEntries
- AgentStepRun may create ApprovalItems

규칙:

- 일반 사용자 UI는 summary와 status를 주로 본다.
- 고급 권한 사용자는 ToolCallLog와 input_refs/output_refs를 볼 수 있다.

## 4.9 AgentRole

AgentRole은 일반 사용자가 이해할 수 있는 역할 단위의 agent 정의다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | agent role id |
| workspace_id | string | workspace id |
| name | string | 역할 이름 |
| description | text | 역할 설명 |
| default_goal | text | 기본 목표 |
| default_skills | json | 기본 skill 목록 |
| default_tools | json | 기본 tool 권한 |
| visibility | string | general, advanced, admin |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

예:

- 업무 지시 정리 에이전트
- 내부 자료 분석 에이전트
- 자료 검색 에이전트
- 문서 작성 에이전트
- 리뷰 에이전트
- 보고 에이전트

## 4.10 SkillDefinition

SkillDefinition은 agent가 사용할 수 있는 능력 단위다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | skill id |
| workspace_id | string | workspace id |
| name | string | skill 이름 |
| description | text | 설명 |
| category | string | research, writing, review 등 |
| prompt_template | text nullable | skill prompt |
| tool_requirements | json | 필요한 tool |
| input_schema | json nullable | 입력 schema |
| output_schema | json nullable | 출력 schema |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

규칙:

- 일반 사용자는 skill을 직접 편집하지 않고 workflow 설정으로 간접 조정한다.
- 고급 사용자와 조직 관리자는 skill 구성과 tool requirement를 편집할 수 있다.

## 4.11 Source

Source는 에이전트가 참조할 수 있는 자료다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | source id |
| workspace_id | string | workspace id |
| project_id | string nullable | project 소유 source인 경우 |
| source_type | SourceType | source 유형 |
| title | string | 표시 이름 |
| uri | string nullable | 웹 URL 또는 논리 URI |
| local_path | string nullable | 로컬 파일 경로 |
| mime_type | string nullable | 파일 MIME type |
| content_hash | string nullable | 파일 또는 content hash |
| metadata | json | 크기, 날짜, author 등 |
| trust_level | string | internal, external, generated |
| indexing_status | string | pending, indexed, failed |
| last_indexed_at | datetime nullable | 마지막 indexing 시각 |
| created_by | string | 생성자 |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

관계:

- Source may have many SourceChunks
- Source may be referenced by Artifacts and MemoryEntries

규칙:

- local_file source는 기본적으로 project scope로 격리된다.
- web source는 external evidence로 취급하며 보고서 본문 인용 시 citation을 남겨야 한다.
- user_input도 중요한 source로 저장할 수 있다.

## 4.12 SourceChunk

SourceChunk는 검색과 retrieval을 위한 source 단위 조각이다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | chunk id |
| source_id | string | source id |
| project_id | string nullable | project id |
| chunk_index | integer | chunk 순서 |
| content | text | chunk text |
| token_count | integer nullable | token 수 |
| page_ref | string nullable | PDF page 등 |
| embedding_ref | string nullable | vector index reference |
| metadata | json | parser metadata |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

규칙:

- 원본 파일을 그대로 장기 memory로 저장하지 않는다.
- source chunk는 retrieval 대상이고, memory entry는 추출된 업무 지식이다.

## 4.13 Artifact

Artifact는 작업 세션이 생성한 산출물이다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | artifact id |
| workspace_id | string | workspace id |
| project_id | string | project id |
| task_session_id | string nullable | 생성 세션 |
| step_run_id | string nullable | 생성 단계 |
| artifact_type | ArtifactType | 산출물 유형 |
| title | string | 제목 |
| format | string | markdown, docx, json 등 |
| content | text nullable | 작은 artifact content |
| storage_uri | string nullable | 파일 저장 위치 |
| version | integer | artifact version |
| status | string | draft, final, archived |
| source_refs | json | 참조한 source/memory/artifact |
| created_by_agent | string nullable | 생성 agent |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

관계:

- Artifact belongs to Project
- Artifact may belong to TaskSession
- Artifact may reference Sources and MemoryEntries
- Artifact may become Source when reused

규칙:

- 보고서 초안, 최종 보고서, 리뷰 결과, 완료 보고는 artifact로 저장한다.
- artifact가 이후 workflow에서 참조되면 generated_artifact source로 연결할 수 있다.

## 4.14 MemoryEntry

MemoryEntry는 업무 지식을 표현한다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | memory id |
| workspace_id | string | workspace id |
| scope | MemoryScope | project, user, organization |
| owner_id | string | project id, user id, organization id |
| kind | string | goal, constraint, preference, decision, style 등 |
| title | string | 짧은 제목 |
| content | text | memory 내용 |
| status | MemoryStatus | 저장/승인 상태 |
| confidence | string | low, medium, high |
| source_refs | json | 근거 source refs |
| created_from_task_session_id | string nullable | 생성 세션 |
| created_from_step_run_id | string nullable | 생성 단계 |
| supersedes_memory_id | string nullable | 대체한 memory |
| valid_from | datetime nullable | 유효 시작 |
| valid_until | datetime nullable | 유효 종료 |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

규칙:

- scope=project인 낮은 위험 항목은 auto_saved 가능하다.
- scope=user 또는 scope=organization 항목은 proposed 상태로 생성한 뒤 approval을 거쳐야 한다.
- 모든 memory는 source_refs가 있어야 한다. 근거 없는 memory는 저장하지 않는다.
- 충돌하는 memory가 생기면 superseded 관계를 사용한다.

예:

```json
{
  "scope": "project",
  "kind": "goal",
  "title": "보고서 목적",
  "content": "벤더 A/B/C 중 2026년 하반기 도입 후보를 선정하기 위한 임원 의사결정 보고서를 작성한다.",
  "status": "auto_saved",
  "confidence": "high",
  "source_refs": [
    {"type": "task_session", "id": "task_001"},
    {"type": "source", "id": "src_meeting_notes"}
  ]
}
```

## 4.15 ApprovalItem

ApprovalItem은 사용자의 승인, 답변, 검토가 필요한 항목이다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | approval id |
| workspace_id | string | workspace id |
| project_id | string nullable | 관련 project |
| task_session_id | string nullable | 관련 task |
| step_run_id | string nullable | 관련 step |
| approval_type | ApprovalType | 승인 유형 |
| title | string | 제목 |
| description | text | 설명 |
| risk_level | RiskLevel | 위험도 |
| status | string | pending, approved, rejected, expired |
| proposed_action | json | 승인 시 수행할 action |
| alternatives | json nullable | 대안 |
| source_refs | json | 근거 |
| created_by_agent | string nullable | 생성 agent |
| resolved_by | string nullable | 처리 사용자 |
| resolved_at | datetime nullable | 처리 시각 |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

예:

```json
{
  "approval_type": "memory_save",
  "title": "사용자 보고서 선호 저장",
  "description": "사용자는 임원 보고서 첫 페이지에 5줄 요약을 배치하는 것을 선호하는 것으로 보입니다.",
  "risk_level": "medium",
  "status": "pending",
  "proposed_action": {
    "create_memory_entry": {
      "scope": "user",
      "kind": "style_preference"
    }
  }
}
```

## 4.16 DecisionRecord

DecisionRecord는 프로젝트 안에서 명시적으로 내려진 결정 사항이다. MemoryEntry의 kind=decision으로도 표현할 수 있지만, UI에서 별도 노출하기 위해 독립 entity로 둔다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | decision id |
| project_id | string | project id |
| task_session_id | string nullable | 관련 task |
| title | string | 결정 제목 |
| decision | text | 결정 내용 |
| rationale | text nullable | 결정 이유 |
| alternatives | json nullable | 검토한 대안 |
| source_refs | json | 근거 |
| created_at | datetime | 생성 시각 |
| updated_at | datetime | 수정 시각 |

규칙:

- 중요한 결정은 Project Memory에도 요약 저장할 수 있다.
- DecisionRecord는 보고서 작성 시 "확정된 맥락"으로 우선 retrieval된다.

## 4.17 TaskEvent

TaskEvent는 사용자와 에이전트의 상호작용, 상태 변경, 주요 실행 이벤트를 저장한다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | event id |
| project_id | string | project id |
| task_session_id | string | task session id |
| event_type | string | user_message, agent_message, status_change 등 |
| actor_type | string | user, agent, system |
| actor_id | string nullable | actor id |
| content | text nullable | 표시 가능한 내용 |
| payload | json nullable | 구조화 payload |
| created_at | datetime | 생성 시각 |

규칙:

- TaskEvent는 대화 기록을 완전히 없애기 위한 것이 아니라, 작업 실행 단위 안에서 필요한 상호작용을 보존하기 위한 것이다.
- 일반 UI에는 핵심 이벤트만 보여주고, 상세 이벤트는 고급 보기에서 확인한다.

## 4.18 ToolCallLog

ToolCallLog는 tool call, MCP 호출, 검색, 파일 접근 같은 상세 실행 로그다.

필드:

| Field | Type | Description |
|---|---|---|
| id | string | log id |
| workspace_id | string | workspace id |
| project_id | string nullable | project id |
| task_session_id | string nullable | task session id |
| step_run_id | string nullable | step run id |
| tool_name | string | tool 이름 |
| tool_type | string | mcp, local_file, web_search 등 |
| input_summary | text | 입력 요약 |
| output_summary | text nullable | 출력 요약 |
| raw_input_ref | string nullable | 상세 입력 저장 위치 |
| raw_output_ref | string nullable | 상세 출력 저장 위치 |
| status | string | requested, approved, completed, failed |
| approval_item_id | string nullable | 승인 항목 |
| started_at | datetime nullable | 시작 시각 |
| completed_at | datetime nullable | 완료 시각 |
| created_at | datetime | 생성 시각 |

규칙:

- 일반 사용자는 ToolCallLog를 기본적으로 보지 않는다.
- 고급 권한 사용자만 상세 로그를 볼 수 있다.
- 민감한 raw input/output은 별도 storage에 저장하고 접근 권한을 둔다.

## 5. Report Writing Workflow의 데이터 생성 흐름

### 5.1 프로젝트 생성

생성/수정 객체:

- Project
- TaskEvent

예:

```txt
Project 생성:
- title: 벤더 비교 보고서
- goal: 벤더 도입 의사결정을 위한 보고서 작성
- status: active
```

### 5.2 파일 첨부

생성/수정 객체:

- Source
- SourceChunk
- TaskEvent
- MemoryEntry 후보 또는 project memory auto_saved 항목

규칙:

- 파일은 Source로 등록한다.
- 파싱된 텍스트는 SourceChunk로 저장한다.
- 자동 요약은 source_summary artifact 또는 project memory로 저장할 수 있다.

### 5.3 작업 세션 생성

생성/수정 객체:

- TaskSession
- TaskEvent
- WorkflowRun
- AgentStepRun 초기 records

규칙:

- 사용자의 원본 요청은 user_request에 보존한다.
- agent가 정리한 목표와 완료 기준은 normalized_goal, acceptance_criteria에 저장한다.

### 5.4 업무 지시 정리 단계

생성/수정 객체:

- AgentStepRun
- Artifact(report_brief)
- MemoryEntry(scope=project, kind=goal/constraint)
- ApprovalItem(user_input_request) if needed

### 5.5 내부 자료 분석 단계

생성/수정 객체:

- AgentStepRun
- Artifact(source_summary)
- MemoryEntry(scope=project)
- DecisionRecord if explicit decision found
- TaskEvent

### 5.6 보조 웹 리서치 단계

생성/수정 객체:

- ApprovalItem(web_search) if policy requires
- Source(source_type=web_page/web_search_result)
- SourceChunk
- Artifact(external_evidence)
- ToolCallLog

규칙:

- 웹 source는 trust_level=external로 저장한다.
- 보고서에 사용될 때 citation_map을 artifact에 남긴다.

### 5.7 초안 작성 단계

생성/수정 객체:

- Artifact(draft_report)
- Artifact(report_outline)
- AgentStepRun output_refs

### 5.8 리뷰 단계

생성/수정 객체:

- Artifact(review_findings)
- Artifact(revision_plan)
- MemoryEntry 후보

### 5.9 최종 보고 단계

생성/수정 객체:

- Artifact(final_report)
- Artifact(completion_report)
- MemoryEntry(scope=project, auto_saved)
- MemoryEntry(scope=user, proposed)
- ApprovalItem(memory_save)
- ApprovalItem(workflow_change)
- TaskSession status=completed
- WorkflowRun status=completed
- Project current_state 업데이트

## 6. Retrieval Scope 규칙

작업 실행 시 context 검색 우선순위:

1. 현재 Project의 MemoryEntry
2. 현재 Project의 DecisionRecord
3. 현재 Project의 Artifact
4. 현재 Project의 SourceChunk
5. 승인된 User Memory
6. 승인된 Organization Knowledge
7. 명시적으로 허용된 외부 웹 source

기본적으로 다른 프로젝트의 source와 memory는 retrieval하지 않는다.

예외:

- 사용자가 직접 다른 프로젝트를 참조하도록 선택한 경우
- organization template이 공식 reference project를 지정한 경우
- advanced user가 cross-project retrieval을 승인한 경우

## 7. Approval Policy 규칙

자동 처리 가능:

- project scope 상태 요약
- project source summary 생성
- task session 진행 상태 업데이트
- artifact draft 생성

승인 필요:

- user memory 저장
- organization knowledge 저장
- workflow template 변경
- 민감 로컬 파일 접근
- 외부 tool write action
- 조직 공유

조건부 승인:

- 웹 검색 실행
  - MVP에서는 사용자 설정에 따라 project별 자동 허용 가능
  - 민감한 프로젝트에서는 매번 승인 가능

## 8. Local Storage 초안

구현 세부는 확정 전이지만, MVP에는 다음 구성이 적합하다.

```txt
App Data Directory
  workspace.sqlite
  files/
    sources/
      {source_id}/original
      {source_id}/parsed.json
    artifacts/
      {artifact_id}/content.md
    logs/
      {tool_call_log_id}.json
  index/
    source_chunks
    embeddings
```

권장 접근:

- 관계와 상태는 SQLite에 저장한다.
- 원본 파일, 큰 artifact, raw tool log는 file store에 저장한다.
- source chunk와 embedding은 별도 index로 관리한다.
- 향후 organization workspace를 위해 repository/storage interface를 분리한다.

## 9. 주요 불변 조건

- 모든 TaskSession은 반드시 Project에 속한다.
- 모든 WorkflowRun은 반드시 TaskSession에 속한다.
- 모든 AgentStepRun은 반드시 WorkflowRun에 속한다.
- Project scope MemoryEntry의 owner_id는 project_id여야 한다.
- User scope MemoryEntry는 approved 상태가 되기 전 retrieval에 사용하지 않는다.
- Organization scope MemoryEntry는 approved 상태와 권한 확인 없이는 retrieval에 사용하지 않는다.
- Artifact와 MemoryEntry는 최소 하나 이상의 source_refs 또는 생성 step reference를 가져야 한다.
- Web Source는 내부 source와 구분되어야 하며 citation 없이 최종 보고서의 근거로 사용하지 않는다.
- WorkflowRun은 실행 당시 template version 또는 snapshot을 보존해야 한다.

## 10. 추후 확장 포인트

- OrganizationWorkspace entity
- ProjectMember entity
- RoleBinding/RBAC
- SharedKnowledgeStore
- MCPServerConfig
- ToolPermissionPolicy
- AuditLog
- SyncState
- ConflictResolution
- TemplateMarketplace
