# MVP 제품 정의와 정보 구조

## 1. 제품 정의

이 앱은 개인 프로젝트 단위로 자료, Phase·Task 흐름, Agent 구성, 실행 이력, 산출물을 관리하는 Electron 기반 AI 개인 프로젝트 워크스페이스다.

제품의 핵심은 채팅창이 아니라 개인 프로젝트다. 사용자는 도서 출판, 소설 쓰기, 개인 코딩 프로젝트 같은 장기 프로젝트를 만들고, 프로젝트 유형 템플릿에서 시작해 Phase와 Task 구성을 조정한다. 시스템(Container Loop)은 각 Phase/Task 안에서 필요한 하위 Task 후보와 Agent 구성을 제안하고, 사용자는 이를 승인/수정/거부한다. 각 Task는 Execution Loop으로 실행되어 Result(자료 변경 + 작업 요약)를 남긴다.

MVP는 다음 가치를 end-to-end로 보여주는 데 집중한다.

- 프로젝트 유형 템플릿으로 빠르게 시작할 수 있다.
- 도서 출판, 소설 쓰기, 개인 코딩 프로젝트가 같은 제품 구조 안에서 동등하게 표현된다.
- 사용자는 캔버스에서 Phase 단위 흐름과 Task 단위 실행을 함께 본다.
- Container Loop이 Task·Agent 구성을 제안하고 사용자가 승인한다.
- Task Execution 결과(Result)가 구조화된 프로젝트 자료와 메모리에 반영된다.
- 로컬 파일 변경 가능성을 전제로 자료 인덱싱과 충돌 상태를 관리한다.

MVP의 대표 제품 문장은 다음과 같다.

> 템플릿으로 개인 프로젝트를 시작하고, Phase + Task 캔버스에서 흐름을 조율하며, 시스템이 제안하는 Agent 구성을 사용자가 승인해 실행하고, 그 결과를 프로젝트 지식으로 누적하는 local-first AI 개인 프로젝트 워크스페이스.

## 2. MVP 범위

### 2.1 Included

MVP에 포함할 기능:

- 프로젝트 생성, 전환, 상태 조회
- 프로젝트 유형 템플릿 선택
- 도서 출판, 소설 쓰기, 개인 코딩 프로젝트의 starter template 제공
- 템플릿 기반 초기 자료 구조 생성
- 템플릿 기반 초기 Phase 구성 생성
- 템플릿 기반 Phase별 초기 Task 일부 생성
- 템플릿 기반 기본 Agent 구성 (System Catalog에서 default로 복사)
- 캔버스에서 Phase + Task 2단계 조회
- Phase 추가, 삭제, 이름·설명·순서 수정
- Task 추가, 삭제, 이름·설명·순서 수정
- Task 간 단순 의존성 표시
- Task 재귀 (자식 Task 생성, 데이터 모델 무제한 / UI 기본 2단계)
- Task별 Agent Instance 배정/해제
- Agent Instance delta 편집 (지침 추가, 도구 교체 — 사용자 친화 항목만)
- **Container Loop "제안 → 승인" UX** (Project / Phase / Task 컨테이너에서 하위 구조 제안, 사용자 승인 후 확정)
- Task 상세 조회 (목표, 입력/출력 자료, Agent 실행 흐름, 실행 이력, Result)
- Task Execution 생성 및 실행 상태 표시
- Task Execution 결과 산출물(Result) 생성·확정·조회
- Result의 작업 요약 + 자료 변경 changelog 표시
- (선택) Result의 명시적 결정 텍스트 기록
- 프로젝트 자료 자동 업데이트 (Result 반영)
- 프로젝트 메모리 자동 업데이트 후보 추출 (Result 기반)
- 사용자 전역 메모리 후보 승인
- 로컬 파일 기반 자료 저장
- 외부 파일 변경 감지
- 편집 중 충돌 가능 상태 표시
- Phase 수동 완료 처리
- 완료 보고

### 2.2 Excluded

MVP에서 제외할 기능:

- 팀 협업
- 실시간 공동 편집
- 복잡한 권한 관리
- 조직 공통 지식 저장소
- 전문 출판 편집 시스템 전체 대체
- IDE 전체 대체
- 사용자가 직접 Agent 내부 system prompt, tool permission, retry policy를 세밀하게 편집하는 기능 (Agent Instance의 가벼운 delta — 지침 추가, 도구 교체 — 만 허용)
- 사용자가 System Agent Catalog의 새 원본을 직접 생성하는 기능 (P2)
- 완전한 agent marketplace
- 에이전트 생성 페이지의 완성형 UX
- 사용자가 임의 DAG를 자유롭게 그리는 워크플로우 빌더 (Task 내부 DAG는 Container Loop이 생성, 사용자는 조회/대안 요청만)
- Container Loop 산출물을 사용자 승인 없이 자동 확정하는 기능
- 자동 연쇄 실행 (한 Task의 Result가 다음 Task 실행을 자동 트리거)
- 외부 시스템에 대한 자동 write action
- 로컬 Markdown 파일 직접 편집을 주요 UX로 제공하는 기능
- Git, GitHub, 배포 시스템과의 깊은 통합
- 무제한 웹 리서치 또는 deep research 제품화

### 2.3 MVP 판단 기준

MVP는 기능 수보다 제품 구조 검증을 우선한다.

반드시 검증해야 하는 질문:

- 템플릿에서 시작하는 방식이 빈 프로젝트보다 빠른가.
- 사용자가 캔버스에서 Phase 단위 흐름과 Task 단위 실행을 자연스럽게 함께 이해하는가.
- Container Loop의 "제안 → 승인" UX가 사용자에게 통제권과 효율을 동시에 주는가.
- 사용자가 Task별 Agent 배정과 Agent Instance delta를 직관적으로 다루는가.
- 구조화된 자료가 Agent 실행 품질과 재사용성에 기여하는가.
- Task Execution 후 Result가 자연스럽게 프로젝트 자료와 메모리에 반영되는가.
- 외부 파일 변경이 발생해도 사용자가 상태를 이해할 수 있는가.

## 3. MVP 대표 프로젝트 유형

MVP는 세 가지 starter template을 제공한다.

세 템플릿은 기능 깊이가 아니라 공통 제품 구조를 검증하기 위한 대표 유형이다. 각 템플릿은 Phase 구성과 Phase별 초기 Task, 초기 Agent를 함께 제공한다.

### 3.1 도서 출판 프로젝트

목적:

- 비소설 또는 에세이류 도서의 기획, 구성, 챕터 작성, 비평, 퇴고 흐름을 관리한다.

기본 자료:

- 도서 개요
- 독자와 기획 의도
- 전체 도서 구성
- 챕터 목록
- 챕터별 세부 내용
- 챕터별 초안
- 비평 메모
- 퇴고 이력
- 출판 준비 체크리스트

기본 Phase 구성:

```txt
Phase: 기획 정리
  -> Phase: 전체 구성 설계
  -> Phase: 챕터 초안 작성
  -> Phase: 비평
  -> Phase: 퇴고
  -> Phase: 출판 준비
```

Phase별 초기 Task 예 (Container Loop 시작점):

- 기획 정리: "주제 선정", "독자/기획 의도 정리"
- 챕터 초안 작성: "1장 초안 작성" (사용자가 챕터 수에 따라 추가)
- 비평: "초안 검토"
- 퇴고: "수정안 반영"

기본 Agent (System Catalog에서):

- 글 작성 에이전트
- 비평 에이전트
- 퇴고 에이전트
- 조사 에이전트
- 인터뷰 에이전트
- 검증 에이전트

대표 산출물:

- 도서 기획 요약
- 목차
- 챕터 초안
- 비평 리포트
- 퇴고본
- 출판 준비 체크리스트

### 3.2 소설 쓰기 프로젝트

목적:

- 장편 또는 중편 소설의 세계관, 인물, 플롯, 장면 작성, 플롯 점검, 문체 퇴고 흐름을 관리한다.

기본 자료:

- 작품 기획
- 장르와 톤
- 세계관
- 인물 설정
- 사건 구조
- 장면 목록
- 장면별 초안
- 플롯 수정 메모
- 문체와 표현 가이드

기본 Phase 구성:

