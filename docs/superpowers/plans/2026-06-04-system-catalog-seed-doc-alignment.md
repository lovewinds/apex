# System Catalog 시드 — 본문 정합화 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 확정된 System Agent Catalog 시드(원본 9개 + 템플릿 default 매핑)를 기획 본문 문서에 반영해 정합성을 맞춘다.

**Architecture:** 코드가 아닌 마크다운 기획 문서 정합화 작업이다. spec(`docs/superpowers/specs/2026-06-03-system-catalog-seed-design.md`)을 단일 출처로, 세 곳의 본문(대표 프로젝트 §3, core-concepts §7.8, changelog §8.3)을 갱신한다. "테스트"는 코드 테스트가 아니라 **grep 기반 정합성 검증**(없어야 할 옛 명칭이 사라졌는지, 있어야 할 새 명칭이 있는지)으로 한다.

**Tech Stack:** Markdown, git, grep. 빌드/테스트 러너 없음.

**Scope note:** 단일 서브시스템(문서 정합화)이라 한 계획으로 충분하다. Task 4(프로토타입 더미 데이터)는 spec §6에서 선택 항목으로 표기됐으므로 optional이다.

---

### Task 0: 작업 브랜치 생성

**Files:** 없음 (git 상태만 변경)

- [ ] **Step 1: main에서 브랜치 분기**

현재 브랜치가 `main`이므로 작업 전 분기한다.

Run:
```bash
cd /Users/ariens/source/apex
git checkout -b docs/system-catalog-seed
```
Expected: `Switched to a new branch 'docs/system-catalog-seed'`

- [ ] **Step 2: spec 파일이 커밋 대상에 있는지 확인**

Run: `git status --short`
Expected: `?? docs/superpowers/specs/2026-06-03-system-catalog-seed-design.md` 및 `?? docs/superpowers/plans/` 가 보임 (아직 미커밋).

- [ ] **Step 3: spec + plan 먼저 커밋**

```bash
git add docs/superpowers/specs/2026-06-03-system-catalog-seed-design.md docs/superpowers/plans/2026-06-04-system-catalog-seed-doc-alignment.md
git commit -m "docs(spec): System Catalog 시드 설계·정합화 계획 추가

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```
Expected: 2 files changed.

---

### Task 1: 대표 프로젝트 3 템플릿 기본 Agent 목록 정합화

확정 로스터(검색 명칭, critic 통합 표기, 코딩 템플릿 인터뷰 추가)에 맞춘다.

**Files:**
- Modify: `docs/planning/02-product-definition/03-representative-projects.md` (§3.1 lines 47–52, §3.2 lines 94–99, §3.3 lines 141–145)

- [ ] **Step 1: 도서 출판(§3.1) 기본 Agent 목록 교체**

기존 (lines 47–52):
```markdown
- 글 작성 에이전트
- 비평 에이전트
- 퇴고 에이전트
- 조사 에이전트
- 인터뷰 에이전트
- 검증 에이전트
```
새 내용:
```markdown
- 작성 에이전트 (챕터 초안)
- 비평·리뷰 에이전트 (원고 비평)
- 퇴고 에이전트
- 검색 에이전트
- 인터뷰 에이전트 (저자 인터뷰)
- 검증 에이전트 (사실 확인)
```

- [ ] **Step 2: 소설(§3.2) 기본 Agent 목록 교체**

기존 (lines 94–99):
```markdown
- 플롯 설계 에이전트
- 장면 작성 에이전트
- 캐릭터 점검 에이전트
- 문체 퇴고 에이전트
- 조사 에이전트
- 인터뷰 에이전트
```
새 내용:
```markdown
- 설계 에이전트 (플롯)
- 작성 에이전트 (장면)
- 비평·리뷰 에이전트 (캐릭터 일관성)
- 퇴고 에이전트 (문체)
- 검색 에이전트
- 인터뷰 에이전트
```

- [ ] **Step 3: 개인 코딩(§3.3) 기본 Agent 목록 교체 (인터뷰 추가)**

기존 (lines 141–145):
```markdown
- 코딩 에이전트
- 리뷰 에이전트
- 디버깅 에이전트
- 조사 에이전트
- 검증 에이전트
```
새 내용:
```markdown
- 코딩 에이전트
- 비평·리뷰 에이전트 (코드 리뷰)
- 디버깅 에이전트
- 검색 에이전트
- 검증 에이전트 (코드 정합)
- 인터뷰 에이전트 (요구 청취)
```

