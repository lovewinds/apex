> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S19. Project Architect Assistant

### Purpose

Task 제안을 위한 **의도 수집과 자연어 수정**을 담당하는 대화형 인터페이스. 사용자가 자연어로 의도/수정을 던지면 시스템이 명확화 질문이나 즉시 적용으로 응답한다. S16 Task 제안 검토와 함께 동작 — Assistant는 의도와 수정 채널, S16은 정형화된 제안의 single source of truth.

### Location

- 우측 Right Panel의 `Assistant` tab.
- Task 제안이 진행 중이거나 진행 가능한 컨텍스트(빈 컨테이너 / 자식 제안 가능 Task)에서 default open.
- 그 외에는 사용자가 명시적으로 열 때 활성.

### Primary Content

- 페르소나 표시 — "Project Architect" + 컨텍스트(현재 Phase / Task)
- 대화 메시지 영역 (사용자 ↔ 시스템)
- 시스템 진행 중 표시 (예: "Agent 구성을 검토하는 중...")
- 의도 입력 영역 (textarea + 전송)
- 대화 안의 anchor link (S16의 카드/항목을 가리킴)

### Persona

- **Project Architect** — Task definition, Agent 구성, 실행 흐름을 짜는 데 특화된 어시스턴트 역할.
- 일반 대화봇이 아님. Task 제안 요청 처리에 집중되어 있음을 카피로 명확히 한다.
- 제품 컨텍스트(Project / Phase / 현재 Task / 자료)를 기본 인지하며 매번 설명할 필요가 없다.

### Flow

```txt
1. 의도 수집
   사용자: 자연어 의도 입력
   시스템: (a) 명확화 질문 1~3개 (모호한 경우) 또는 (b) 바로 제안 생성

2. 제안 생성 통지
   시스템 메시지:
     "n개의 자식 Task를 제안했어요. 왼쪽에서 검토하세요."
     - 핵심 요약 1~3줄
   Main → S16 자동 표시

3. 자연어 수정
   사용자: "②번 Task의 조사 Agent에 검색 출처 — 메이저 언론사 위주 추가해줘."
   시스템:
     - S16의 해당 항목 즉시 갱신 + highlight pulse
     - 응답: "적용했어요. ②번 Task 조사 Agent의 추가 지침에 'X' 가 반영됐어요."

4. 확정 후 종료
   사용자가 S16에서 [수정 후 확정] / [모두 그대로 받기] 시
   시스템: "확정했어요. 캔버스에서 확인하세요."
   세션 archived.
```

### Wireframe Requirements

- panel 내부에서 message list + bottom input의 단순 chat 레이아웃.
- 메시지 영역은 panel 내부 scroll. 최신 메시지가 하단 고정.
- 사용자 / 시스템 메시지는 가벼운 시각 구분 (강한 채팅 bubble은 피한다 — 가벼운 흐름 톤).
- 시스템 진행 중일 때 inline status indicator (예: spinner + 한 줄 설명).
- 메시지 안의 anchor (예: "②번 Task")는 클릭 시 S16의 해당 카드로 scroll/highlight.
- 의도 입력 영역은 textarea (Enter = 줄바꿈, Shift+Enter 또는 Send button = 전송 — MVP에서는 단순 Enter=전송도 허용).

### High-Fidelity Requirements

- panel 폭은 Right Panel 기준 (360-420px).
- typography는 본문 14px, 메시지 timestamp 12px.
- 시스템 메시지 안의 핵심 요약 1~3줄은 list 형태로 가독성 확보.
- 진행 중 상태는 subtle progress (pulsing dot 또는 짧은 progress bar) — sparkle/요란한 모션은 피한다.
- 대화 메시지가 길어질 때 collapse/접기 가능 (advanced).

### MVP 제약

- 대화 세션은 **컨테이너(Task) 단위**로 분리. 한 Task의 Task 제안 요청이 끝나면 세션 archived.
- 멀티 세션 동시 진행은 MVP 제외 (한 번에 한 컨테이너의 요청).
- 자연어 수정 처리 범위: S16에서 클릭으로 가능한 모든 편집 + 에이전트 delta 까지. 그 외 동작은 거부 또는 "캔버스에서 직접 해주세요" 응답.
- 일반 채팅(프로젝트 무관 잡담, deep research)은 MVP 범위 외. Assistant는 "Task 제안 요청 처리에 집중되어 있습니다" 정도로 응답.

### Example

```txt
Project Architect  ·  Task: 주제 선정
──────────────────────────────────────

You:
  책의 주제를 결정하고 싶어요.
  AI와 직장인 관련.

Architect:
  좋아요. 다음과 같이 자식 Task 3개를 제안했어요.
  왼쪽에서 검토하세요.
    · ①번: 인터뷰로 사용자 의도 정리
    · ②번: 사례 조사 + 검토
    · ③번: 최종 주제 선정

You:
  2번 Task 조사 Agent에 "검색 출처: 메이저
  언론사 위주" 추가해줘.

Architect:
  적용했어요. ②번 Task 조사 Agent의 추가
  지침에 '검색 출처 — 메이저 언론사 위주'
  가 반영됐어요.

  다른 수정 있나요?
──────────────────────────────────────
[                                    ]
[ 메시지 입력                         ]
[                                    ]
                            [전송]
```