```txt
Phase: 작품 기획 정리
  -> Phase: 세계관과 인물 설정
  -> Phase: 플롯 설계
  -> Phase: 장면 초안 작성
  -> Phase: 플롯/캐릭터 점검
  -> Phase: 문체 퇴고
```

기본 Agent:

- 플롯 설계 에이전트
- 장면 작성 에이전트
- 캐릭터 점검 에이전트
- 문체 퇴고 에이전트
- 조사 에이전트
- 인터뷰 에이전트

대표 산출물:

- 작품 기획서
- 인물 설정표
- 플롯 아웃라인
- 장면 초안
- 플롯 점검 리포트
- 문체 퇴고본

### 3.3 개인 코딩 프로젝트

목적:

- 개인 앱, 라이브러리, 자동화 도구 같은 코딩 프로젝트의 목표, 요구사항, 마일스톤, 구현 점검, 리뷰, 디버깅 흐름을 관리한다.

기본 자료:

- 프로젝트 개요 및 목표
- 요구사항
- 기술 결정 사항
- 프로젝트 진행사항
- 마일스톤
- 세부 마일스톤 단위 구현 점검
- 리뷰 결과
- 버그와 디버깅 기록
- 릴리스 메모

기본 Phase 구성:

```txt
Phase: 요구사항 정리
  -> Phase: 기술 설계
  -> Phase: 마일스톤 구현
  -> Phase: 코드 리뷰
  -> Phase: 디버깅
  -> Phase: 릴리스 정리
```

기본 Agent:

- 코딩 에이전트
- 리뷰 에이전트
- 디버깅 에이전트
- 조사 에이전트
- 검증 에이전트

대표 산출물:

- 요구사항 문서
- 기술 설계 메모
- 마일스톤 계획
- 구현 점검 리포트
- 리뷰 리포트
- 디버깅 리포트
- 릴리스 노트

## 4. 첫 화면 구조

MVP 첫 화면은 프로젝트 중심 구조로 한다.

좌측은 프로젝트 전환, 중앙은 현재 프로젝트의 Phase + Task 캔버스와 실행 상태, 우측은 선택한 Task 또는 프로젝트 맥락을 보여준다.

```txt
┌───────────────────────────────────────────────────────────────┐
│ Top Bar                                                       │
│ 현재 워크스페이스 / 검색 / 승인 대기 / 설정                   │
├────────────────┬───────────────────────────────┬──────────────┤
│ Left Sidebar   │ Main Workspace                 │ Right Panel  │
│                │                               │              │
│ 프로젝트 목록   │ Project Home / Task Canvas     │ 프로젝트 맥락 │
│ 템플릿 필터     │ (Phase + Task 2단계)           │ Task 상세    │
│ 상태 필터       │                               │ Agent 구성    │
│                │ 진행 중 Task                   │ Result/이력   │
│                │ Container Loop 제안 대기       │              │
│                │ 승인 대기 항목                 │              │
│                │ 최근 산출물                    │              │
└────────────────┴───────────────────────────────┴──────────────┘
```

첫 화면에서 사용자는 다음 행동을 할 수 있어야 한다.

- 새 프로젝트 생성
- 기존 프로젝트 전환
- 프로젝트 템플릿 확인
- 현재 프로젝트의 Phase 흐름 확인
- 진행 중인 Task 확인
- Container Loop 제안 검토 대기 항목 확인
- 사용자 응답 또는 승인 대기 항목 확인
- 최근 산출물(Result) 확인
- 선택한 Task의 Agent Instance 구성 확인

## 5. 화면별 역할

### 5.1 Top Bar

Top Bar는 workspace와 전역 상태를 보여준다.

요소:

- 현재 workspace 이름
- 전역 검색
- 승인 대기 알림 (Container Loop 제안 / Result 확정 / User Memory 등)
- 파일 동기화 상태
- 설정

Top Bar의 목적은 사용자가 현재 작업 공간과 처리해야 할 전역 상태를 빠르게 확인하게 하는 것이다.

### 5.2 Left Sidebar

좌측은 project-first navigation을 담당한다.

요소:

- 새 프로젝트 생성
- 프로젝트 목록
- 최근 프로젝트
- 즐겨찾기 프로젝트
- 프로젝트 유형 필터
  - 도서 출판
  - 소설 쓰기
  - 개인 코딩
  - 기타
- 상태 필터
  - 진행 중
  - Container Loop 제안 대기
  - 사용자 답변 대기
  - 승인 대기
  - 완료
  - 보관됨

Task Execution 목록은 좌측의 1차 탐색 단위가 아니다. Execution 이력은 Task 또는 프로젝트 내부에서 조회한다.

### 5.3 Project Creation

프로젝트 생성 화면은 템플릿 선택을 중심으로 한다.

흐름:

```txt
1. 사용자가 새 프로젝트를 선택한다.
2. 프로젝트 이름을 입력한다.
3. 프로젝트 유형 템플릿을 선택한다.
4. 간단한 목표와 설명을 입력한다.
5. 선택적으로 초기 자료를 첨부한다.
6. 앱이 기본 자료 구조, Phase 구성, Phase별 초기 Task, 기본 Agent 구성을 생성한다.
7. 사용자는 생성된 캔버스에서 Phase와 Task를 확인한다.
```

템플릿 선택 화면에서 보여줄 정보:

- 템플릿 이름
- 적합한 사용 사례
- 기본 자료 구조 요약
- 기본 Phase 구성 요약
- Phase별 초기 Task 예
- 기본 Agent 목록

### 5.4 Project Home

Project Home은 현재 프로젝트의 상태 요약 화면이다.

요소:

- 프로젝트 목표
- 프로젝트 유형
- 현재 Phase
- 진행 중 Task
- Container Loop 제안 대기 항목
- 사용자 응답 대기 Task
- 승인 대기 항목
- 최근 업데이트된 자료
- 최근 산출물 (Result)
- 다음 추천 Task / Phase

Project Home은 사용자가 프로젝트에 다시 들어왔을 때 "지금 무엇을 해야 하는지"를 빠르게 파악하는 화면이다.

### 5.5 Task Flow Canvas

Task Flow Canvas는 프로젝트의 작업 흐름을 **Phase + Task 2단계**로 보여준다.

요소:

- **Phase 노드** (1차 시각 단위) — Phase 이름, 상태, 펼침/접힘
- Phase 안의 **Task 노드** — Task 이름, 상태, 참여 Agent Instance chip, 주요 입력/출력, 승인 표시
- Phase 간 연결 (선형)
- 같은 Phase 안 Task 간 단순 의존성 표시
- 재귀 자식 Task는 Task 노드의 carded child count로 표시, 클릭 시 진입
- 충돌 또는 재인덱싱 필요 표시
- Container Loop 제안 대기 표시 (Phase / Task 양쪽 가능)

MVP에서 지원할 편집:

- Phase 추가 / 삭제 / 이름·설명 수정 / 순서 변경
- Task 추가 / 삭제 / 이름·설명 수정 / 순서 변경
- Task 간 단순 의존성 표시
- Task별 Agent Instance 배정 (Container Loop 제안 활용 가능)
- Task별 입력/출력 자료 연결 확인
- Task 재귀 자식 진입 (별도 화면 또는 inline expand)

MVP에서 제한할 편집:

- 복잡한 조건 분기
- 반복 실행 루프
- 병렬 실행 정책의 명시적 편집
- Agent 내부 prompt 편집
- tool permission의 세밀한 편집
- 임의 코드 실행 설정
- 사용자가 Task 내부 DAG를 캔버스에서 직접 그리는 기능 (DAG는 Task 상세에서만 시각화)

### 5.6 Task Detail

Task Detail은 선택한 Task의 세부 실행 화면이다.

요소:

- Task 목표 / 설명
- 현재 상태
- 입력 자료
- 출력 자료
- 참여 Agent Instance (각각의 원본 + delta 표시)
- **Agent 실행 흐름 (DAG, 친화적 시각화)** — Task 안 Agent들의 실행 순서/병렬 관계
- 재귀 자식 Task 목록 (있을 때, 클릭 시 자식 Task Detail로 진입)
- Task Execution 이력
- 최근 Result (산출물 + changelog + 결정)
- 승인 대기 항목

Agent 실행 흐름은 MVP에서 친화적 다이어그램으로 표현한다. 기본은 선형, 병렬이나 분기가 있을 때만 분기 표시. 사용자에게 "DAG"라는 용어는 노출하지 않는다.

