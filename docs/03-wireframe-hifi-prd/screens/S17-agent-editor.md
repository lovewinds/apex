> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S17. 에이전트 편집

### Purpose

에이전트의 **원본(versioned)** + **delta(add / replace / remove)** 를 확인하고 가볍게 편집한다.

### Entry Points

- **S16 카드의 [원본+delta 편집]** — Task 제안 검토 중 Agent별 delta 편집
- **S06 Agent Assignment Panel** — 이미 확정된 Task의 에이전트 편집
- 진입 시 **side drawer**로 슬라이드. 호출한 화면(S16 카드 또는 S06 panel)은 그대로 유지되어 사용자가 검토/배정 컨텍스트를 잃지 않는다.

### Primary Content

- Base 원본 정보 (System catalog id + version)
- 원본 role summary (사용자 친화 설명)
- 적용된 delta
  - **Add** — 추가 지침 / 추가 도구 / 추가 출처 정책 등
  - **Replace** — 도구 교체 / 출력 형식 교체 등
  - **Remove** — 제외 항목
- 원본 버전 갱신 알림 (있을 때)
- 자식 Task로 자동 상속될 여부
- 사용 중인 Task 표시
- 적용/취소 actions

### Wireframe Requirements

- modal 또는 side drawer로 제공한다.
- 상단에 원본 정보가 명확히 표시된다.
- 본문은 add / replace / remove 세 섹션으로 분할된다.
- 각 delta 항목은 inline 편집이 가능한 form (선택지 + 자유 텍스트 혼합).
- 원본 갱신 알림이 있으면 "v0.3 비교" 액션을 제공한다.

### High-Fidelity Requirements

- delta 섹션은 시각적으로 구분된다 (옅은 배경 + 라벨).
- 사용자 친화 라벨로 표시: "추가 지침", "도구 교체", "제외 항목" — 내부 키워드(add/replace/remove)는 보조 텍스트로만.
- 도구 교체는 사용 가능한 도구 목록에서 선택. (MVP에서는 사전 정의된 도구 카탈로그 기준.)
- "사용자 신규 원본 등록"은 R2 placeholder로 buttom에 둔다 — "새 에이전트 만들기는 다음 버전에서 제공됩니다."
- 자식 Task에 자동 상속되는 항목은 명시된다 ("이 변경은 자식 Task에 자동 적용됩니다").

### Example

```txt
에이전트 — 조사 에이전트

Base: System.SearchAgent @ v0.2
Role: 사용자 질문에 대한 자료 조사 담당

추가 지침:
  · 검색 출처 — 메이저 언론사 위주

도구 교체:
  · search → naver-news-mcp (대신 default search 사용 안 함)

제외 항목:
  · (없음)

자식 Task 자동 상속: 활성

[적용] [취소]   |   원본 v0.3 가능 [비교 보기]
```

