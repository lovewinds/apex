# Project Status

최종 갱신: 2026-06-06

이 문서는 전체 현황을 빠르게 파악하기 위한 현황판입니다. 병렬 작업 현황은 `docs/current-work.md`, 태스크별 세부 맥락은 `docs/work-items/*.md`, 누적 검증 이력은 `docs/verification-log.md`, 장기 제약과 위험은 `docs/known-risks.md`를 확인합니다. 기획·설계 기준은 `docs/planning/`(진입: `docs/planning/README.md`)입니다.

## 읽기 순서

| 필요한 정보 | 먼저 볼 문서 |
|-------------|--------------|
| 병렬 작업 현황과 충돌 위험 | `docs/current-work.md` |
| 태스크별 목표/범위/검증 계획 | `docs/work-items/*.md` |
| 전체 구현 상태와 다음 우선순위 | 이 문서 |
| 마일스톤별 목표/작업/트러블슈팅 | `docs/milestones/*.md` |
| 기획·설계 기준(개념·엔티티·화면·API) | `docs/planning/` |
| 화면 구성과 UI 흐름 | `docs/design/` |
| 빌드/실행/스택 기준 | `docs/build-and-dependencies.md` |
| 누적 검증 이력 | `docs/verification-log.md` |
| 장기 제약과 위험 | `docs/known-risks.md` |
| 문서 운영 규칙 | `docs/doc-management.md` |

## 프로젝트 기준

| 항목 | 현재 값 |
|------|---------|
| 프로젝트명 | `apex` (제품명 `myspace`) |
| 한 줄 정의 | 장기간 이어가는 개인 프로젝트(책 출판·소설 집필·개인 코딩)를 위한 AI 워크스페이스 |
| 플랫폼 | Electron 데스크톱 (local-first) |
| FE | React/JSX — 현재 `docs/design/`의 인메모리 프로토타입(`data.js` + `app.jsx`)이 동작 모델 |
| BE | FE가 호출할 서버 계층 — `docs/planning/07-backend-api.md`에 **초안** |
| 데이터 모델 단일 출처 | `docs/planning/05-data-model.md` |
| 런타임 흐름 단일 출처 | `docs/planning/06-runtime-execution.md` |
| 현재 단계 | 기획·제품 정의·프로토타입 정리 완료, **구현 착수 전** |

## 현재 병렬 작업

- 활성 세션: 없음
- 통합 대기열: 없음
- 충돌 주의 영역: 없음
- 진행 중인 마일스톤: 없음 (구현 마일스톤 정의 전)
- 세부 작업 컨텍스트: 필요 시 `docs/work-items/*.md`에 기록

## 다음 우선순위

1. 구현 착수를 위한 마일스톤 정의(`docs/milestones/`에 `m001~` 생성). R0 범위는 [`02` R0 범위](planning/02-product-definition/02-mvp-scope.md)와 [기능 로드맵](planning/02-product-definition/11-feature-priority.md) 기준.
2. 빌드/스택 확정 후 `docs/build-and-dependencies.md`에 실제 실행·빌드 명령 기록(현재는 프로토타입 정적 서버만).
3. `docs/planning/07-backend-api.md` 초안 확정(FE↔BE 계약 고정 후 구현 시작).

## 현재 구현 상태 요약

| 영역 | 상태 | 요약 | 다음 확인 문서 |
|------|------|------|----------------|
| 기획/제품 정의 | `Done` | 비전·R0 범위·정보 구조·화면별 역할·정책·로드맵 정리 | `docs/planning/01-project-overview.md`, `docs/planning/02-product-definition.md` |
| 화면 스펙(PRD) | `Done` | S01–S20 화면 스펙, 컴포넌트, 상태, 비주얼 방향 | `docs/planning/03-wireframe-hifi-prd.md` |
| 데이터 모델 | `Done(초안)` | 핵심 체인·Enum·저장 레이아웃·불변조건 단일 출처 | `docs/planning/05-data-model.md` |
| 런타임/실행 흐름 | `Done(초안)` | 제안→실행→반영 데이터 흐름 + API touchpoint | `docs/planning/06-runtime-execution.md` |
| 디자인 프로토타입 | `Partial` | R0 화면 라이브 + 일부 인터랙션 scripted/static | `docs/design/` |
| BE API | `Draft` | 계층별 엔드포인트·스키마 초안, 확정 전 | `docs/planning/07-backend-api.md` |
| FE 구현 | `Todo` | 미착수 (프로토타입→제품 코드 이전 전) | — |
| BE 구현 | `Todo` | 미착수 (API 계약 확정 후) | — |

## 마일스톤 현황

아직 정의된 마일스톤 없음. 구현 착수 시 `docs/milestones/m000-template.md`를 복사해 `m001~`을 만들고 아래 표에 등록합니다.

| 마일스톤 | 상태 | 상세 문서 | 최근 기준 |
|----------|------|-----------|-----------|
| — | — | — | — |

## 상태 표기

| 상태 | 의미 |
|------|------|
| `Done` | 기준 문서가 확정되어 단일 출처로 사용할 수 있음 |
| `Done(초안)` | 단일 출처로 작성됐으나 구현/검토 과정에서 바뀔 수 있는 초안 |
| `Partial` | 일부 흐름은 있으나 실제 사용을 위해 추가 작업·검증이 필요함 |
| `Draft` | 확정 전 초안 |
| `Todo` | 모델이나 문서상 필요하지만 아직 시작되지 않음 |

마일스톤 상태는 `시작 전`, `진행 중`, `완료`, `보류`를 사용합니다.
