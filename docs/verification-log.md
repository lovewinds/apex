# Verification Log

최종 갱신: 2026-06-06

검증 이력은 최신순으로 기록합니다. 마일스톤 문서에는 해당 마일스톤의 대표 검증만 요약하고, 누적 로그는 이 문서를 기준으로 확인합니다. 구현 착수 전 단계에서는 문서/구조 변경의 정적 확인과 프로토타입 정적 서버 스모크가 주된 검증입니다.

| 일시 | 범위 | 명령/방법 | 결과 | 비고 |
|------|------|-----------|------|------|
| 2026-06-06 | 프로젝트 관리 정책 도입 (baby-assistant식 progressive-disclosure 구조 이식) | 정적 확인 (구조·링크 점검) | Pass | `AGENTS.md`를 범용 가이드(Part A) + 프로젝트 규칙(Part B) anchor로 재작성. 기획 문서 01~07 + 하위 폴더를 `docs/planning/`으로 이동(기존 AGENTS.md 본문은 `docs/planning/README.md`로 이전). 운영 문서 신설: `project-status`·`current-work`·`build-and-dependencies`·`known-risks`·`verification-log`·`doc-management` + `work-items/`·`milestones/` 템플릿. `docs/design/`·`docs/superpowers/`는 `docs/` 레벨 유지. |
