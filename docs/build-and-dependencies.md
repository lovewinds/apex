# Build & Dependencies Guide

최종 갱신: 2026-06-06

## 현재 상태

**구현 착수 전.** 별도 빌드 시스템(패키지 매니페스트·번들러·테스트 러너)은 아직 없습니다. 현재 산출물은 기획·설계 문서(`docs/planning/`)와 React/JSX 인메모리 프로토타입(`docs/design/`)뿐이며, 프로토타입은 빌드 없이 정적 서버로 실행합니다. 실제 빌드·테스트·패키징 명령은 스택이 확정되면 이 문서에 단일 출처로 채웁니다.

## 프로토타입 실행

빌드 단계 없이 브라우저에서 바로 확인합니다(JSX는 Babel standalone, CSS·데이터는 외부 파일 로드).

```bash
cd docs/design && python3 -m http.server
```

- 메인 프로토타입: 브라우저에서 `apex-myspace.html`
- 스크린 카탈로그(R0 화면 전체 아트보드): `apex-screens.html`
- 화면 카탈로그 매니페스트는 `docs/design/screen-catalog.js`, 렌더러는 `docs/design/screens-catalog.jsx`.
- 인터랙션 상태 배지: `live`(실제 동작) / `scripted`(미리 정한 데모) / `static`(표시만).

## 계획 스택

확정 전. 현재까지의 방향:

| 항목 | 현재 방향 | 비고 |
|------|-----------|------|
| 플랫폼 | Electron 데스크톱 (local-first) | `docs/planning/01-project-overview.md` |
| FE | React/JSX | 프로토타입(`docs/design/`)이 동작 모델. 번들러·빌드 타깃 미정 |
| BE | FE가 호출할 서버 계층 | `docs/planning/07-backend-api.md` **초안** |
| 저장 | local-first 저장 레이아웃 | `docs/planning/05-data-model/06-storage-invariants.md` |

## Version Upgrade Checklist

스택과 의존성이 도입되면 채웁니다(런타임·번들러·핵심 라이브러리 버전 호환 체인). 구현 착수 전에는 항목 없음.

## 갱신 규칙

- 런타임/번들러/패키징 타깃이나 라이브러리 버전을 도입·변경하면 같은 커밋에서 이 문서를 갱신합니다.
- 여기 적은 실행 경로·명령은 실제와 일치시켜 둡니다(현재는 프로토타입 정적 서버 실행만 유효).
