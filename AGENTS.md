# AGENTS.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

## Project-Specific Rules

myspace(=apex)는 책 출판·소설 집필·개인 코딩처럼 **장기간 이어가는 개인 프로젝트**를 중심으로 동작하는 Electron 데스크톱 AI 워크스페이스(local-first)입니다. 운영 문서는 `docs/`에, 기획·설계 기준은 `docs/planning/`에, 화면 프로토타입은 `docs/design/`에 있습니다.

### 문서 라우팅

- `docs/current-work.md`: 병렬 작업 조정판. 활성 세션, worktree/브랜치 소유권, 통합 대기열, 충돌 주의 영역을 확인합니다.
- `docs/work-items/*.md`: 태스크별 목표, 성공 기준, 범위, 진행 로그, 검증 계획. 병렬 작업의 상세 맥락은 여기에 둡니다.
- `docs/project-status.md`: 전체 구현 상태와 다음 우선순위. "다음 작업", "현재 상태", "마일스톤" 관련 질문에 답할 때 확인합니다.
- `docs/milestones/*.md`: 관련 마일스톤의 Goal, Task, 트러블슈팅. 구현 대상 마일스톤이 정해진 뒤 필요한 문서만 확인합니다.
- `docs/known-risks.md`: 알려진 장기 제약과 위험. 작업이 해당 위험과 맞닿을 때만 확인합니다.
- `docs/verification-log.md`: 누적 검증 이력. 과거 검증 결과가 필요하거나 새 검증 이력을 추가할 때만 확인합니다.
- `docs/doc-management.md`: 문서별 책임과 갱신 규칙. 문서 구조나 갱신 위치가 헷갈릴 때 확인합니다.
- `docs/planning/`: 비전·제품 정의·화면 스펙·데이터 모델·런타임·API 계약 등 **기획·설계 기준**의 단일 출처. 진입점은 `docs/planning/README.md`입니다. "무엇을 왜 만드는지", 엔티티·실행 흐름·API 계약을 확인할 때 봅니다. 이 문서들을 고칠 때는 `docs/planning/maintenance.md`의 갱신 규칙을 따릅니다.
- `docs/design/`: 화면 구성과 UI 흐름 프로토타입(React/JSX + `styles.css`). UI·화면 흐름 작업에서 확인합니다.
- `docs/superpowers/`: 작업 단위 plan·spec(`plans/`, `specs/`). 특정 작업의 설계·계획 맥락이 필요할 때 봅니다.
- 빌드/의존성/스택 변경 전에는 `docs/build-and-dependencies.md`를 먼저 확인하고, 값을 바꾸면 그 문서도 갱신합니다.

### 작업 시작 규칙

- 구현에 들어갈 때 `docs/current-work.md`에서 활성 세션, 통합 대기열, 충돌 주의 영역을 먼저 확인합니다. 필요한 경우 `docs/project-status.md`에서 관련 마일스톤을 확인한 뒤 해당 마일스톤 문서, 관련 기획(`docs/planning/`), 코드, 작업 트리를 확인합니다.
- 마일스톤 작업, 다단계 작업, 여러 영역에 걸친 기능/버그 작업은 별도 worktree와 `task/<milestone-or-area>-<slug>` 브랜치에서 진행합니다. 기본 경로는 `../apex.worktrees/<task-slug>`입니다.
- 병렬 작업을 시작할 때 `docs/work-items/template.md`를 복사해 태스크 문서를 만들고, `docs/current-work.md`의 `Active Sessions`에 task, worktree, branch, owner, 상태를 등록합니다. 단일 파일의 사소한 수정이나 문서만의 작은 변경은 생략할 수 있습니다.
- 병렬 작업 중 상세 진행 로그와 중간 검증 결과는 해당 `docs/work-items/*.md`에 기록합니다. `docs/project-status.md`와 `docs/verification-log.md`는 통합 시점에 필요한 내용만 갱신합니다.
- 기능 구현이나 제약 해소가 끝나면 `docs/current-work.md`의 상태 또는 `Integration Queue`를 갱신하고, 통합 후 해당 마일스톤 문서와 `docs/verification-log.md`를 함께 갱신합니다. 작은 단발 작업은 영향받은 문서만 갱신합니다. 상태 요약이나 우선순위가 바뀐 경우에만 `docs/project-status.md`도 갱신합니다.

### 화면 구현 워크플로 (디자인 우선)

- 화면(UI·화면 흐름) 작업은 코드부터 작성하지 않습니다. `docs/design/`의 프로토타입과 `docs/planning/03-wireframe-hifi-prd.md`로 화면 구성을 먼저 검토·확정한 뒤 코드로 구현합니다.
- 순서: ① `docs/design/`에서 대상 화면을 검토합니다(없으면 먼저 작성·보강). → ② 화면 구성·상태·인터랙션을 확정합니다. → ③ 확정된 디자인을 코드로 구현합니다.
- 디자인이 확정되기 전에는 화면 코드 구현을 시작하지 않습니다. 검토 중 생긴 의문이나 선택지는 코드가 아니라 디자인 단계에서 정리합니다.
- 화면 구성의 단일 기준은 `docs/design/`입니다. 구현 중 디자인과 차이가 생기면 디자인을 먼저 갱신한 뒤 코드를 맞춥니다.

### 핵심 구조

- Electron 데스크톱 앱(local-first)입니다. FE는 React/JSX이고, 현재 `docs/design/`의 인메모리 프로토타입(`data.js` + `app.jsx`)이 동작 모델입니다. BE는 FE가 호출할 서버 계층으로 `docs/planning/07-backend-api.md`에 **초안** 상태입니다.
- 핵심 개념(Project / Phase / Task / Result / Agent Instance, Container·Execution Loop)과 엔티티·필드·관계의 단일 출처는 `docs/planning/05-data-model.md`, 시간 축 데이터 흐름은 `docs/planning/06-runtime-execution.md`입니다. 구조를 바꾸기 전에 이 두 문서를 먼저 확인합니다.
- 구현 착수 전이므로 실제 코드 모듈 경계(FE/BE 디렉토리, 빌드 타깃)는 구현을 시작할 때 이 절과 `docs/build-and-dependencies.md`에 보강합니다.

### 검증

- 구현 전 단계: 문서/기획 변경은 정적 확인으로 충분합니다. 프로토타입은 `cd docs/design && python3 -m http.server`로 띄워 `apex-myspace.html`·`apex-screens.html`을 육안 확인합니다.
- 빌드/테스트 명령은 스택이 정해지면 `docs/build-and-dependencies.md`를 단일 출처로 채우고, 코드 변경 시 그 기준을 따릅니다. 여기에 적은 실행 경로·명령은 실제와 맞춰 둡니다.
- 문서만 바꾼 경우 빌드는 필수가 아닙니다.

### 커밋/작업 트리

- 커밋 메시지는 Conventional Commit 규칙을 따릅니다.
- 작업 전후 `git status --short`로 기존 변경과 새 변경을 구분합니다.
- 병렬 구현은 기본 저장소의 `main`에서 직접 진행하지 않고, 태스크별 worktree에서 구현한 뒤 `main`에 순차 통합합니다.
- 같은 파일이나 전역 문서를 수정할 가능성이 높은 태스크는 동시에 진행하지 않고 `docs/current-work.md`의 `Conflict Watch`에 선후행 관계를 기록합니다.
- 사용자가 만든 미추적 파일, 로컬 설정, 도구 아티팩트는 요청 없이 삭제하거나 되돌리지 않습니다.
