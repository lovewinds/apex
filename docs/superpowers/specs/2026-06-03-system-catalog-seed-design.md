# System Agent Catalog 초기 구성 (MVP 시드) — 설계

- 날짜: 2026-06-03
- 상태: 확정 (brainstorming 승인)
- 출처 열린 질문: `docs/planning/04-changelog-concepts.md` § 8.3 ("System Catalog 초기 sourcing — MVP에 몇 개 에이전트부터 시작할지, 어떤 역할을 우선시할지")
- 관련 정의: `docs/planning/01-project-overview/07-core-concepts.md` § 7.8 (Agent 3계층 상속), `docs/planning/02-product-definition/03-representative-projects.md` (3 템플릿), `docs/planning/02-product-definition/07-template-policy.md` (Template Instance · default agent picks)

## 1. 목적과 범위

MVP(R0)에서 **System Agent Catalog**에 미리 실어둘 원본 에이전트 집합을 확정한다. 카탈로그 원본은 전역·불변·versioned이며, 템플릿이 default로 가져오고 Task에 배정될 때 **Agent Instance**(원본 + 수정 사항)로 인스턴스화된다(§7.8 3계층 상속 모델).

이 문서가 정하는 것:
- 시드 원본의 **개수와 역할(로스터)**
- 각 원본의 능력/도구 프로파일, 기본 산출물, 대표 Instance 특화 파라미터
- 세 대표 템플릿의 **default agent picks** 매핑
- 버전·ID 명명 규칙

이 문서가 정하지 않는 것 (별도 열린 질문):
- Container Loop이 카탈로그에서 에이전트를 **자동 선택**하는 검색 모델 (§ 8.2 — 별도 spec)
- Task 안 다중 에이전트 **실행 순서(DAG)** 생성 패턴 (§ 8.1 — 별도 spec)
- Agent 내부 system prompt·tool permission **세밀 편집** (R2, `07-template-policy.md` § 7.2)
- 사용자의 카탈로그 원본 **신규 등록** (R2)

## 2. 설계 원칙 — 능력/도구 기준 하이브리드 입자도

원본의 입자도는 **능력/도구 프로파일** 기준으로 묶는다.

- 도구 프로파일이 같고 역할이 cross-domain이면 **하나의 generic 원본**으로 두고, 도메인 차이는 **Agent Instance 수정**으로 흡수한다(3계층 상속이 이를 위해 존재).
- 도구 프로파일이 다르면(예: 코드 실행 도구 필요 vs 불필요) **분리**한다.
- 단, 도구 프로파일이 같아도 역할이 충분히 구별되고 한 Task/DAG에서 **서로 다른 노드로 동시에 쓰이면** 분리한다(예: 작성 vs 퇴고).

이 원칙으로 템플릿들이 흩어 언급한 13~15개 역할이 **원본 9개**로 수렴한다. lean하면서 세 템플릿 수요를 100% 커버한다.

## 3. 확정 로스터 — 원본 9개

모든 시드 원본은 **v0.1**로 시작한다. ID는 영문 kebab, 표시명은 한국어.

| ID | 표시명 | 능력/도구 프로파일 | 기본 산출물 | 대표 Instance 특화 파라미터 | 흡수하는 템플릿 역할 |
|---|---|---|---|---|---|
| `writer` | 작성 | 텍스트 생성·편집, 코드 실행 없음 | 원고 텍스트 | 대상(챕터/장면), 톤, 분량 | 글 작성, 장면 작성 |
| `reviser` | 퇴고 | 기존 텍스트 편집 | 수정 원고 | 문장 교정 / 문체 통일 | 퇴고, 문체 퇴고 |
| `planner` | 설계 | 읽기 + 추론, 구조 기획 | 개요·구조 문서 | 플롯 / 목차 / 아키텍처 | 플롯 설계 (+목차·아키텍처로 일반화) |
| `critic` | 비평·리뷰 | 읽기 전용 평가·피드백 | 피드백 노트 | 원고 비평 / 코드 리뷰 / 캐릭터 일관성 | 비평, 리뷰, 캐릭터 점검 |
| `search` | 검색 | 외부·웹 소스 수집 | 출처 모음·요약 | 후기 위주 / 메이저 출처 위주 | 조사, 검색 (동일 능력 통합) |
| `interviewer` | 인터뷰 | 사용자 Q&A 청취 | 인터뷰 기록 | 저자 인터뷰 / 요구 청취 | 인터뷰 |
| `verifier` | 검증 | 주장·정확성 대조(소스 또는 테스트) | 검증 결과 | 사실 확인 / 코드 정합 | 검증 |
| `coder` | 코딩 | 코드 편집 + 실행/테스트 | 코드 변경 | 언어·프레임워크 | 코딩 |
| `debugger` | 디버깅 | 코드 실행 + 진단/수정 루프 | 수정·진단 기록 | 대상 영역 | 디버깅 |

