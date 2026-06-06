> 상위 문서: [03. Wireframe & High-Fidelity PRD](../03-wireframe-hifi-prd.md)

## 10. 상태와 빈 화면

### 10.1 Loading States

- 프로젝트 생성 중
- 템플릿 적용 중
- 자료 인덱싱 중
- Task 제안 생성 중
- Task Execution 중
- 산출물 생성 중
- Result 정리 중
- 프로젝트 자료 업데이트 중
- memory update 중

Loading UI 원칙:

- spinner만 보여주지 않는다.
- 현재 수행 중인 업무 단계와 예상 output을 짧게 표시한다.
- 진행 중인 에이전트와 사용 자료를 함께 표시한다.

Example:

```txt
"주제 선정" Task의 자식 구성을 제안하는 중
프로젝트 맥락과 의도를 바탕으로 인터뷰 / 조사 / 검증 단계로 나눠 봅니다.
```

### 10.2 Empty States

프로젝트 없음:

- 새 프로젝트 생성 CTA
- starter template 3개

Phase 없음:

- Phase 추가 CTA
- 템플릿 기본 Phase 다시 불러오기 action

Task 없음 (Phase 안):

- Task 추가 CTA
- Task 제안 받기 CTA

Agent 없음 (Task 안):

- "이 Task에 배정된 Agent가 없습니다"
- Task 제안 받기 CTA
- Catalog에서 직접 추가 CTA
- 새 에이전트 만들기 placeholder (R2)

Result 없음:

- "이 Task는 아직 실행되지 않았습니다"
- 실행 시작 CTA

자료 없음:

- 템플릿 기본 자료 생성 CTA
- 초기 자료 첨부 CTA

memory 없음:

- "Task를 실행하면 Result로부터 프로젝트 메모리가 여기에 축적됩니다"

### 10.3 Error States

- 프로젝트 생성 실패
- 템플릿 적용 실패
- 파일 파싱 실패
- 재인덱싱 실패
- Task 제안 생성 실패
- Task Execution 실패
- 산출물 생성 실패
- Result 정리 실패
- memory 저장 실패

Error UI 원칙:

- 실패 원인을 사람이 이해할 수 있게 설명한다.
- 다시 시도, 건너뛰기, 사용자에게 질문하기 등 복구 action을 제공한다.
- 기술 로그는 일반 사용자에게 먼저 보여주지 않는다.

### 10.4 Waiting States

사용자 답변 대기:

- 필요한 질문을 명확히 표시한다.
- 답변 입력 field를 가까이 둔다.

Task 제안 검토 대기:

- 제안 카드가 "초안" 톤으로 표시된다.
- "검토 시작" action 제공.

Result 확정 대기:

- Result 요약 + changelog 미리 보기를 inline으로 표시.
- "확정" 또는 "검토 후 확정" action 제공.

승인 대기:

- 승인 대상과 영향 범위를 표시한다.
- 위험도와 대안을 표시한다.

파일 충돌 대기:

- 파일명, 수정 시각, 관련 자료, 가능한 action을 표시한다.
- 자동 덮어쓰기를 하지 않는다.

