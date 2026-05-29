> 상위 문서: [03. Wireframe & High-Fidelity PRD](../03-wireframe-hifi-prd.md)

## 12. Prototype Content Requirements

Prototype은 실제 제품 흐름을 설명할 수 있는 구체적인 예시 데이터를 사용한다.

### 12.1 Example Projects

도서 출판:

- 프로젝트명: 개인 에세이 출판
- 목표: 일과 창작을 병행하는 경험을 바탕으로 에세이 초고를 완성한다.
- 현재 상태: Phase "기획 정리" — Task "주제 선정" 진행 중 (자식 Task 3개 중 2개 완료)

소설 쓰기:

- 프로젝트명: 도시 판타지 중편
- 목표: 세계관과 인물 설정을 고정하고 1막 장면 초안을 작성한다.
- 현재 상태: Phase "플롯 설계" — Task "플롯 점검" 제안 대기

개인 코딩:

- 프로젝트명: 로컬 노트 자동 정리 앱
- 목표: Markdown 노트를 태그와 요약 기준으로 정리하는 desktop utility를 만든다.
- 현재 상태: Phase "마일스톤 구현" — Task "마일스톤 1 구현 점검" 실행 중

### 12.2 Example Phases & Tasks

도서 출판 — Phase "기획 정리"의 Task와 자식 Task 예:

```
Phase: 기획 정리
  Task: 주제 선정
    └ 자식 Task: 주제 선정을 위한 인터뷰   [completed]
    └ 자식 Task: 소재 검색                 [completed]
    └ 자식 Task: 최종 주제 선정            [running]
  Task: 글의 흐름 정하기                   [proposal_pending]
```

개인 코딩 — Phase "마일스톤 구현"의 Task:

- 마일스톤 1 구현
- 마일스톤 1 구현 점검
- 마일스톤 1 리뷰
- 마일스톤 1 디버깅

### 12.3 Example Agents (System Catalog 일부)

- 글 작성 에이전트 (System.Writer@v0.3)
- 비평 에이전트 (System.Critic@v0.2)
- 퇴고 에이전트 (System.Editor@v0.3)
- 인터뷰 에이전트 (System.Interview@v0.1)
- 조사 에이전트 (System.Search@v0.2)
- 검증 에이전트 (System.Verify@v0.1)
- 리뷰 에이전트 (System.Reviewer@v0.2)
- 플롯 설계 에이전트 (System.Plot@v0.1)
- 장면 작성 에이전트 (System.Scene@v0.1)
- 캐릭터 점검 에이전트 (System.Character@v0.1)
- 문체 퇴고 에이전트 (System.Style@v0.1)
- 코딩 에이전트 (System.Coder@v0.3)
- 디버깅 에이전트 (System.Debugger@v0.2)

### 12.4 Example 에이전트 with Delta

```
Task: "소재 검색"
Instance: 조사 에이전트
  Base: System.Search@v0.2
  Add:
    - 검색 출처 지침: 메이저 언론사 위주
  Replace:
    - tool.search: naver-news-mcp
  Remove: (없음)
```

### 12.5 Example Task 제안 (Proposal)

```
Container: "주제 선정" Task (자식 Task 제안)
Proposed tasks:
  - 주제 선정을 위한 인터뷰
      agents: [Interview, Search, Verify]
      flow: 인터뷰 → 조사 → 검증 → 결과 정리
  - 소재 검색
      agents: [Search (+delta: 메이저 언론사 위주), Reviewer]
      flow: 조사 → 리뷰 → 결과 정리
  - 최종 주제 선정
      agents: [Interview]
      flow: 인터뷰 → 결정 작성
```

### 12.6 Example Result

```
Task: 최종 주제 선정 — Execution #1 (2026-05-26)
Summary: "조사·인터뷰 결과를 종합해 도서 주제로 'AI 시대에 적응하기 위한 직장인 생존기' 선택"
Changes:
  - update knowledge/topic.md
  - create knowledge/decisions/topic-decision.md
Decision: "AI 시대에 적응하기 위한 직장인 생존기"
Memory candidates:
  - project: "주제 결정"
  - user: "주제 선정 시 시대성과 개인 경험의 교집합을 선호"
```

### 12.7 Example Approval Items

- Task 제안 검토 — "주제 선정" Task의 자식 구성 3개
- Result 확정 — "최종 주제 선정" Task의 Result
- 사용자 전역 메모리 저장 제안
- 1장 초안 자료 반영 승인
- 외부에서 변경된 `chapter-01.md` 충돌 처리
- 마일스톤 구현 점검 결과를 `milestones/m1.md`에 반영 승인