예:

```txt
Task: 주제 선정을 위한 인터뷰
Status: ready
Agents:
  - 인터뷰 에이전트 (System.Interview@v0.1)
  - 조사 에이전트 (System.Search@v0.2 + delta: 출처 지침 추가)
  - 검증 에이전트 (System.Verify@v0.1)

Agent 실행 흐름:
  인터뷰 → 조사 → 검증 → (결과 정리)

Inputs:
  - 프로젝트 목표
  - 기획 의도

Outputs:
  - 주제 후보 정리 메모
  - 결정: 최종 주제
```

MVP에서 `Inputs`는 사용자가 사전에 연결하는 항목이 아니라, Execution Loop이 실행 중 직접 접근해 **실제로 참조한 자료를 실행 후 채워 보여주는 목록**이다 (§ 8.3 입력 자료 접근). `Outputs`는 Result의 자료 변경 changelog(§ 5.11)에서 파생된다. 입력/출력의 명시적 편집은 P1.

### 5.7 Agent Assignment & Instance Panel

Agent Assignment Panel은 Task에 참여할 Agent Instance를 배정하고, 각 Instance의 delta를 확인/편집하는 UI다.

요소:

- 현재 배정된 Agent Instance 목록
  - 원본 (System.X@vN)
  - 적용된 delta (add / replace / remove)
- System Agent Catalog에서 추가 가능한 Agent 목록
- Agent 역할 요약
- Container Loop 제안의 흔적 (이 Agent가 시스템 제안으로 배정되었는지)
- 실행 순서 표시 (DAG 기반)
- 자식 Task로 자동 상속될 항목 표시

MVP에서는 다음 동작에 집중한다.

- 원본을 선택해 새 Agent Instance 추가
- 기존 Instance에 가벼운 delta 편집 (지침 추가, 도구 교체)
- Instance 제거
- 부모 Task에서 자동 상속된 Instance 확인 (자식 Task 화면에서)

원본 버전 알림이 있을 때:

- "이 에이전트의 새 버전(v0.3)이 있습니다. 비교 후 적용할 수 있습니다."
- 사용자가 명시적으로 적용해야 반영. 자동 follow X.

새 원본 생성(카탈로그 등록)은 P2로 분리한다. UI에는 placeholder만 둔다.

### 5.8 Container Loop Proposal Review

Container Loop이 산출한 제안을 사용자가 검토/승인하는 화면이다. 우측의 **Project Architect Assistant** (§ 5.13)와 함께 동작한다 — 대화로 의도를 수렴하고, 이 화면에서 정형화된 제안을 검토·수정한다.

대상:

- (P1) Project 자유 시작 시 — Phase 후보 제안
- (MVP 제외) Phase 정의 시의 Task 후보 제안 — Phase는 단순 form 기반 생성 (이름·설명·위치) 으로 한정. Container Loop은 활용 안 함.
- (P0) **Task 정의 시 (컨테이너 모드)** — 자식 Task 후보 + Agent 구성 + 실행 흐름 제안. MVP의 핵심 진입점.

#### 진입점

Task에는 두 진입점이 있다.

- **(a) 직접 추가** — 단순 form (이름·설명·Agent 직접 선택). 의도가 명확할 때.
- **(b) 구성 제안 받기** — Container Loop 의뢰. Project Architect Assistant 대화 → S16 검토 화면.

#### 요소

- 제안 컨텍스트 (어떤 의도/입력으로부터 만들어졌는지)
- 제안된 하위 노드 목록 (Task 카드 list)
- 각 카드의 정보 (compact 모드)
  - Task 이름
  - 제안된 Agent Instance chip 목록 (원본 + delta marker)
  - 제안된 실행 흐름 한 줄 요약 (예: "인터뷰 → 조사 → 검증 → 정리")
  - 카드 액션: [수정] / [제외]
- 화면 단위 액션
  - 모두 그대로 받기
  - 수정 후 확정
  - 다시 제안 요청
  - 전부 거부

#### 카드 [수정] = inline 확장 (form 모드)

카드의 [수정]을 누르면 **그 자리에서 카드가 확장**되어 form 모드가 된다. 다른 카드는 compact 유지. 검토 흐름이 끊기지 않게.

inline 편집 가능 항목:

- 이름 (text input)
- 목표·설명 (textarea, 선택)
- Agents (실행 순서) — drag handle로 순서 변경, 각 항목에 [원본+delta 편집] / [제거]
- + Catalog에서 Agent 추가 (dropdown picker, MVP)
- 실행 흐름 (Agent 순서 기반 자동 표시 — 병렬/분기는 P1)
- 입력/출력 자료 연결 (선택, 기본 비어 있음 — 확정 후 Task Detail에서 채울 수 있음)
- 카드 단위 액션: [완료] / [취소]

#### Agent delta 편집 = S17 drawer 분리

카드의 [원본+delta 편집] 버튼은 **S17 Agent Instance Editor**를 우측 drawer로 연다. S16 카드는 그대로 유지 — 사용자가 검토 컨텍스트를 잃지 않게 한다.

S17 drawer에서는:

- base 원본 정보 (System.X@vN)
- add / replace / remove delta 편집
- 자식 Task 자동 상속 toggle
- 원본 버전 갱신 알림(있을 때) + 비교 보기

상세는 § 5.14 Agent Instance Editor 및 03 § 8 S17 참고.

#### 자연어 수정 (Assistant 연동)

사용자가 우측 Assistant tab에 자연어로 수정 요청을 보내면 (예: "두 번째 Task의 조사 Agent에 검색 출처 제한 추가해줘") 시스템이 적용하고 S16 화면이 즉시 갱신된다. 변경된 항목은 짧은 highlight pulse로 표시되고, Assistant 응답 메시지에 변경 요약 한 줄이 함께 온다.

#### 제안의 데이터 상태

제안은 사용자 승인 전에는 데이터로 확정되지 않는다 (proposal 상태로 별도 보관). 캔버스에는 "초안" 톤으로 표시된다. [수정 후 확정] 또는 [모두 그대로 받기]를 누른 시점에 정식 Task로 캔버스에 반영된다.

### 5.9 Knowledge View

Knowledge View는 프로젝트의 구조화된 자료를 보여준다.

요소:

- 프로젝트 자료 트리
- 자료 유형별 필터
- 최근 업데이트 자료
- Task / Result와 연결된 자료
- 산출물과 연결된 원본 자료
- 외부 변경 감지 상태
- 재인덱싱 상태

각 자료에는 최근 갱신을 만든 Task Execution과 Result 참조가 함께 표시된다.

MVP에서 사용자는 앱 내부에서 자료를 조회하고 필요한 범위에서 수정한다. 로컬 파일을 직접 열어 편집하는 UX는 주요 흐름으로 제공하지 않는다.

### 5.10 Task Execution View

Task Execution View는 Task 안에서 Agent들이 실행되는 1회 인스턴스를 보여준다.

요소:

- 실행 목표
- 현재 실행 단계 (DAG의 어느 노드)
- 진행 중 Agent
- 사용한 입력 자료 (버전/시각 포함)
- 생성 중인 산출물
- 사용자 확인 요청
- 완료 보고
- 실행 로그 요약

> 이전 문서의 "Execution Session" 용어는 "Task Execution"으로 정정한다. 채팅 뉘앙스를 가진 "Session"은 제품 모델과 거리가 멀다.

일반 사용자에게는 agent loop, tool call, DAG, MCP 같은 내부 용어를 전면 노출하지 않는다. 필요한 경우 고급 로그로 분리한다.

### 5.11 Result View

Result View는 Task Execution의 최종 산출 Result를 보여주는 화면이다.

요소:

- 작업 요약 (사람이 읽을 한두 단락)
- 자료 변경 목록 (changelog 형태)
  - target (자료/파일)
  - operation (create / update / append / delete)
  - diff 또는 내용 요약
- 신규 산출물 목록
- (선택) 명시적 결정 텍스트
- 반영 대상 자료 (Project Knowledge)
- 메모리 후보 (Project Memory / User Memory 후보)
- 사용자 액션 (Result 확정 → Task 완료)

### 5.12 Approval Inbox

Approval Inbox는 사용자의 명시적 확인이 필요한 항목을 모은다.

대상:

