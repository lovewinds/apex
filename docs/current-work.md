# Current Work

최종 갱신: 2026-06-10

이 문서는 병렬 작업 조정판입니다. 각 세션의 상세 목표, 성공 기준, 진행 로그는 `docs/work-items/*.md`에 기록하고, 이 문서에는 동시에 진행 중인 작업의 소유권과 충돌 위험만 유지합니다.

## Active Sessions

현재 활성 병렬 세션 없음.

| Task | Worktree | Branch | Owner | Status | Last Verification |
|------|----------|--------|-------|--------|-------------------|
| — | — | — | — | — | — |

## Integration Queue

| Task | Branch | Required Before Merge | Status |
|------|--------|-----------------------|--------|
| 대화 중심 레이아웃 + 노트 앱 시나리오 (`05fcd07` rebase 통합) | `task/design-conversation-first-layout` | — | Waiting (main 통합 대기) |

## Conflict Watch

활성 충돌 주의 영역 없음. (`task/design-note-app-scenario`의 data.js 충돌은 rebase 통합(`05fcd07`)에서 해소 — 상세는 [work-items/design-note-app-scenario.md](work-items/design-note-app-scenario.md).)

| Area | Owner Task | Notes |
|------|------------|-------|
| — | — | — |

## Worktree Convention

- 기본 저장소(`/Users/ariens/source/apex`)의 `main`은 통합 전용으로 유지합니다.
- 병렬 태스크는 sibling worktree에서 진행합니다: `../apex.worktrees/<task-slug>`.
- 브랜치는 `task/<milestone-or-area>-<slug>` 형식을 사용합니다.
- 예시:

```bash
git worktree add ../apex.worktrees/m001-fe-shell -b task/m001-fe-shell main
```

## Operating Rules

- 작업 시작 시 `docs/work-items/template.md`를 복사해 태스크 문서를 만들고, 이 문서의 `Active Sessions`에 worktree와 브랜치를 등록합니다.
- 작업 중 상세 진행 로그와 검증 결과는 해당 태스크 문서에만 적습니다.
- `docs/project-status.md`와 `docs/verification-log.md`는 병렬 세션이 수시로 수정하지 않고, 통합 시점에 필요한 내용만 정리합니다.
- 같은 코드 영역이나 전역 문서, 기획·설계 기준(`docs/planning/`)을 만지는 태스크는 `Conflict Watch`에 기록하고, 선후행 관계를 정한 뒤 진행합니다.
- 작업 완료 후 통합 담당 세션이 `Integration Queue`를 기준으로 `main`에 순차 병합하고, 병합 후 검증 결과를 `docs/verification-log.md`에 1회 기록합니다.
