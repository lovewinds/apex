> 상위 문서: [02. 제품 정의와 정보 구조](../02-product-definition.md)

## 6. 정보 구조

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
        - delta: { add, replace, remove }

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
- Agent는 System Catalog에 versioned 원본으로 존재하고, Task에 배정되는 것은 Agent Instance (원본 + delta) 다.
- Agent Instance의 원본 버전은 잠겨 있으며, 원본 갱신은 알림으로만 표시된다.
- 자식 Task는 부모 Task의 Agent Instance를 자동 상속, 추가 delta 가능.