- **Container Loop 제안 검토** (Phase / Task / Agent 구성)
- **Result 확정** (Task 완료를 위한 사용자 확인)
- 사용자 답변 요청
- 사용자 전역 메모리 저장 승인
- 프로젝트 자료 덮어쓰기 승인
- 외부 파일 변경 충돌 처리
- 위험한 파일 쓰기 작업 승인
- 템플릿 개선 제안 승인

MVP에서는 다음 항목을 우선한다.

- Container Loop 제안 검토
- Result 확정
- 사용자 전역 메모리 저장 승인
- 편집 중 외부 파일 변경 충돌 처리
- 위험 파일 쓰기 승인

### 5.13 Project Architect Assistant

Project Architect Assistant는 **Container Loop의 의도 수렴과 자연어 수정**을 담당하는 대화형 인터페이스다.

#### 위치

- 우측 Right Panel의 새 tab "Assistant"
- Task Detail의 다른 tab(Detail / Agents / Knowledge / Run / Result / History)과 같은 레이어에 위치
- 검토 화면(S16)이 Main에 표시될 때 함께 보이도록 default open

#### 페르소나

- 단일 페르소나 — "Project Architect"
- Task definition, Agent 구성, 실행 흐름을 짜는 데 특화된 어시스턴트 역할
- 일반 대화봇이 아님 — 제품 컨텍스트(Project / Phase / 현재 Task / 자료)를 기본 인지

#### 동작 흐름

```txt
1. 사용자가 의도를 자연어로 입력
   예: "이 Phase에서 책 주제를 결정하고 싶어요. AI와 직장인 관련."

2. 시스템이 의도를 평가
   - 충분히 명확하면: 즉시 제안 생성 → S16 검토 화면 표시
   - 모호하면: 명확화 질문 1~3개 → 사용자 답변 → 충분해지면 제안

3. 제안이 만들어지면 S16 Proposal Review가 Main에 표시되고,
   Assistant 메시지로 "n개의 자식 Task를 제안했어요. 왼쪽에서 검토하세요."
   + 핵심 요약 1~3줄.

4. 사용자가 자연어 수정 요청
   예: "2번 Task의 조사 Agent에 검색 출처: 메이저 언론사 위주 추가해줘."

5. 시스템이 적용:
   - S16의 해당 카드/항목을 즉시 갱신 (highlight pulse)
   - Assistant 응답에 "적용했어요. ②번 Task 조사 Agent의 추가 지침에 'X' 가
     반영됐어요." 한 줄 요약.

6. 사용자가 [수정 후 확정] 또는 [모두 그대로 받기] 액션 시
   - 초안이 정식 Task로 캔버스 반영
   - Assistant 메시지: "확정했어요. 캔버스에서 확인하세요."
```

#### MVP 제약

- 대화 세션은 **컨테이너(Phase / Task) 단위**로 분리. 한 Task의 Container Loop 의뢰가 끝나면 해당 세션은 archived.
- 같은 컨테이너에 다시 의뢰하면 **새 세션으로 시작**한다 (archived된 이전 대화를 이어 가지 않음). 이전 대화 컨텍스트 재개는 P1+.
- 멀티 세션 동시 진행은 MVP 제외 (한 번에 한 컨테이너의 의뢰).
- 자연어 수정으로 처리 가능한 범위는 S16에서 클릭으로 가능한 모든 편집 + Agent Instance delta 까지. 그 외 동작(예: 캔버스 전체 구조 변경)은 거부 또는 "캔버스에서 직접 해주세요" 응답.
- 일반 채팅(프로젝트 무관 잡담, deep research)은 MVP 범위 외. Assistant는 "Container Loop 의뢰 처리에 집중되어 있습니다" 정도로 응답.

#### UI 요구

- 채팅 메시지 표시 영역 + 입력 영역
- 사용자 메시지와 시스템 메시지를 시각적으로 구분 (강한 채팅 bubble은 피하고 가벼운 흐름)
- 메시지 안에서 S16 항목을 가리키는 anchor link 가능 (예: "②번 Task" 클릭 시 해당 카드로 scroll/highlight)
- 시스템이 진행 중일 때 inline status (예: "Agent 구성을 검토하는 중...")
- 길어진 대화는 panel 안에서 scroll, 최신 메시지가 하단 고정

### 5.14 Agent Instance Editor

Agent Instance Editor는 Agent Instance의 **원본(versioned) + delta(add / replace / remove)** 를 확인하고 편집하는 화면이다. S16 카드의 [원본+delta 편집] 또는 S06 Agent Assignment Panel에서 진입한다.

#### 위치

- 우측 drawer 형태. 진입 시 main 컨텍스트(S16 또는 Task Detail)는 그대로 유지.
- 사용자가 검토 또는 작업 흐름을 잃지 않게 한다.

#### 요소

- Base 원본 정보 (System.X@vN) + role summary
- 적용된 delta
  - Add — 추가 지침 / 추가 도구 / 추가 출처 정책 등
  - Replace — 도구 교체 / 출력 형식 교체 등
  - Remove — 제외 항목
- 자식 Task 자동 상속 toggle
- 사용 중인 Task 표시
- 원본 버전 갱신 알림 (있을 때) + [비교 보기]
- 적용 / 취소 actions

#### MVP 제약

- delta 편집은 **form + 자유 텍스트** 혼합. 사전 정의된 항목 (검색 출처, 도구 ID 등)은 선택지로 제공하고, 자유 텍스트(추가 지침)는 textarea.
- 새 원본을 System Catalog에 등록하는 entry는 placeholder만 둠 (P2).
- 원본 갱신 알림의 [비교 보기]는 P1 — MVP는 알림 표시 + 명시적 "v0.3으로 갱신" 버튼만.

## 6. 정보 구조

앱의 논리적 정보 구조는 다음과 같다.

```txt
Workspace
  User Memory
    - 글쓰기 스타일
    - 코딩 스타일
    - 선호 리뷰 기준
    - 반복 프로젝트 방식
    - 승인된 개인 규칙

  System Agent Catalog (전역, versioned, 불변)
    - 글 작성 에이전트 v0.x
    - 비평 에이전트 v0.x
    - 퇴고 에이전트 v0.x
    - 조사 에이전트 v0.x
    - 인터뷰 에이전트 v0.x
    - 검증 에이전트 v0.x
    - 리뷰 에이전트 v0.x
    - 디버깅 에이전트 v0.x
    - 플롯 / 캐릭터 / 문체 에이전트 v0.x
    - 코딩 에이전트 v0.x

  Project Type Templates
    Book Publishing Template
      - knowledge schema
      - phase structure
      - phase별 초기 task
      - default agent picks (from catalog)
      - artifact types

    Novel Writing Template
      - (동일 구조)

    Coding Project Template
      - (동일 구조)

  Projects
    Project
      - project metadata
      - selected template
      - project-local template copy
      - (선택) project default agent layer
      - knowledge schema instance
      - phases: [ Phase ]
      - artifacts
      - project memory
      - approvals
      - file sync state

      Phase
        - name, goal, status
        - tasks: [ Task ]   (선형 순서)

      Task
        - name, goal, depends_on
        - agent_instances: [ Agent Instance ]
        - dag                              # 내부 Agent 실행 흐름
        - children: [ Task ]?              # 재귀 (옵션)
        - state
        - executions: [ Task Execution ]   # 0..N
        - result?                          # 완료 시 채워짐

      Agent Instance
        - base: { catalog_id, version }
        - delta: { add, replace, remove }

      Task Execution
        - started_at, finished_at
        - used_agent_instances
        - used_input_versions
        - log_ref, result_ref

      Result
        - summary
        - changes: [ { target, operation, diff_or_content_ref } ]
        - new_artifacts
        - decision?
```

핵심 원칙:

- 템플릿은 시작점이고, 실제 프로젝트는 템플릿의 local copy를 가진다.
- 프로젝트별 수정은 원본 템플릿을 즉시 변경하지 않는다.
- 프로젝트에서 검증된 개선은 향후 template improvement proposal로 승격될 수 있다.
- Agent는 System Catalog에 versioned 원본으로 존재하고, Task에 배정되는 것은 Agent Instance (원본 + delta) 다.
- Agent Instance의 원본 버전은 잠겨 있으며, 원본 갱신은 알림으로만 표시된다.
- 자식 Task는 부모 Task의 Agent Instance를 자동 상속, 추가 delta 가능.