### 3.1 묶음 판단 근거 (확정)

- **`critic` = 비평 + 리뷰 + 캐릭터 점검**: 셋 다 "산출물을 읽고 비판적 피드백" 능력·도구 프로파일이 동일. 도메인 차이(문학 비평 / 코드 리뷰 / 캐릭터 일관성)는 Instance 특화로 흡수.
- **`planner` = 플롯 설계의 일반화**: 소설 전용에서 cross-domain(책 목차·코드 아키텍처)으로 승격. "구조를 먼저 기획"하는 능력은 세 도메인 공통.
- **`search` = 조사 + 검색 통합**: 동일 능력. 표시명은 **검색**으로 통일(core-concepts § 7.8 예시와 일치).
- **`reviser`는 `writer`와 분리**: 도구 프로파일은 유사하나 역할이 구별되고, 한 프로젝트에서 작성 → 퇴고로 서로 다른 DAG 노드로 함께 쓰인다.
- **`debugger`는 `coder`와 분리**: 진단/수정 루프라는 별도 역할.

## 4. 템플릿 default agent picks 매핑

`07-template-policy.md` § 7.1의 "default agent picks"(System Catalog에서 어떤 원본을 default로 가져올지)를 다음과 같이 정의한다. 괄호는 해당 템플릿에서의 대표 Instance 특화.

| 템플릿 | default 원본 (Instance 특화) |
|---|---|
| 도서 출판 | `writer`(챕터 초안), `critic`(원고 비평), `reviser`(퇴고), `search`, `interviewer`(저자 인터뷰), `verifier`(사실 확인) |
| 소설 쓰기 | `planner`(플롯), `writer`(장면), `critic`(캐릭터 일관성), `reviser`(문체), `search`, `interviewer` |
| 개인 코딩 | `coder`, `critic`(코드 리뷰), `debugger`, `search`, `verifier`(코드 정합), `interviewer`(요구 청취) |

> 변경 메모: 개인 코딩 템플릿에 `interviewer`를 추가했다(요구 청취). 기존 `03-representative-projects.md` § 3.3에는 없던 항목.

## 5. 버전·ID 규칙

- 시드 원본은 전부 **v0.1**에서 시작. 원본은 versioned·불변이며, 새 버전은 **시스템 업데이트로만** 생성된다(`07-core-concepts.md` § 7.8).
- ID: 영문 kebab-case 단어(`writer`, `critic`, `search` …). Instance는 `base: System.writer@v0.1` 형태로 원본을 참조(§7.8 예시 형식).
- 사용자의 카탈로그 원본 신규 등록·내부 prompt 직접 편집·tool permission 세밀 편집은 **R2**.

## 6. 본문 반영 대상 (이 spec 확정 후 갱신할 문서)

1. `docs/planning/02-product-definition/03-representative-projects.md` — 3 템플릿 기본 Agent 목록을 § 4 매핑으로 정합화(검색 명칭, 코딩 템플릿 인터뷰 추가, critic 통합 표기).
2. `docs/planning/01-project-overview/07-core-concepts.md` § 7.8 — 카탈로그 예시 목록을 확정 9개 로스터로 정정(현재는 illustrative 예시).
3. `docs/planning/04-changelog-concepts.md` § 8.3 — 열린 질문을 "결정"으로 표기하고 본 spec 링크.
4. (선택) `docs/design/` — 에이전트 만들기/배정 화면(S06/S17)의 카탈로그 더미 데이터를 9개 로스터로 정렬.

## 7. 성공 기준

- 세 대표 템플릿이 필요로 하는 모든 역할이 9개 원본 + Instance 특화로 표현된다 (누락 없음).
- 새 원본을 추가하지 않고 Instance 수정만으로 도메인 차이를 표현할 수 있다.
- 카탈로그가 lean하다(역할 중복 원본 없음).
