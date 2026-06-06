> 상위 문서: [05. 데이터 모델](../05-data-model.md)

## 2. 주요 Enum

데이터 모델 전반에서 쓰는 열거형. 상태 어휘는 [02 §8.1 Task State](../02-product-definition/08-task-execution-policy.md#81-task-state) 및 각 정책 절과 정합한다.

### 2.1 PhaseStatus

```txt
not_started   # 아직 시작 전
active        # 진행 중
in_review     # 모든 하위 Task가 완료되어 사용자 확정을 기다리는 상태
done          # 사용자가 수동 확정해 닫음
```

- **`active → in_review`** — 하위 Task가 모두 `completed`가 되면 Phase는 자동으로 `in_review`(확정 대기)로 전환된다.
- **`in_review → active`** — 확정 대기 중 어떤 Task가 다시 실행되거나(`running` 등) 새 Task가 추가되면 다시 `active`로 되돌아간다.
- **`in_review → done`** — `done`(완료)은 사용자 수동 확정이며 자동으로 닫히지 않는다([§3.2](./03-phase-task-agent.md#32-phase)).

### 2.2 TaskState

[02 §8.1](../02-product-definition/08-task-execution-policy.md#81-task-state)의 단일 출처를 그대로 따른다.

```txt
not_started          # 실행 조건 미준비
proposal_pending     # Task 제안(Container Loop) 산출, 사용자 승인 대기
ready                # 실행 가능
running              # 실행 중 (Execution Loop 활성)
waiting_user_input   # 사용자 답변 필요
waiting_approval     # Result 확정 또는 자료 반영 승인 대기
blocked              # 자료/결정 부재로 진행 불가
completed            # Task Result 확정 완료
archived             # 현재 흐름에서 제외
```

### 2.3 AgentStepStatus

```txt
pending      # 아직 시작 안 함
running      # 진행 중 (잠금 — 이동하려면 중단/일시정지)
completed    # 완료 (고정)
blocked      # 진행 불가
failed       # 실패
skipped      # 건너뜀 (실행 진행자 능동 조율)
```

### 2.4 ExecutionStatus (TaskExecution)

```txt
running
waiting_user
waiting_approval
completed
failed
cancelled
```

### 2.5 ResultState (TaskResult)

```txt
draft        # 실행 산출, 사용자 확정 전
confirmed    # 사용자 확정 완료 (= Task completed)
failed       # 실행 실패 — 발생한 changes는 노출, 확정/거부 선택
```

### 2.6 ChangeOperation (ResultChange)

```txt
create   # 새 자료 생성
update   # 기존 자료 수정
append   # 기존 자료에 추가
delete   # 자료 삭제
```

### 2.7 AgentInstanceSource

```txt
template     # 템플릿 default agent pick에서 옴
proposal     # Task 제안(Container Loop)에서 옴
user         # 사용자가 직접 추가
```

### 2.8 ExecutionEventType (S20 콘솔)

```txt
agent_request        # 실행 진행자 → 에이전트 의뢰 (📨)
agent_response       # 에이전트 → 완료 응답 (✅, =AgentResult 롤업)
step_transition      # 단계 전환
conductor_message    # 진행자 ↔ 사용자 대화
user_intervention    # 능동 조율 (재지시·우선순위·skip·지침 주입·pause/resume)
permission_request   # 실시간 허용 요청 (⚠) — R0 2단계 허용
clarification        # 명확화 질문
```

### 2.9 MemoryScope

```txt
project      # 프로젝트 한정 (저위험은 자동 저장 가능)
user         # 사용자 전역 (승인 필요)
# organization — MVP 제외, 향후 확장
```

### 2.10 MemoryStatus

```txt
candidate    # Result에서 추출된 후보
auto_saved   # project 저위험 자동 저장
proposed     # 승인 대기 (주로 user scope)
approved      # 승인됨
rejected
superseded   # 다른 메모리로 대체됨
```

### 2.11 ApprovalType

```txt
result_confirm     # Task Result 확정
memory_save        # 메모리 저장 (특히 user scope)
data_apply         # 자료 반영 (낮은 위험)
file_conflict      # 외부 변경 충돌 처리
tool_permission    # 도구/MCP 사용 허용 (R0 2단계)
task_proposal      # Task 제안 승인 (proposal_pending)
```

### 2.12 RiskLevel / Impact

```txt
low | medium | high
```

> 프로토타입은 `approval.impact`(low/medium/high)로 표현한다.

### 2.13 SyncState (FileSyncState / KnowledgeItem)

```txt
synced              # 동기화됨
conflict            # 앱 편집 중 자료가 외부에서 변경됨 (충돌 가능)
external_modified   # 외부에서 변경됨 (재인덱싱 대상)
```

### 2.14 KnowledgeItemType

```txt
doc      # 문서 (Markdown 자료)
folder   # 하위 항목을 가지는 폴더
```