## 7. Template and Customization Policy

### 7.1 Template Instance

사용자가 템플릿으로 프로젝트를 만들면 다음 항목이 프로젝트 내부에 복사된다.

- knowledge schema
- initial knowledge files
- phase structure
- phase별 초기 task (일부)
- default agent picks (System Catalog에서 어떤 원본을 default로 가져올지)
- default agent instances (각 task별 초기 Agent Instance — 보통 원본 그대로, delta는 비어 있음)
- artifact type definitions
- memory policy

이후 사용자의 수정은 해당 프로젝트에만 적용된다.

### 7.2 Customization Level

MVP에서 일반 사용자가 수정할 수 있는 항목:

- Phase 이름·설명·순서·추가·삭제
- Task 이름·설명·순서·추가·삭제
- Task 간 단순 의존성
- Task 재귀 자식 추가
- Task별 참여 Agent Instance 배정
- Agent Instance delta (지침 추가, 도구 교체)
- Task별 입력/출력 자료 연결 확인

Container Loop이 제안을 만들 때 사용자는 다음을 선택할 수 있다.

- 그대로 받기
- 항목별 수정
- 거부

MVP 이후로 미루는 항목:

- Agent 원본 (System Catalog) 신규 등록
- Agent 내부 system prompt 직접 편집
- tool permission 세밀 편집
- 세부 실행 조건 편집
- retry policy
- output schema 직접 편집
- 템플릿 버전 배포 관리
- 사용자가 Task 내부 DAG를 자유롭게 그리는 builder

### 7.3 Template Improvement

MVP에서는 템플릿 개선 제안을 데이터 구조로는 고려하되, 완성형 편집 UI는 후순위로 둔다.

예:

```txt
사용자가 도서 출판 프로젝트에서 매번 "챕터 초안 작성 후 바로 문체 퇴고를 먼저 하고 비평을 받기"로 순서를 바꾼다.

앱은 향후 다음 제안을 만들 수 있다.

Template improvement proposal:
- 도서 출판 템플릿의 기본 흐름에서 "비평"과 "문체 퇴고" 순서를 조정할지 검토
```

MVP에서는 프로젝트 local customization이 우선이며, 템플릿 자체 변경은 수동 또는 후속 기능으로 둔다.

## 8. Task Execution Policy

### 8.1 Task State

Task는 다음 상태를 가진다.

```txt
not_started
proposal_pending     # Container Loop 제안 검토 대기
ready
running
waiting_user_input
waiting_approval     # Result 확정 또는 자료 반영 승인 대기
blocked
completed
archived
```

상태 설명:

- `not_started`: 아직 실행 조건이 준비되지 않음
- `proposal_pending`: Container Loop이 만든 Task 정의/Agent 구성이 사용자 승인 대기 중
- `ready`: 실행 가능
- `running`: Execution Loop 동작 중
- `waiting_user_input`: 사용자의 답변이 필요함
- `waiting_approval`: Result 확정 또는 자료 반영 승인 대기
- `blocked`: 필요한 자료나 결정이 없어 진행 불가
- `completed`: Result 확정 완료
- `archived`: 현재 흐름에서 제외됨

### 8.2 Container Loop Lifecycle

Container Loop은 컨테이너 단위에서 동작한다. MVP의 주 진입점은 **Task 컨테이너 모드(자식 Task 제안)**이며, Project 자유 시작 시 Phase 후보 제안은 P1, Phase 안의 Task 후보 제안은 MVP 제외(Phase는 단순 form).

#### 인터페이스 모델 (D안 — 대화 + 검토 화면 혼합)

```txt
1. [Assistant] 사용자가 컨테이너의 의도를 자연어로 입력
   - 우측 Project Architect Assistant tab에서 대화 시작
   - 예: "이 Task에서 책 주제를 결정하고 싶어요. AI와 직장인 관련."

2. [Assistant] 시스템이 명확화 질문 (필요한 경우만)
   - 충분히 명확하면 바로 3단계로 넘어감
   - 모호하면 1~3개 질문 → 사용자 답변

3. [Container Loop] 산출
   - 하위 노드 후보 (Task)
   - 각 Task의 Agent Instance 후보 (원본 + 제안 delta)
   - 각 Task의 Agent 실행 흐름 (DAG)

4. [Main → S16] Proposal Review 화면이 Main에 표시됨
   - 카드 list로 제안 표시 (compact 모드)
   - 카드 단위 [수정] / [제외], 화면 단위 [모두 그대로 받기] / [수정 후 확정] / [다시 제안 요청] / [전부 거부]
   - 우측 Assistant 메시지: "n개의 자식 Task를 제안했어요. 왼쪽에서 검토하세요." + 1~3줄 요약

5. [수정 — 두 경로]
   a. 카드 [수정] 클릭 → 카드 inline 확장 (form 모드)
      - 이름·목표·Agent 추가/제거/순서·실행 흐름·입출력 자료 연결을 같은 자리에서 편집
      - Agent Instance delta 편집은 카드 안의 [원본+delta 편집] → S17 drawer
   b. Assistant tab에 자연어 수정 요청
      - 시스템이 적용 → S16 해당 항목 즉시 갱신 (highlight pulse) + Assistant 응답에 변경 요약

6. [확정]
   - 사용자가 [수정 후 확정] 또는 [모두 그대로 받기] 클릭
   - proposal → 정식 Task / Agent Instance로 캔버스에 반영
   - Assistant 메시지: "확정했어요. 캔버스에서 확인하세요."
```

#### 데이터 상태

- 제안은 사용자 승인 전에는 데이터로 확정되지 않는다 (proposal 상태로 별도 보관).
- 캔버스에는 "초안" 톤(dashed border)으로 표시.
- 확정 시점에 정식 Task로 전환되고, 캔버스 톤도 정식으로 바뀐다.

#### 명확화 질문 트리거

"즉시 제안"과 "명확화 질문" 사이의 분기(위 2단계)는 **흐름을 막는 결정이 아니다.** 시스템이 질문을 생략하고 곧장 제안을 내놓아도, 사용자는 S16 수정과 Assistant 자연어 수정으로 결과를 수렴시킬 수 있기 때문이다. 따라서 트리거 임계값은 정확도보다 UX 품질의 문제이며, MVP는 단순 휴리스틱으로 시작한다.

- 의도 입력에서 **도메인 / 기술 / 제약 중 둘 이상이 비어 있으면** 명확화 질문 1~3개를 던진다. 그 외에는 즉시 제안.
- 임계값 정교화는 후속 튜닝 과제로 둔다(§ 15).

### 8.3 Task Execution Lifecycle

Execution Loop은 확정된 Task에서 동작한다.

```txt
1. 사용자가 Task를 실행 시작한다.
2. 앱이 입력 자료, Agent Instance, DAG를 확인한다.
3. 부족한 자료나 질문이 있으면 사용자에게 요청한다.
4. Task Execution 인스턴스가 생성된다.
5. DAG에 따라 Agent들이 실행된다.
6. 산출물 후보(Result 후보)가 생성된다.
7. 사용자가 Result를 검토하고 확정한다 (필요한 경우 항목별 승인).
8. 프로젝트 자료와 메모리가 업데이트된다.
9. Task가 completed 상태로 전환된다.
```

#### 입력 자료 접근

MVP에서 Task는 입력 자료를 사전에 일일이 연결(wiring)하지 않는다. Execution Loop이 실행 중 필요한 Project 자료(소스 트리 + `knowledge/`)에 **직접 접근**하고, 실제로 읽은 파일과 그 버전만 Task Execution의 `used_input_versions`에 기록한다. 따라서 Task Detail의 "입력 자료"는 사전 선언 목록이 아니라 **실행 후 참조한 자료 목록**으로 표시된다. (입력/출력 자료의 명시적 편집은 P1 — § 11.2.) 출력 측은 Result의 자료 변경 changelog(§ 5.11)가 담당한다.

### 8.4 Execution Visibility

일반 사용자에게 보여줄 정보:

- 현재 DAG의 어느 단계
- 어떤 Agent가 작업 중인지
- 어떤 자료를 사용 중인지
- 어떤 산출물이 생성되는지
- 사용자 확인이 필요한 항목
- 완료 후 업데이트된 자료
- Result의 작업 요약 + 자료 변경 changelog + (선택) 결정

고급 로그로 분리할 정보:

