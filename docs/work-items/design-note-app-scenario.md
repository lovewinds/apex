# 로컬 노트 앱 예시 — "마일스톤 N" → 기능 단위 Phase 시나리오

최종 갱신: 2026-06-10

## Summary

- 태스크 ID: `20260610-design-note-app-scenario`
- 관련 마일스톤: 없음 (구현 전 — 디자인·기획 예시 콘텐츠)
- Worktree: `../apex.worktrees/design-note-app-scenario`
- Branch: `task/design-note-app-scenario` (기준 커밋 `3fb7a3b` = `task/design-conversation-first-layout` HEAD)
- Owner: Claude Code 세션 (사용자: Jiwan Kim)
- Status: `Merged` (2026-06-10, `task/design-conversation-first-layout`에 rebase(ff) 통합 — data.js 커밋 `05fcd07`)

## Goal

- 목표: `p-coding`(로컬 노트 자동 정리 앱) 예시의 구현 Phase를 "마일스톤 1" 같은 순번 이름 대신 기능(수직 슬라이스) 이름으로 재구성하고, PhaseStatus 3종(done/active/not_started)을 시연하는 중간 구현 Phase 3개를 상세 데이터로 채운다.
- 성공 기준:
  - `docs/design/data.js`의 p-coding이 5-Phase 구조(요구사항·설계 / 노트 인덱싱 / 태그 자동 분류 / 요약·검색 / 릴리스)로 렌더되고 콘솔 에러 0.
  - `docs/planning/03-wireframe-hifi-prd/12-prototype-content.md` §12.1·12.2·12.7이 같은 시나리오로 동기화.
  - `grep -rn "마일스톤 1" docs/design docs/planning/03-wireframe-hifi-prd` 출력 없음.

## Scope

- In scope: `docs/design/data.js` p-coding 절, `docs/planning/03-wireframe-hifi-prd/12-prototype-content.md` §12.1·12.2·12.7.
- Out of scope: 코딩 템플릿 정의(`TEMPLATES.coding`, `02-product-definition/03-representative-projects.md` §3.3) — '마일스톤 구현' 등 템플릿 표기는 유지.
- 예상 수정 영역: `docs/design/data.js`(407~475행 부근), `docs/planning/03-wireframe-hifi-prd/12-prototype-content.md`.
- 충돌 주의 영역: 메인 체크아웃(`task/design-conversation-first-layout`)에 `docs/design/data.js`·`minimap.jsx`·`styles.css` 미커밋 변경 존재 — 통합 시 data.js 충돌 가능.

## Context

- 반드시 볼 문서: 승인된 계획(`~/.claude/plans/abstract-mapping-pumpkin.md`), `docs/planning/05-data-model/02-enums.md`(PhaseStatus), `docs/planning/maintenance.md`(정합 순서: 기준 먼저 → 프로토타입).
- 반드시 볼 코드: `docs/design/data.js`(p-essay t2의 result 객체 패턴), `docs/design/minimap.jsx`(rail 렌더러).
- 기획·설계 기준: Phase 이름 = 기능 이름, 구현→리뷰→디버깅은 Phase 내부 Task 사이클, not_started Phase는 Task 없음(Container Loop 미실행).

## Verification

- 우선 실행: `node --check docs/design/data.js` (문법), grep 표기 정합.
- 완료 전 실행: `cd docs/design && python3 -m http.server` → `apex-myspace.html`(rail 미니맵 5 Phase, 분류 코드 리뷰 running), `apex-screens.html`(dag 캔버스) 육안 확인.
- 수동 확인: 대화 메시지(Phase 확정·Container Loop 진입점) 자연스러움.

## Progress Log

| 일시 | 내용 | 검증 |
|------|------|------|
| 2026-06-10 | worktree 생성(`3fb7a3b` 기준), 작업 시작 | 없음 |
| 2026-06-10 | `12-prototype-content.md` §12.1·12.2·12.7 갱신 — 기능 단위 Phase 명명 원칙 + 중간 구현 Phase 3개 예시 | grep "마일스톤 1" → docs/design·03-wireframe-hifi-prd 0건 |
| 2026-06-10 | `data.js` p-coding 절 갱신 — 5-Phase, Task 11개(c3 result 객체, c9 steps·병렬 그룹), 대화 5건, 승인·지식 정합화 | `node --check` OK |
| 2026-06-10 | headless Chrome 렌더 검증 | `apex-myspace.html` p-coding: rail 미니맵 5 Phase(2/2·4/4·2/4·0/0·0/1), 분류 코드 리뷰 running+병렬 태그, Phase 확정·Container Loop 진입 대화 메시지 표시, 페이지 콘솔 에러 0. `apex-screens.html` 렌더 정상, Uncaught 0 |
| 2026-06-10 | `task/design-conversation-first-layout`에 rebase 방식으로 통합(머지 커밋 없음, data.js 커밋 `05fcd07`) — data.js p-coding 절 충돌을 시나리오 본문 + `402ce97` 구조 변경(minimapStyle 제거, Phase/Task `updated` 상대시간) 결합으로 해소 | `node --check` OK, 충돌 마커 0, grep "마일스톤 1·minimapStyle" 0건, headless 렌더(통합 미니맵)에서 5 Phase·상대시간·병렬 그룹 확인 |

## Completion Notes

- 변경 요약: p-coding 구현 Phase를 "마일스톤 1" 순번 대신 기능 이름(노트 인덱싱 done / 태그 자동 분류 active / 요약·검색 not_started)으로 재구성. 구현→리뷰→디버깅은 Phase 내부 Task 사이클로. 기획 예시(§12.1·12.2·12.7)와 프로토타입 데이터 동기화.
- 남은 후속 작업: 코딩 템플릿 정의(`TEMPLATES.coding.flow`, `02-product-definition/03-representative-projects.md` §3.3)는 범위 외로 유지 — 템플릿 흐름('마일스톤 구현/코드 리뷰/디버깅' Phase 분리)을 새 원칙에 맞출지는 별도 결정 필요.
- 통합 시 주의점: `task/design-conversation-first-layout`에 rebase 통합 완료 — 이후 main 통합은 그 브랜치 단위로 진행. main 통합 시 `docs/verification-log.md`에 검증 1줄 기록.
