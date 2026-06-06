> 상위 문서: [02. 제품 정의와 정보 구조](../02-product-definition.md)

## 6. 정보 구조

> 아래는 논리적 정보 구조(소유 트리)다. 각 엔티티의 **필드 수준 정의·불변조건**은 [05. 데이터 모델](../05-data-model.md)이 단일 출처다.

앱의 논리적 정보 구조는 다음과 같다.

```txt
Workspace
  User Memory
    - 글쓰기 스타일
    - 코딩 스타일
    - 선호 리뷰 기준
    - 반복 프로젝트 방식
    - 승인된 개인 규칙

  System Agent Catalog (전역, versioned, 불변)
    - 글 작성 에이전트 v0.x
    - 비평 에이전트 v0.x
    - 퇴고 에이전트 v0.x
    - 조사 에이전트 v0.x
    - 인터뷰 에이전트 v0.x
    - 검증 에이전트 v0.x
    - 리뷰 에이전트 v0.x
    - 디버깅 에이전트 v0.x
    - 플롯 / 캐릭터 / 문체 에이전트 v0.x
    - 코딩 에이전트 v0.x

  Project Type Templates
    Book Publishing Template
      - knowledge schema
      - phase structure
      - phase별 초기 task
      - default agent picks (from catalog)
      - artifact types

    Novel Writing Template
      - (동일 구조)

    Coding Project Template
      - (동일 구조)

  Projects
    Project
      - project metadata
      - selected template
      - project-local template copy
      - (선택) project default agent layer
      - knowledge schema instance
      - phases: [ Phase ]
      - artifacts
      - project memory
      - approvals
      - file sync state

      Phase
        - name, goal, status
        - tasks: [ Task ]   (선형 순서)

      Task
        - name, goal, depends_on
        - agent_instances: [ Agent Instance ]
        - dag                              # 내부 Agent 실행 흐름
        - children: [ Task ]?              # 재귀 (옵션)
        - state
        - executions: [ Task Execution ]   # 0..N
        - result?                          # 완료 시 채워짐

      Agent Instance
        - base: { catalog_id, version }
        - edits: { add, replace, remove }

      Task Execution
        - started_at, finished_at
        - used_agent_instances
        - used_input_versions
        - log_ref, result_ref

      Result
        - summary
        - changes: [ { target, operation, diff_or_content_ref } ]
        - new_artifacts
        - decision?
```

핵심 원칙:

- 템플릿은 시작점이고, 실제 프로젝트는 템플릿의 local copy를 가진다.
- 프로젝트별 수정은 원본 템플릿을 즉시 변경하지 않는다.
- 프로젝트에서 검증된 개선은 향후 template improvement proposal로 승격될 수 있다.
- Agent는 System Catalog에 versioned 원본으로 존재하고, Task에 배정되는 것은 Agent Instance (원본 + 수정 사항) 다.
- Agent Instance의 원본 버전은 잠겨 있으며, 원본 갱신은 알림으로만 표시된다.
- 자식 Task는 부모 Task의 Agent Instance를 자동 상속, 추가 수정 사항 가능.

### 6.1 프로젝트 내부 내비게이션 (드릴다운 모델, 2026-06-02)

데이터는 `Project → Phase → Task(재귀) → Result` 로 중첩되고, 화면 내비게이션도 이 포함 관계를 **드릴다운(zoom)** 으로 그대로 반영한다. 사용자는 두 상태만 구분한다.

- **지도(map) — Flow 탭.** Phase+Task 구조를 한눈에 보고 수정한다(구 "Canvas"). 우측 상세 패널 없음.
- **작업공간(workspace) — Task 안.** Flow에서 Task를 클릭하면 그 Task **안으로 드릴인**한다. 전체폭 작업공간에 하위 탭(상세/에이전트/자료/실행/Result/이력)이 있다. 자식 Task로 더 깊이 드릴인하면 경로가 한 단계 깊어진다(재귀).

원칙:

- **빵부스러기(`프로젝트 ▸ Phase N ▸ Task ▸ …`)** 가 현재 위치를 항상 표시하고 상위 복귀 경로가 된다 — 위치를 잃지 않는다.
- **실행 콘솔·제안 검토는 전역 모드가 아니라** 현재 들어와 있는 Task/컨테이너에 **종속된 하위 모드**다. 빠져나오면 요청한 자리로 복귀한다.
- 사용자 노출 용어 매핑(01 §7.9)은 불변 — "Flow"는 지도 탭의 라벨일 뿐 새 개념이 아니다.