- raw model messages
- tool call detail
- retry detail
- internal planner state
- embedding/search debug data
- DAG raw structure

### 8.5 Phase Completion

Phase 완료는 **사용자 수동 확정**이다.

- 하위 Task가 모두 completed여도 Phase는 자동 닫히지 않는다.
- 사용자가 "이 Phase 마무리" 액션을 트리거하면 Phase가 done 상태로 전환된다.
- Phase 완료 시 사용자는 선택적으로 Phase 단위 결과 요약 메모를 남길 수 있다 (P1, MVP에서는 단순 확정 버튼).
- **다음 Phase로의 자동 전환은 없다.** 다음 Phase 진입은 Project Home의 "다음 추천 Task / Phase"(§ 5.4)가 안내하고, 사용자가 캔버스에서 직접 이동한다. (자동 advance를 두지 않는 것은 자동 연쇄 실행 금지 — § 2.2 — 와 같은 선상이다.)

### 8.6 실행 동시성과 쓰기 권한

MVP는 **한 번에 하나의 Execution Loop만 활성**으로 둔다. 자동 연쇄 실행(§ 2.2)과 멀티 세션 동시 진행(§ 5.13 MVP 제약)을 제외하는 것과 같은 선상이며, 단일 사용자 local-first 전제에서 동시 실행 충돌을 원천적으로 없앤다. 따라서 MVP에서는 "동일 자료를 여러 Task가 동시에 수정"하는 충돌이 발생하지 않고, 필요한 것은 외부 파일 변경 감지(§ 9.3)뿐이다.

동시 실행은 P1에서 도입하며, 그때의 쓰기 권한 모델을 다음으로 정의한다 (Reader-Writer Lock 차용).

- Execution Loop은 기본 **읽기 모드**로 동작하고, 여러 Loop이 Project 자료를 동시에 읽을 수 있다.
- 쓰기 도구(파일 생성/수정 등)를 호출하는 시점에 해당 Loop의 권한이 **쓰기로 에스컬레이션**된다. 쓰기는 project-level 단일 배타 권한이다.
- 에스컬레이션은 **suspend-and-enqueue** 방식이다 — 쓰기를 원하는 Loop은 자기 읽기 점유를 양보하고 쓰기 큐에 FIFO로 들어간다. (읽기를 쥔 채 대기하는 hold-and-wait는, 두 Loop이 동시에 쓰기로 올라갈 때 서로의 종료를 기다리는 lock-upgrade 교착을 일으키므로 금지한다.)
- 프로젝트가 quiescent(활성 실행 Loop 없음)해지면 쓰기 큐의 head에 쓰기 권한을 부여한다.
- 쓰기 권한 부여 시, 해당 Loop이 읽었던 입력 자료 버전(`used_input_versions`, § 8.3)을 현재 버전과 대조한다. 달라졌으면 Result를 "재검토 필요"로 표시한다(§ 9.3의 변경 경고 재사용). **자동 merge는 하지 않으며**, 사용자가 Result View(§ 5.11)에서 판단한다.

### 8.7 실패와 재시도

- Execution Loop이 실패하면 Result 후보를 **failed로 표시**하고, 실제로 발생한 자료 변경은 changelog로 노출한다. 사용자가 Result View(§ 5.11)에서 확정 또는 거부를 선택한다.
- **자동 rollback과 자동 재시도는 MVP 범위가 아니다 (P1+).** 코딩 프로젝트는 실행 도중 실제 파일 쓰기(테스트 실행 등)가 필요하므로, 부분 쓰기가 남은 상태의 복구는 P1 이후로 둔다.

## 9. Knowledge and Storage Policy

### 9.1 Canonical Data

MVP의 기본 원칙은 local-first다.

권장 저장 방식:

- Markdown: 사람이 읽을 수 있는 프로젝트 지식과 산출물
- JSON: 프로젝트 설정, Phase / Task / Agent Instance, schema version
- SQLite 또는 index store: 검색 인덱스, Task Execution 이력, 참조 관계, 임베딩, 상태 조회용 캐시

앱은 Markdown 파일을 직접 수정 가능한 공식 UX로 강조하지 않는다. 하지만 파일은 로컬에 존재하므로 사용자가 외부에서 수정할 수 있다는 전제로 설계한다.

### 9.2 Project Folder Structure

예상 구조:

```txt
my-project/
  project.json
  phases.json
  tasks.json
  agent-instances.json

  knowledge/
    overview.md
    schema.json
    notes/
    tasks/
    artifacts/

  executions/
    <execution-id>.json

  index/
    search.db
```

프로젝트 유형별로 `knowledge/` 아래의 기본 구조가 달라진다.

도서 출판 예:

```txt
knowledge/
  book-outline.md
  audience.md
  chapters/
    chapter-01.md
    chapter-02.md
  critique/
  revisions/
  publishing-checklist.md
```

소설 쓰기 예:

```txt
knowledge/
  premise.md
  worldbuilding.md
  characters/
  plot/
  scenes/
  style-guide.md
```

개인 코딩 프로젝트 예:

```txt
knowledge/
  overview.md
  requirements.md
  decisions/
  milestones/
  implementation-checks/
  reviews/
  debugging/
  release-notes.md
```

### 9.3 File Change Policy

파일 변경 처리는 다음 정책을 따른다.

- 앱에서 편집 중이지 않은 파일이 외부에서 바뀌면 자동 재인덱싱한다.
- 앱에서 편집 중인 자료가 외부에서 바뀌면 충돌 가능 상태를 표시한다.
- 충돌 가능 상태에서는 사용자 확인 전까지 자동 덮어쓰기를 하지 않는다.
- Task Execution은 실행 시점에 사용한 입력 자료의 수정 시각 또는 버전을 기록한다.
- Agent 실행 도중 입력 자료가 바뀐 경우 실행 결과에 경고를 남길 수 있다.

MVP에서 필요한 UI 상태:

- 최신 상태
- 재인덱싱 중
- 외부 변경 감지됨
- 충돌 가능
- 재인덱싱 실패

## 10. Memory Policy

### 10.1 Project Memory

Project Memory는 프로젝트 내부에만 영향을 준다.

자동 저장 가능 항목:

- 프로젝트 목표
- 현재 상태
- 주요 결정 사항 (Result의 명시적 결정 텍스트 포함)
- Phase / Task 진행 상황
- 선택한 템플릿
- 프로젝트별 용어
- 사용자가 명시한 제약
- 완료된 Task 요약 (Result 작업 요약)
- 산출물 요약

자동 저장 시에도 출처(어떤 Task Execution / Result로부터 추출되었는지), 생성 시점, 관련 자료를 기록해야 한다.

### 10.2 User Memory

User Memory는 여러 프로젝트에 영향을 준다.

승인 필요 항목:

- 선호하는 글쓰기 스타일
- 선호하는 소설 문체 또는 장면 구성 방식
- 선호하는 코딩 스타일
- 반복적으로 사용하는 리뷰 기준
- 프로젝트 진행 방식에 대한 개인 규칙
- Agent 응답 형식 선호

예:

```txt
제안된 사용자 메모리:
"사용자는 챕터 초안을 받을 때 먼저 핵심 주장과 독자 기대효과를 요약한 뒤 본문 초안을 받는 것을 선호한다."

근거:
- 개인 에세이 출판 프로젝트의 1장/2장 초안 Task Execution에서 동일한 피드백을 제공함

Actions:
[승인] [이번 프로젝트에만 저장] [거부]
```

### 10.3 Memory Review

MVP에서는 복잡한 memory 정리 정책을 제공하지 않는다.

단, 다음 정보는 저장해야 한다.

- memory id
- scope
- source execution
- source task
- source project
- created at
- updated at
- approval state
- confidence
- related artifacts

향후 오래되거나 충돌하는 memory를 정리하기 위한 기반이다.

## 11. 기능 우선순위

### 11.1 P0

P0 기능은 MVP 데모와 검증에 반드시 필요하다.