- [ ] **Step 4: 정합성 검증 — 옛 명칭 제거 확인**

Run:
```bash
cd /Users/ariens/source/apex
grep -nE "^- (조사|글 작성|장면 작성|캐릭터 점검|문체 퇴고|플롯 설계|리뷰|비평) 에이전트" docs/planning/02-product-definition/03-representative-projects.md
```
Expected: 출력 없음 (옛 명칭이 모두 교체됨). 리스트 항목 시작(`^- `)으로 앵커링해 "비평·리뷰 에이전트" 같은 새 명칭이 오탐되지 않게 한다.

- [ ] **Step 5: 정합성 검증 — 새 명칭 존재 확인**

Run:
```bash
grep -c "검색 에이전트" docs/planning/02-product-definition/03-representative-projects.md
grep -c "비평·리뷰 에이전트" docs/planning/02-product-definition/03-representative-projects.md
```
Expected: 첫 명령 `3` (세 템플릿 모두), 둘째 명령 `3`.

- [ ] **Step 6: 커밋**

```bash
git add docs/planning/02-product-definition/03-representative-projects.md
git commit -m "docs(product): 대표 템플릿 기본 Agent를 확정 카탈로그 9개로 정합화

검색 명칭 통일, 비평·리뷰 통합 표기, 코딩 템플릿에 인터뷰 추가.

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```
Expected: 1 file changed.

---

### Task 2: core-concepts §7.8 카탈로그 예시를 확정 9개 로스터로 정정

**Files:**
- Modify: `docs/planning/01-project-overview/07-core-concepts.md` (line 205 카탈로그 예시, line 220 Instance base 참조)

- [ ] **Step 1: 카탈로그 예시 줄(line 205)을 확정 로스터로 교체**

기존:
```markdown
- 예: `검색 에이전트 v0.2`, `비평 에이전트 v0.1`, `퇴고 에이전트 v0.3`, `인터뷰 에이전트 v0.1`, `조사 에이전트 v0.2`, `검증 에이전트 v0.1`, `리뷰 에이전트 v0.2`, `디버깅 에이전트 v0.1`.
```
새 내용:
```markdown
- MVP 시드는 다음 9개 원본으로 시작한다(전부 v0.1): `작성`, `퇴고`, `설계`, `비평·리뷰`, `검색`, `인터뷰`, `검증`, `코딩`, `디버깅`. 능력/도구 프로파일 기준으로 묶었으며 도메인 차이는 Agent Instance 수정으로 흡수한다. 상세는 [System Catalog 시드 설계](../superpowers/specs/2026-06-03-system-catalog-seed-design.md).
```

- [ ] **Step 2: Agent Instance 예시의 base 참조(line 220)를 ID 규칙에 맞게 정정**

기존:
```
    base: System.SearchAgent@v0.2
```
새 내용:
```
    base: System.search@v0.1
```

- [ ] **Step 3: 정합성 검증**

Run:
```bash
cd /Users/ariens/source/apex
grep -n "9개 원본으로 시작" docs/planning/01-project-overview/07-core-concepts.md
grep -n "System.search@v0.1" docs/planning/01-project-overview/07-core-concepts.md
grep -nE "SearchAgent@v0.2|검색 에이전트 v0.2|리뷰 에이전트 v0.2" docs/planning/01-project-overview/07-core-concepts.md
```
Expected: 첫째·둘째 명령은 각각 한 줄 출력, 셋째 명령(옛 표기)은 출력 없음.

- [ ] **Step 4: 커밋**

```bash
git add docs/planning/01-project-overview/07-core-concepts.md
git commit -m "docs(concepts): §7.8 카탈로그 예시를 확정 시드 9개 로스터로 정정

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```
Expected: 1 file changed.

---

### Task 3: changelog §8.3 열린 질문을 "결정"으로 표기

**Files:**
- Modify: `docs/planning/04-changelog-concepts.md` (line 290, § 8 항목 3)

- [ ] **Step 1: §8 항목 3을 결정 표기로 교체**

