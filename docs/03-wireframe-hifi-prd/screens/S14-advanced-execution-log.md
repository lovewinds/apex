> 상위 문서: [03. Wireframe & High-Fidelity PRD](../../03-wireframe-hifi-prd.md)

## S14. Advanced Execution Log

### Purpose

고급 사용자가 Agent 실행의 상세 근거와 내부 로그 요약을 확인한다.

### Primary Content

- DAG raw structure (Task 내부)
- Step input refs
- Step output refs
- Tool call summary
- File access
- Search/index summary
- Errors/retries
- Task 제안 reasoning summary (제안 근거)

### Wireframe Requirements

- 일반 화면에 기본 노출하지 않는다.
- Task Execution View 또는 Task 제안 검토(S16) 안의 collapsible section 또는 별도 drawer로 둔다.
- raw payload는 기본적으로 접는다.

### High-Fidelity Requirements

- 권한이 필요한 기능임을 lock icon 또는 advanced label로 표현한다.
- technical log는 monospace와 table을 부분적으로 사용할 수 있다.
- 민감 정보는 masking된 예시로 표시한다.