- 프로젝트 생성/전환
- 템플릿 선택
- 세 가지 starter template 제공
- 템플릿 기반 초기 자료/Phase/Task/Agent 구성 생성
- 프로젝트 홈
- Phase + Task 캔버스 조회
- **Phase 단순 form 기반 추가/삭제/이름·순서 수정** (Container Loop 미사용)
- Task 두 진입점: **(a) 직접 추가 form** / **(b) 구성 제안 받기**
- Task 추가/삭제/이름·순서 수정
- Task 재귀 자식 추가/진입 (UI 2단계)
- Task별 Agent Instance 배정 (dropdown picker)
- Agent Instance delta 편집 (지침 추가, 도구 교체) — S17 Agent Instance Editor drawer
- **Container Loop "제안 → 승인" UX (D안 — 대화 + 검토 화면 혼합)**
  - 우측 Project Architect Assistant tab (대화로 의도 수렴 + 자연어 수정)
  - Main S16 Proposal Review (카드 list + inline 확장 수정)
- S16 카드 inline 편집 (이름·목표·Agent·순서·입출력 자료)
- 자연어 수정 → S16 자동 갱신 (highlight pulse)
- Task 상세 조회 + Agent 실행 흐름 친화적 시각화
- Task Execution 생성/실행 상태 표시
- Result 생성 + 작업 요약 + 자료 변경 changelog + (선택) 결정
- Result 확정 → Task 완료
- 프로젝트 자료 자동 업데이트
- 프로젝트 메모리 자동 업데이트 후보 (Result 기반)
- 사용자 메모리 후보 승인
- 로컬 파일 변경 감지
- 자동 재인덱싱 상태 표시
- 충돌 가능 상태 표시
- Phase 수동 완료
- 완료 보고

### 11.2 P1

P1 기능은 제품 차별화를 강화한다.

- Task 간 분기 의존성
- Task 안 Agent 실행 흐름의 분기/병렬 표현
- Task별 입력/출력 자료 편집
- 산출물 version 관리
- 프로젝트 자료 검색
- Agent Catalog 둘러보기 화면 (역할 설명·예시 포함)
- Agent Instance 원본 갱신 비교/적용 UI
- 자식 Task에 자동 상속된 Instance 명시적 가시화
- Project 자유 시작 시 Phase 후보 Container Loop 제안 (P0는 템플릿 기반만)
- 템플릿 개선 제안
- 사용자 전역 memory 관리 화면
- 고급 실행 로그 제한 공개
- 프로젝트별 스타일/규칙 관리 (Project Default Agent Layer)
- 외부 자료 링크 관리
- Phase 단위 결과 요약 메모

### 11.3 P2

P2 기능은 확장성과 고급 자동화를 위한 기반이다.

- System Agent Catalog 원본 신규 등록 (사용자 제작 에이전트)
- Agent Catalog 관리 화면
- Agent marketplace
- custom tool permission 편집
- Agent 내부 prompt 직접 편집
- 복잡한 workflow builder (사용자가 임의 DAG 편집)
- 임의 DAG 편집
- 자동 연쇄 실행 정책
- Git/GitHub 연동
- IDE 연동
- 출판 플랫폼 연동
- cloud sync
- 팀 공유 프로젝트
- 조직 공통 지식 저장소

## 12. 주요 사용자 흐름

### 12.1 프로젝트 생성 흐름

```txt
1. 사용자가 새 프로젝트를 만든다.
2. 프로젝트 이름과 목표를 입력한다.
3. 도서 출판, 소설 쓰기, 개인 코딩 프로젝트 중 템플릿을 선택한다.
4. 앱이 템플릿의 자료 구조, Phase 구성, Phase별 초기 Task, Agent 구성을 보여준다.
5. 사용자가 생성한다.
6. 앱이 프로젝트 폴더와 초기 자료를 만든다.
7. 앱이 Phase + Task 캔버스를 생성한다.
8. 사용자는 캔버스에서 Phase 흐름과 Task별 Agent 배정을 확인한다.
```

### 12.2 Container Loop 제안·승인 흐름

```txt
1. 사용자가 Phase 또는 Task에 진입해 의도/목표를 명시한다.
2. Container Loop이 부모 컨텍스트와 의도를 바탕으로 다음을 제안한다.
   - 하위 노드 (Task 또는 자식 Task)
   - 각 노드의 Agent Instance (원본 + delta 후보)
   - Agent 실행 흐름
3. 제안이 Container Loop Proposal Review 화면에 표시된다.
4. 사용자는 그대로 받기 / 항목별 수정 / 거부 중 선택한다.
5. 승인된 항목이 실제 Task / Agent Instance로 확정된다.
```

### 12.3 Task 커스텀 흐름

```txt
1. 사용자가 Phase + Task 캔버스를 연다.
2. Task를 추가하거나 기존 Task를 선택한다.
3. Task 이름과 설명을 수정한다.
4. Task에 참여할 Agent Instance를 배정한다 (Container Loop 제안 활용 가능).
5. Agent Instance의 delta(지침 추가, 도구 교체)를 필요 시 편집한다.
6. 필요한 경우 Task 간 단순 의존성을 표시한다.
7. 필요한 경우 자식 Task를 추가한다.
8. 앱은 변경된 구성을 프로젝트 local에 저장한다.
9. 원본 템플릿과 System Catalog는 변경하지 않는다.
```

### 12.4 Task 실행 흐름

```txt
1. 사용자가 Task를 선택한다.
2. 앱이 입력 자료, 출력 자료, Agent Instance(들), 실행 흐름을 보여준다.
3. 사용자가 실행을 시작한다.
4. Task Execution 인스턴스가 생성된다.
5. Execution Loop이 DAG에 따라 Agent들을 실행한다.
6. 앱이 현재 단계와 사용 자료를 표시한다.
7. Result 후보가 생성된다 (작업 요약 + 자료 변경 + 산출물 + 선택적 결정).
8. 사용자가 Result를 검토하고 확정한다.
9. 프로젝트 자료와 메모리가 업데이트된다.
10. Task가 completed로 전환된다.
```

### 12.5 도서 출판 Task 실행 예 (재귀 포함)

```txt
1. 사용자가 "주제 선정" Task를 연다.
2. Container Loop이 자식 Task 후보 — "주제 선정을 위한 인터뷰", "소재 검색", "최종 주제 선정" — 와 Agent 구성을 제안한다.
3. 사용자는 검토하고 일부 수정한다.
   예: 조사 Agent의 검색 출처 지침을 "메이저 언론사 위주"로 추가.
4. 자식 Task들이 확정되고 Execution Loop으로 차례대로 실행된다.
5. 각 자식 Task가 Result(자료 변경 + 요약)를 남긴다.
6. "최종 주제 선정" Task의 Result에 명시적 결정 — "주제 = AI 시대에 적응하기 위한 직장인 생존기" — 가 기록된다.
7. 사용자가 "주제 선정" Task의 Result를 확정한다.
8. Phase "기획 정리"의 다음 Task ("글의 흐름 정하기") 진행.
9. 프로젝트 메모리에 1차 주제 결정이 자동 추출된다.
```

### 12.6 개인 코딩 Task 실행 예

```txt
1. 사용자가 "마일스톤 1 구현 점검" Task를 연다.
2. 앱이 요구사항, 마일스톤 정의, 구현 상태를 입력 자료로 표시한다.
3. 리뷰 / 디버깅 / 코딩 Agent Instance 구성이 표시된다.
4. Execution Loop:
   - 리뷰 Agent가 요구사항 대비 구현 상태를 점검.
   - 디버깅 Agent가 실패 로그/이슈 기록 분석.
   - 코딩 Agent가 수정 방향 또는 패치 초안 제안.
5. Result가 생성된다 — 구현 점검 자료 업데이트, 디버깅 기록 추가, 작업 요약.
6. 사용자가 Result를 확정한다.
7. 프로젝트 메모리에 마일스톤 상태가 반영된다.
```

### 12.7 파일 변경 감지 흐름

```txt
1. 사용자가 앱 밖에서 프로젝트 파일을 수정한다.
2. 앱이 파일 변경 이벤트를 감지한다.
3. 해당 파일이 앱에서 편집 중이 아니면 자동으로 재인덱싱한다.
4. 해당 파일이 앱에서 편집 중이면 충돌 가능 상태를 표시한다.
5. 사용자는 다시 불러오기, 현재 편집 유지, 비교 후 반영 중 하나를 선택한다.
6. 앱은 선택 결과를 반영하고 sync state를 업데이트한다.
```

### 12.8 Memory 승인 흐름

