> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S19. Project Architect 대화 (→ S16 제안 콘솔로 통합)

> **통합됨(2026-06-02).** 별도 화면이던 "Project Architect Assistant"(우측 Right Panel의 Assistant tab)는 **[S16 제안 콘솔](./S16-proposal-review.md)의 가운데 대화 스트림**으로 통합됐다. 좌측 카드 + 우측 Assistant로 좌우 분리하던 구조는 폐기하고, **대화는 콘솔 가운데 스트림**, **정형 제안은 우측 컨펌 컬럼**에 둔다.
>
> 이 문서는 **교차 참조 안정성**을 위해 남겨 두며, 화면 레이아웃·진입·동작 흐름·UI 요구는 [S16](./S16-proposal-review.md)을 단일 출처로 한다. 이 절은 **대화 역할(페르소나)** 정의만 유지한다.

### Persona — Project Architect

- 단일 페르소나 "**Project Architect**" — Task 제안의 **의도 수렴과 자연어 수정**을 담당하는 대화 역할.
- Task 정의, Agent 구성, 실행 흐름을 짜는 데 특화. 일반 대화봇이 아니며 제품 컨텍스트(Project / Phase / 현재 Task / 자료)를 기본 인지한다.
- 실행 단계의 **실행 진행자**([S20](./S20-task-execution-console.md))와는 **별도 역할**이다 — 제안 단계는 Project Architect, 실행 단계는 실행 진행자. 사용자 노출 어휘는 [01 §7.9](../../01-project-overview/07-core-concepts.md#79-container-loop--execution-loop-내부-구현-개념)를 단일 출처로 따른다.

### 대화 흐름·UI

의도 수집 → (모호 시) 명확화 질문 1~3개 → 제안 생성 → 자연어 수정(우측 카드 즉시 갱신 + highlight pulse) → 확정 후 세션 archived. 가운데 스트림 레이아웃·anchor·inline status·하단 입력창 고정 등 구체 요구는 [S16 "가운데 — 대화 스트림"](./S16-proposal-review.md)을 참고.
