> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S18. Result View

### Purpose

Task Execution이 만든 **Result**(작업 요약 + 자료 변경 changelog + 신규 산출물 + 선택적 결정)를 사용자가 확인하고 확정해 Task를 완료한다.

### Primary Content

- Result summary (사람이 읽을 한두 단락)
- **자료 변경 목록 (changelog)**
  - target (knowledge item / file)
  - operation (create / update / append / delete)
  - diff 또는 내용 요약
- 신규 산출물 목록 (artifact 링크)
- (선택) 명시적 결정 텍스트
- 반영 대상 자료 (Project Knowledge에 어떻게 반영될지 미리 보기)
- Memory 후보 (Project / User memory)
- Source Execution 메타 (어떤 Execution / 언제 / 어떤 에이전트 / 어떤 입력 자료)
- Action
  - 확정 (Task completed)
  - 항목별 부분 승인
  - 거부 (Result 폐기 또는 재실행)

### Wireframe Requirements

- 우측 panel의 `Result` tab 또는 별도 detail page로 표현한다.
- changelog는 자료별 row로 표시하고 operation badge를 둔다.
- diff view는 R1 — MVP에서는 변경 요약 텍스트로 충분.
- 신규 산출물은 클릭 시 S10 Artifact Viewer로 진입한다.
- "확정" 액션은 명시적이며 강조된다 — 사용자 확정 전에는 Task가 completed로 전환되지 않는다.

### High-Fidelity Requirements

- 작업 요약은 본문 도큐먼트 톤으로 표시한다 (15-16px reading).
- changelog row는 compact list로 표시한다 (12-13px dense list).
- operation별 시각 구분:
  - create — soft green badge
  - update — soft blue badge
  - append — soft cyan badge
  - delete — soft red badge
- 명시적 결정은 callout box로 시각적으로 강조한다.
- 사용자가 확정하지 않은 Result는 "확정 대기" 톤으로 표시된다.

### Example

```txt
Task: "최종 주제 선정" — Execution #1 완료

작업 요약:
인터뷰 결과와 사례 조사를 종합해 도서의 주제를 결정했습니다.
시대적 관심사(AI 도입과 직장인 변화)와 사용자 의도(개인 경험 기반 에세이)를
모두 반영할 수 있는 후보를 추렸으며, 그중 가장 구체적이고 독자 공감대가 넓은
"AI 시대에 적응하기 위한 직장인 생존기"를 최종 주제로 채택했습니다.

자료 변경:
  [update] knowledge/topic.md — 주제 후보 3개 정리 후 최종 결정 추가
  [create] knowledge/decisions/topic-decision.md — 결정 근거와 폐기 후보 기록

결정:
  주제 — "AI 시대에 적응하기 위한 직장인 생존기"

Memory 후보:
  · Project Memory (자동) — "이 프로젝트의 주제는 ..."
  · User Memory (승인 필요) — "사용자는 주제 선정 시 시대성과 개인 경험의 교집합을 우선한다."

[확정 (Task 완료)] [부분 승인] [거부]
```