```txt
1. Task Execution 완료 후 Result의 작업 요약과 결정 텍스트로부터 사용자 전역 memory 후보가 제안된다.
2. Approval Inbox에 항목이 생성된다.
3. 사용자는 승인, 이번 프로젝트에만 저장, 거부 중 선택한다.
4. 승인된 항목은 User Memory에 저장된다.
5. 이후 다른 프로젝트의 Task Execution에서 retrieval 대상이 된다.
```

### 12.9 Container Loop 의뢰 흐름 (Task 자식 구성 제안)

```txt
1. 사용자가 Task Detail에서 [구성 제안 받기] 클릭
   → 우측 Right Panel의 Assistant tab 활성, 의도 입력란에 포커스.

2. 사용자가 자연어로 의도 입력
   예: "이 Task에서 책 주제를 결정하고 싶어요. AI와 직장인 관련."

3. 시스템이 의도 평가
   - 명확하면: 즉시 제안 생성 (4단계로)
   - 모호하면: 명확화 질문 1~3개 ↔ 사용자 답변 (반복) → 충분해지면 4단계

4. Container Loop이 제안 생성 → Main이 S16 Proposal Review로 전환
   - 카드 list에 자식 Task 후보 표시 (compact)
   - Assistant 메시지: "n개의 자식 Task를 제안했어요." + 핵심 요약 1~3줄

5. 사용자가 검토·수정
   a. 카드 [수정] → inline form 모드 (이름·목표·Agent·순서·입출력)
   b. Agent별 [원본+delta 편집] → S17 Agent Instance Editor (drawer)
   c. 또는 Assistant tab에 자연어 수정 요청
      → 시스템이 적용, S16의 해당 항목 highlight pulse + Assistant 응답에 변경 요약

6. 사용자가 [수정 후 확정] 또는 [모두 그대로 받기] 클릭
   → proposal 상태 → 정식 Task·Agent Instance로 캔버스 반영
   → Assistant 메시지: "확정했어요."
```

## 13. UX 원칙

- 첫 화면은 프로젝트 중심이어야 한다.
- 사용자는 채팅 목록보다 프로젝트 목록을 먼저 보아야 한다.
- 사용자는 프로젝트 홈에서 현재 Phase 상태와 다음 할 일을 바로 이해해야 한다.
- 캔버스는 복잡한 workflow builder가 아니라 **Phase + Task** 흐름 지도여야 한다.
- Phase는 큰 흐름의 마디, Task는 실행의 단위로 일관되게 보여야 한다.
- Task 노드에는 참여 Agent Instance가 명확히 보여야 한다.
- Task 상세에서 Agent 실행 흐름(DAG)을 친화적으로 시각화하되, "DAG"라는 용어는 노출하지 않는다.
- 일반 사용자에게 agent loop, MCP, tool call, Container Loop, Execution Loop 같은 내부 용어를 전면 노출하지 않는다. 친화적 표현으로 매핑한다.
- Agent는 기술 단위가 아니라 역할 단위로 표현한다. Agent Instance의 "원본 + delta"는 사용자에게 가시화한다.
- 시스템이 만든 모든 제안(Container Loop 산출물)은 항상 **제안(proposal)** 으로 표시되고, 사용자가 **그대로 받기 / 수정 / 거부** 중 선택할 수 있어야 한다. 자동 확정은 금지.
- Container Loop 의뢰는 **대화(Assistant tab) + 검토 화면(S16)** 의 혼합 인터페이스로 동작한다. "현재 안(current proposal)"의 single source of truth는 항상 S16이며, 대화는 의도 수집과 자연어 수정 채널이다.
- 자연어 수정 요청은 S16에 즉시 반영되고, 변경 항목은 짧은 시각 신호(highlight pulse)와 Assistant 응답의 한 줄 요약으로 사용자에게 통지된다.
- Assistant는 "Project Architect" 단일 페르소나로, 일반 채팅이 아니라 Container Loop 의뢰 처리에 집중되어 있음을 카피로 명확히 한다.
- 자료는 단순 파일 목록이 아니라 프로젝트 유형별 작업 자료로 보여준다.
- Result는 **작업 요약 + 자료 변경 changelog + (선택) 결정** 으로 표시한다. 한 줄 결과로 줄이지 않는다.
- 산출물과 memory는 항상 source(어떤 Execution / Result)와 연결되어야 한다.
- 자동 저장되는 지식과 승인 필요한 지식을 명확히 구분한다.
- 파일 변경 상태는 숨기지 말고 사용자가 이해할 수 있는 말로 표시한다.
- 앱 내부 편집을 기본으로 하되, 외부 파일 변경 가능성은 정상 상태로 취급한다.
- 템플릿은 시작점이고, 프로젝트별 커스텀은 자연스러워야 한다.

## 14. MVP 성공 기준

MVP가 성공했다고 판단할 수 있는 기준:

- 사용자가 3분 안에 템플릿 기반 새 프로젝트를 만들 수 있다.
- 사용자가 생성된 캔버스에서 Phase 흐름과 Task별 Agent를 설명할 수 있다.
- 사용자가 Container Loop의 "제안 → 승인" UX를 자연스럽게 받아들이고 그대로 받기/수정/거부를 적절히 사용한다.
- 사용자가 Task별 참여 Agent를 확인하고 변경할 수 있다.
- 사용자가 Agent Instance에 가벼운 delta(지침 추가, 도구 교체)를 적용할 수 있다.
- 사용자가 Task에 재귀 자식 Task를 추가하고 자식 화면으로 진입할 수 있다.
- 사용자가 Task를 실행하고 Result(작업 요약 + 자료 변경 + 선택적 결정)를 확인할 수 있다.
- Task Execution 결과가 연결된 프로젝트 자료에 반영된다.
- 프로젝트 메모리가 Result 기반으로 자동 업데이트된다.
- 사용자 전역 메모리 후보가 승인 대기함에 생성되고, 승인 여부를 선택할 수 있다.
- 외부 파일 변경이 발생했을 때 앱이 자동 재인덱싱 또는 충돌 가능 상태를 표시한다.
- 도서 출판, 소설 쓰기, 개인 코딩 프로젝트가 모두 같은 구조로 동작하되, 자료와 Phase·Agent 구성은 다르게 보인다.
- 사용자가 다음 Task를 시작할 때 이전 Task의 자료와 결정 사항을 다시 설명하지 않아도 된다.

## 15. 열린 질문

현재 남은 주요 열린 질문은 다음과 같다.

- 세 가지 starter template의 초기 완성도를 어느 수준까지 맞출지.
- MVP 데모의 primary scenario를 도서 출판으로 둘지, 개인 코딩 프로젝트로 둘지.
- Container Loop이 한 Task 안에 여러 Agent의 DAG를 어떤 패턴으로 생성하는지 (사전 정의된 패턴 카탈로그 vs 자유 생성).
- Container Loop의 Agent 카탈로그 검색 모델 (키워드 / 임베딩 / 태그).
- Task 재귀 깊이 노출 — UI 기본 2단계 외에 3단계 이상을 어떤 진입 패턴으로 노출할지.
- Result 반영 승인 정책을 모든 자료 업데이트에 적용할지, 주요 자료 덮어쓰기에만 적용할지.
- Result의 changeset 데이터 모델 세부 (operation 종류, diff 표현).
- 파일 충돌 처리 UI에서 diff view를 MVP에 포함할지.
- SQLite를 MVP부터 사용할지, 초기에는 JSON index로 시작할지.
- System Agent Catalog의 초기 sourcing 범위 및 버전 노출 정책.
- 사용자 전역 memory 후보를 언제 제안할지 (매 Execution / Phase 종료 / 사용자 트리거).
- 템플릿 개선 제안을 MVP에서 화면에 노출할지, 데이터 구조만 남길지.
- ~~Container Loop Assistant의 명확화 질문 트리거 기준 — 어떤 의도 모호도에서 질문을 던질지.~~ → **결정**: non-blocking. MVP는 단순 휴리스틱(도메인/기술/제약 중 둘 이상 누락 시 질문, § 8.2). 임계값 정교화만 후속 튜닝 과제로 남김.
- ~~Container Loop Assistant 대화 세션의 지속성 — 같은 컨테이너에 재의뢰할 때 이전 대화 컨텍스트를 이어 갈지, 새로 시작할지.~~ → **결정**: MVP는 재의뢰 시 새 세션으로 시작(§ 5.13). 이전 대화 재개는 P1+.
