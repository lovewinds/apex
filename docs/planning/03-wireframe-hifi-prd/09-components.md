> 상위 문서: [03. Wireframe & High-Fidelity PRD](../03-wireframe-hifi-prd.md)

## 9. 핵심 컴포넌트

### 9.1 Project List Item

정보:

- Project title
- Project type
- Status
- Waiting count (proposal + result + memory + sync)
- Sync warning
- Last updated
- Favorite indicator

상태:

- selected
- active
- proposal_pending
- waiting_user
- waiting_approval
- sync_warning
- completed
- archived

### 9.2 Template Card

정보:

- Template name
- Short description
- Knowledge schema summary
- Phase structure summary (stepper)
- Initial task examples
- Agent count
- Artifact types

상태:

- default
- hover
- selected
- disabled

### 9.3 Phase Node

정보:

- Phase title
- Status (in_progress / done / not_started)
- Phase progress (task 완료 카운트)
- Expand/collapse 상태
- Proposal pending count
- Approval pending count
- Sync warning

상태:

- collapsed
- expanded
- selected
- in_progress
- done
- has_proposal
- has_approval

### 9.4 Task Node

정보:

- Task title
- Status
- Short objective
- Assigned 에이전트 chips (수정 표시 포함)
- Input/output count
- Children count (재귀)
- Approval / proposal marker
- Sync warning

상태:

- default
- selected
- hover
- not_started
- proposal_pending
- ready
- running
- waiting_user_input
- waiting_approval
- blocked
- completed
- has_children
- sync_warning

### 9.5 에이전트 Chip

정보:

- Role name
- Base (System.X@vN) — chip 안에 작게 또는 tooltip
- 수정 표시 (수정 사항이 있을 때 작은 점 또는 별표)
- Source origin (template default / proposal / user added)

> 실행 순서는 chip(멤버십/정체성)이 아니라 **9.6 Agent Flow Step**(S05 실행 흐름)이 표현한다.

상태:

- assigned
- available
- disabled
- with_edits
- version_update_available

### 9.6 Agent Flow Step

(기존 9.5 Linear Step Row를 대체 — DAG의 사용자 친화 표현 단위)

정보:

- Step name (사용자 친화 — 예: "조사", "비평")
- 에이전트 ref
- Status
- Input refs
- Output refs
- Summary

상태:

- pending
- running
- blocked
- completed
- failed
- skipped

병렬 또는 분기 step은 시각적으로 묶어 표현한다 (예: 두 step을 같은 stage에 나란히).

