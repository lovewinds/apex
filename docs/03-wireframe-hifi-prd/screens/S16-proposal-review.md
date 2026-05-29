> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S16. Task 제안 검토 (Proposal Review)

### Purpose

시스템이 산출한 **Task 제안**(하위 Task / Agent 구성 / 실행 흐름)을 검토하고 그대로 받기 / 수정 / 거부한다. 우측 Project Architect Assistant(S19)와 함께 동작 — 대화는 의도 수렴과 자연어 수정, 이 화면은 정형화된 제안의 **single source of truth**.

### Primary Content

- Proposal context (어떤 컨테이너에서 어떤 의도로 만들어졌는지)
- Proposed nodes (Task card list)
- 각 카드의 정보 (compact 모드)
  - Task 이름
  - 제안된 에이전트 chip 목록 (원본 + delta marker)
  - 제안된 실행 흐름 한 줄 요약
  - 카드 액션: [수정] / [제외]
- 화면 단위 액션
  - 모두 그대로 받기
  - 수정 후 확정
  - 다시 제안 요청
  - 전부 거부
- Reasoning summary (advanced에서만 펼침, 일반 사용자에게는 한 줄 요약)

### Wireframe Requirements

- Main의 view로 표시 (modal 아님). 우측 Assistant tab(S19)이 함께 보이도록 한다.
- 제안된 항목은 카드 list 형태로 표시한다.
- 각 카드는 compact 모드와 inline 확장(form) 모드 두 가지를 갖는다.
- compact 모드에서 [수정] → 같은 자리에서 카드 확장.
- compact 모드에서 [제외] → 해당 카드 회색 처리 또는 제거.
- 화면 상단 컨텍스트 라인: "{컨테이너 이름}의 하위 Task 제안 (초안)".
- 화면 하단 sticky action bar: [모두 그대로 받기] / [수정 후 확정] / [다시 제안 요청] / [전부 거부].
- 제안은 데이터로 확정되기 전에는 캔버스에 "초안" 상태로만 표시된다.

### Inline Expand (Edit) Mode

카드의 [수정]을 누르면 그 자리에서 카드가 확장되어 form 모드가 된다. 다른 카드는 compact 유지.

inline 편집 가능 항목:

- **이름** (text input, required)
- **목표 / 설명** (textarea, 선택)
- **Agents (실행 순서)** — drag handle로 순서 변경
  - 각 row: 역할 이름 + 원본 (System.X@vN) + [원본+delta 편집] + [제거]
  - delta가 있을 때 row에 delta 요약 한 줄 표시
- **+ Catalog에서 Agent 추가** — dropdown picker (MVP)
- **실행 흐름** — Agent 순서 기반 자동 표시. 병렬/분기 명시는 R1 (MVP는 선형).
- **입력 자료 / 출력 자료 연결** (선택, 기본 비어 있음 — 확정 후 Task Detail에서 채울 수 있음)
- 카드 단위 액션: [완료] / [취소]

[원본+delta 편집]은 카드 안에서 호출되며 우측에 S17 에이전트 편집 (drawer)를 슬라이드한다. S16 카드는 그대로 유지.

### Natural Language Edit (Assistant 연동)

우측 Assistant tab에서 자연어 수정 요청이 오면:

1. 시스템이 요청을 해석해 해당 카드/항목에 변경 적용.
2. S16 화면의 해당 항목이 즉시 갱신.
3. 변경된 항목에 **짧은 highlight pulse** (1.5초 정도 강조 후 페이드).
4. Assistant 응답 메시지에 변경 요약 한 줄 (예: "②번 Task 조사 Agent의 추가 지침에 '메이저 언론사 위주' 가 반영됐어요.").

자연어 요청이 모호하거나 적용 불가능하면 Assistant 응답으로 명확화 질문을 던지고 S16은 변경하지 않는다.

### High-Fidelity Requirements

- 제안 항목은 **"초안(draft)" 톤**으로 표시 — 대시 보더, 약간 옅은 배경.
- compact 모드 카드는 220px 정도의 high-density. 확장 모드는 padding 16-24px 의 form-friendly density.
- 항목 내부 에이전트 chip은 원본(System.X@vN)과 delta marker(`*` 또는 점)를 함께 보여준다.
- 실행 흐름은 step list 또는 가벼운 다이어그램으로 표현한다.
- "수정 후 확정" 버튼은 사용자가 검토를 마쳤다는 명시적 액션이며, 항상 강조 표시된다.
- highlight pulse는 부드러운 background flash로 (모션 감도 고려 — `prefers-reduced-motion` 시 짧은 outline만).

### Example (Compact)

```txt
"주제 선정" Task의 하위 Task 제안 (초안)

[1] 주제 선정을 위한 인터뷰                                  [수정] [제외]
    Agents: ・인터뷰 (Interview@v0.1) ・조사 (Search@v0.2)
            ・검증 (Verify@v0.1)
    흐름:   인터뷰 → 조사 → 검증 → 결과 정리

[2] 소재 검색                                                [수정] [제외]
    Agents: ・조사* (Search@v0.2 +delta) ・리뷰 (Reviewer@v0.2)
    흐름:   조사 → 리뷰 → 결과 정리

[3] 최종 주제 선정                                           [수정] [제외]
    Agents: ・인터뷰 (Interview@v0.1)
    흐름:   인터뷰 → 결정 작성

──────────────────────────────────────────────────────────────────
[모두 그대로 받기] [수정 후 확정] [다시 제안 요청] [전부 거부]
```

### Example (Inline Expand)

```txt
[1] 편집 중                                            [완료] [취소]
─────────────────────────────────────────────────────────────────
이름:    [ 주제 선정을 위한 인터뷰                              ]
목표:    [ 사용자의 관심사를 인터뷰로 정리하고 후보를 좁힌다. ]

Agents (실행 순서):
  ⋮⋮ ① 인터뷰 (Interview@v0.1)        [원본+delta 편집] [제거]
  ⋮⋮ ② 조사   (Search@v0.2)           [원본+delta 편집] [제거]
  ⋮⋮ ③ 검증   (Verify@v0.1)           [원본+delta 편집] [제거]
  [+ Catalog에서 Agent 추가]

실행 흐름: 인터뷰 → 조사 → 검증 → 결과 정리
  ▸ 병렬/분기로 바꾸기 (R1)

입력 자료: (선택, 비어 있음)
출력 자료: (선택, 비어 있음)
```