기존 (line 290):
```markdown
3. **System Catalog 초기 sourcing** — MVP에 몇 개 에이전트부터 시작할지, 어떤 역할을 우선시할지.
```
새 내용:
```markdown
3. ~~**System Catalog 초기 sourcing** — MVP에 몇 개 에이전트부터 시작할지, 어떤 역할을 우선시할지.~~ → **결정**: 능력/도구 기준 하이브리드 입자도로 **원본 9개**(작성·퇴고·설계·비평·리뷰·검색·인터뷰·검증·코딩·디버깅, 전부 v0.1) 시드. 세 템플릿 default 매핑·근거는 [System Catalog 시드 설계](./superpowers/specs/2026-06-03-system-catalog-seed-design.md).
```

- [ ] **Step 2: 정합성 검증**

Run:
```bash
cd /Users/ariens/source/apex
grep -n "원본 9개" docs/planning/04-changelog-concepts.md
grep -n "System Catalog 초기 sourcing" docs/planning/04-changelog-concepts.md
```
Expected: 첫째 명령 한 줄 출력, 둘째 명령은 한 줄(취소선 안에 원문이 남아 있음 — 정상).

- [ ] **Step 3: 커밋**

```bash
git add docs/planning/04-changelog-concepts.md
git commit -m "docs(changelog): §8.3 System Catalog 초기 구성 결정 표기

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```
Expected: 1 file changed.

---

### Task 4 (선택): 디자인 프로토타입 카탈로그 더미 데이터 정렬

spec §6 항목 4. 에이전트 만들기/배정 화면(S06/S17)의 카탈로그 더미 데이터를 9개 로스터로 정렬한다. 코드 위치를 먼저 찾은 뒤 적용한다(현 시점에 정확한 파일·구조 미확정이므로 탐색 단계 포함).

**Files:**
- Modify: `docs/design/` 하위의 에이전트 카탈로그 더미 데이터 보유 파일 (Step 1에서 식별)

- [ ] **Step 1: 카탈로그 더미 데이터 위치 식별**

Run:
```bash
cd /Users/ariens/source/apex
grep -rnE "비평 에이전트|조사 에이전트|리뷰 에이전트|글 작성 에이전트|플롯 설계|디버깅 에이전트" docs/design/ --include=*.jsx --include=*.js
```
Expected: 카탈로그 더미 배열이 정의된 파일·라인 목록. 출력이 없으면 Task 4는 적용 대상 없음으로 종료한다.

- [ ] **Step 2: 식별된 더미 배열을 9개 로스터 표시명으로 교체**

Step 1에서 찾은 각 위치의 에이전트 명칭을 확정 표시명(`작성`, `퇴고`, `설계`, `비평·리뷰`, `검색`, `인터뷰`, `검증`, `코딩`, `디버깅`)으로 맞춘다. 화면별로 필요한 부분집합만 노출하는 구조라면 그 화면의 의미에 맞는 원본만 남긴다(예: 코딩 프로젝트 화면이면 코딩·비평·리뷰·디버깅·검색·검증·인터뷰).

- [ ] **Step 3: 프로토타입 육안 확인**

Run:
```bash
cd docs/design && python3 -m http.server 8000
```
브라우저로 `http://localhost:8000/apex-myspace.html` 및 `apex-screens.html`를 열어 S06(배정)·S17(에이전트 편집)의 카탈로그 명칭이 9개 로스터와 일치하는지 확인한다. 확인 후 서버 종료(Ctrl-C).
Expected: 옛 명칭(조사/리뷰/글 작성 등)이 화면에 보이지 않음.

- [ ] **Step 4: 커밋**

```bash
cd /Users/ariens/source/apex
git add docs/design/
git commit -m "feat(design): 카탈로그 더미 데이터를 확정 시드 9개 로스터로 정렬

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```
Expected: 변경된 파일 수만큼.

---

## 완료 기준 (전체)

- [ ] 세 본문(대표 프로젝트·core-concepts·changelog)이 spec의 확정 로스터·매핑과 일치
- [ ] 옛 명칭("조사 에이전트", 단독 "리뷰 에이전트", "글 작성/장면 작성/플롯 설계/문체 퇴고/캐릭터 점검 에이전트")이 본문에서 사라짐
- [ ] 코딩 템플릿 기본 Agent에 인터뷰 포함
- [ ] (선택) 프로토타입 카탈로그 더미 데이터 정렬
- [ ] 최종: `git log --oneline`으로 Task별 커밋 확인 후, 사용자에게 PR/머지 여부 확인 (finishing-a-development-branch)
