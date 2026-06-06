# Documentation Management

최종 갱신: 2026-06-06

문서는 progressive disclosure를 기준으로 관리합니다. 기본 진입점(`AGENTS.md`)은 짧게 유지하고, 누적 이력과 세부 맥락은 필요한 문서로 내려 보냅니다. **운영 문서**(진행 현황·작업·검증)는 `docs/` 최상위에, **기획·설계 기준**은 `docs/planning/`에, **화면 프로토타입**은 `docs/design/`에 둡니다.

## 읽기 순서

1. 현재 진행 중인 병렬 작업과 충돌 위험을 확인하려면 `docs/current-work.md`를 봅니다.
2. 전체 현황이나 다음 우선순위를 확인해야 하면 `docs/project-status.md`를 봅니다.
3. 특정 태스크의 상세 목표, 범위, 검증 계획은 `docs/work-items/*.md`를 봅니다.
4. 실제 구현에 들어갈 때는 관련 `docs/milestones/*.md`, 기획·설계 기준(`docs/planning/`), 화면 프로토타입(`docs/design/`), 코드만 추가로 확인합니다.
5. 빌드/의존성/스택 변경 전에는 `docs/build-and-dependencies.md`를 확인합니다.
6. 누적 검증과 장기 위험은 각각 `docs/verification-log.md`, `docs/known-risks.md`에서 확인합니다.

## 문서별 책임

| 문서 | 책임 |
|------|------|
| `docs/current-work.md` | 활성 병렬 세션, worktree/브랜치 소유권, 통합 대기열, 충돌 주의 영역 |
| `docs/work-items/*.md` | 태스크별 목표, 성공 기준, 범위, 컨텍스트, 진행 로그, 검증 계획 |
| `docs/project-status.md` | 전체 상태 요약, 현재 진행 마일스톤, 다음 우선순위, 문서 라우팅 |
| `docs/milestones/*.md` | 마일스톤별 Goal, Task, 트러블슈팅, 대표 검증 |
| `docs/verification-log.md` | 누적 검증 이력 |
| `docs/known-risks.md` | 장기 제약, 위험, 수용/완화 상태 |
| `docs/build-and-dependencies.md` | 빌드 환경, 실행 방법, 의존성, 버전 호환성 |
| `docs/planning/` | 비전·제품 정의·화면 스펙·데이터 모델·런타임·API 계약 등 기획·설계 기준의 단일 출처(진입: `docs/planning/README.md`). 묶음을 고치는 규칙은 `docs/planning/maintenance.md` |
| `docs/design/` | 화면 구성과 UI 흐름의 단일 기준(React/JSX 프로토타입) |
| `docs/superpowers/` | 작업 단위 plan·spec(`plans/`, `specs/`) |

## 갱신 규칙

- 새 병렬 작업을 시작하면 `docs/current-work.md`의 `Active Sessions`에 task, worktree, branch, owner, 상태를 등록합니다.
- 마일스톤 작업, 다단계 작업, 여러 영역에 걸친 기능/버그 작업은 `docs/work-items/template.md`를 복사해 태스크 문서를 만들고, 목표/성공 기준/범위/검증 계획을 기록합니다.
- 병렬 작업 중 상세 진행 로그와 중간 검증 결과는 해당 `docs/work-items/*.md`에 기록합니다.
- 병렬 세션은 `docs/project-status.md`와 `docs/verification-log.md`를 수시로 수정하지 않습니다. 통합 담당 세션이 병합 시점에 필요한 전역 상태와 누적 검증만 정리합니다.
- 작업이 끝나면 `docs/current-work.md`에서 `Integration Queue` 또는 완료 상태를 갱신하고, 통합 후 해당 마일스톤 문서와 `docs/verification-log.md`에 대표 결과를 옮깁니다.
- 상태 요약이나 우선순위가 바뀔 때만 `docs/project-status.md`를 갱신합니다.
- 장기적으로 남을 제약이 새로 생기면 `docs/known-risks.md`에 추가합니다.
- 빌드/의존성/스택(런타임, 패키징, 라이브러리 버전 등) 변경은 `docs/build-and-dependencies.md`도 함께 갱신합니다.
- 기획·설계 기준(개념, 엔티티, 화면 스펙, API 계약)이 바뀌면 `docs/planning/`의 해당 문서를 단일 출처로 먼저 갱신한 뒤 코드/프로토타입을 맞춥니다. 세부 규칙(SSOT 정합 순서, anchor↔하위 폴더, `04` 변경 이력, 프로토타입 매핑)은 `docs/planning/maintenance.md`를 따릅니다.
- 장기적으로 남을 기술 결정은 필요 시 `docs/adr/` 아래 ADR로 분리하거나 해당 마일스톤 문서의 `ADR` 절에 기록합니다.

## Worktree 운영

- 기본 저장소의 `main`은 통합 전용으로 두고, 병렬 구현은 `../apex.worktrees/<task-slug>` 아래 별도 worktree에서 진행합니다.
- 브랜치는 `task/<milestone-or-area>-<slug>` 형식을 사용합니다.
- 같은 파일이나 전역 문서를 수정할 가능성이 높은 태스크는 동시에 진행하지 않고, `docs/current-work.md`의 `Conflict Watch`에 선후행 관계를 적습니다.
- 기획·설계 기준(`docs/planning/`)이나 공유 데이터 모델을 바꾸는 작업은 병렬 충돌 위험이 크므로, 먼저 단일 출처를 확정한 뒤 의존 작업을 재개합니다.