편집 affordance (상태별 — [02 §8.8](../02-product-definition/08-task-execution-policy.md#88-실행-흐름-편집-범위--상태별)). **편집 모드(흐름 영역 [수정] 버튼)에 진입했을 때만** 노출한다:

- `pending` step — **drag handle** 노출(이후 순서 재정렬). 참여 에이전트 추가/제거(집합)는 흐름이 아니라 S06 Agent Assignment에서 한다 — 흐름 편집은 순서 전담.
- `running` step — **잠금**(드래그 불가). "중단/일시정지 후 이동" 힌트. 중단하면 `pending`처럼 이동 가능.
- `completed`/`failed`/`skipped` step — 고정(읽기 전용).

### 9.7 Knowledge Item Row

정보:

- Knowledge title
- Type
- Status
- Related Tasks
- Last updated (Result ref)
- Sync state
- Source path

상태:

- clean
- editing
- external_changed
- reindexing
- conflict_possible
- reindex_failed

### 9.8 Proposal Card

(신규 — Task 제안 산출물 표시 단위. S16에서 사용.)

#### Compact 모드

정보:

- Proposed node title (Task)
- Proposed 에이전트 chip 목록 (수정 표시 포함)
- Proposed agent flow 한 줄 요약
- Reason hint (advanced)
- Per-item actions: [수정] / [제외]

#### Expand (Edit) 모드 — 카드 inline 확장

정보:

- 이름 input (text)
- 목표 / 설명 textarea (선택)
- Agents list (실행 순서) + drag handle + [수정] / [제거]
- + Catalog에서 Agent 추가 (dropdown picker)
- 실행 흐름 자동 표시 (Agent 순서 기반, MVP는 선형)
- 입출력 자료 연결 (선택, 비어 있음 default)
- 카드 액션: [완료] / [취소]

전환은 같은 자리에서 height 변화. 다른 카드는 compact 유지.

#### 상태

- draft
- editing (inline expand)
- accepted
- rejected
- modified (자연어 또는 클릭 수정 후)
- highlight_pulse (자연어 수정 직후 짧은 시각 강조)

시각 톤: "초안(draft)" — dashed border, 옅은 배경. 확정 시 정식 톤(solid border)으로 전환.

### 9.8.1 Inline Edit Form (Proposal Card용)

(신규 — Proposal Card의 expand 모드를 구성하는 form 블록. 다른 곳에서 재사용 가능.)

특징:

- input, textarea, drag-reorderable list, dropdown picker, optional sections (입출력 자료) 의 조합
- 카드 안에 자연스럽게 fit. floating modal 톤 아님.
- 펼침/접힘 transition 160-220ms.

### 9.8.2 Assistant Conversation Block

(신규 — S19 Project Architect Assistant 의 메시지 영역과 입력 영역.)

정보:

- Persona header (페르소나 이름 + 현재 컨텍스트 — Phase / Task)
- Message list (user / system 구분)
- Inline status indicator (시스템 처리 중일 때)
- Anchor link (메시지 안에서 S16 항목을 가리킴, 클릭 시 scroll/highlight)
- Input area (textarea + 전송)

상태:

- idle
- collecting (의도 수렴 중)
- generating (제안 생성 중)
- editing (자연어 수정 처리 중)
- finished (확정 후 archived)

시각 톤: 가벼운 흐름. 강한 채팅 bubble은 피한다.

### 9.9 에이전트 Detail Block

(신규 — S17과 panel 양쪽에서 사용)

정보:

- Base catalog id + version
- Role summary
- Add list
- Replace list
- Remove list
- Version update notice
- Source origin

### 9.10 Approval Card

정보:

- Approval type (proposal / result / memory / sync / file write 등)
- Impact level
- Proposed action
- Reason
- Source refs (Execution / Result / Task)
- Alternatives

Actions:

- Approve
- Approve selected items (Result 부분 승인)
- Save to project only
- Reload
- Keep current edit
- Compare
- Reject

### 9.11 Result Card / Changelog Item

(신규 — Result View 와 Project Home / Recent Result 양쪽에서 사용)

Result Card 정보:

- Result summary (요약 텍스트)
- Source Execution
- Changelog items (요약)
- New artifacts count
- Decision (있을 때)
- Confirmation state (확정 / 대기)

Changelog Item 정보:

- target (knowledge item / file)
- operation (create / update / append / delete)
- short summary or diff snippet

상태:

- proposed (확정 대기)
- confirmed
- partially_confirmed
- rejected

### 9.12 Artifact Link / Artifact Card

정보:

- Artifact title
- Type
- Status
- Version
- Created by Task / Execution / Result ref
- Source count
- Applied target

Artifact types:

- Project brief
- Book outline
- Chapter draft
- Critique report
- Revision draft
- Plot outline
- Scene draft
- Implementation check
- Review report
- Debugging report
- Release note
- Completion report

### 9.13 Context Panel Tabs

Tabs:

- Detail
- Agents
- Knowledge
- Run
- Result
- History

규칙:

- tab label은 짧게 유지한다.
- badge count를 사용할 수 있다.
- panel이 좁아질 때 icon-only mode를 지원한다.
- 현재 tab은 text, border, background를 함께 사용해 구분한다.

