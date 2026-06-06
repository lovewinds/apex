> 상위 문서: [03. Wireframe & High-Fidelity PRD](../03-wireframe-hifi-prd.md)

## 11. High-Fidelity Visual Direction

### 11.1 Tone

시각 톤:

- 조용한 개인 생산성 앱
- 문서와 흐름 중심
- 창작 프로젝트와 개발 프로젝트를 모두 담을 수 있는 중립성
- 정보 밀도는 높지만 복잡해 보이지 않음
- Agent가 도구가 아니라 역할 단위로 읽힘
- Task 제안은 "초안(draft)" 톤, 확정된 항목은 "정식" 톤으로 명확히 구분
- Result는 changelog 톤으로 표현되어 변경의 양과 성격이 한눈에 읽힘

피해야 할 것:

- 마케팅 hero layout
- 큰 일러스트 중심 화면
- 장식용 gradient blob
- 카드 안에 카드가 반복되는 구조
- 채팅 bubble 중심 화면
- 자동화 builder처럼 과도하게 복잡한 node graph
- 지나치게 어두운 dashboard
- 한 가지 색상 계열만 반복하는 palette

### 11.2 Layout Density

- 정보 밀도는 높게 유지한다.
- section 간 간격은 16-24px 범위로 둔다.
- 반복 list item 높이는 48-76px 범위가 적합하다.
- Phase 노드는 펼침 상태에서 충분한 내부 패딩(16-24px).
- Task 노드는 고정 폭과 안정적인 내부 grid를 사용한다.
- 주요 panel은 명확히 나누되 floating card를 남발하지 않는다.
- page section은 full-width band 또는 unframed layout로 구성한다.
- 버튼과 chip은 텍스트 길이 때문에 layout을 밀어내지 않아야 한다.

### 11.3 Typography

권장:

- System font stack
- Body: 14px
- Secondary text: 12-13px
- Section title: 13-15px semibold
- Page title: 20-24px
- Dense table/list: 12-13px
- Document reading area (Result summary 포함): 15-16px

규칙:

- viewport width에 따라 font-size를 scale하지 않는다.
- letter spacing은 0을 기본으로 한다.
- button text가 넘치지 않도록 min-width와 ellipsis를 사용한다.
- 캔버스 노드 안의 긴 task명은 1-2줄 clamp를 사용한다.

### 11.4 Color Tokens

권장 light theme token:

```txt
Background: #F6F7F8
Surface: #FFFFFF
Surface Subtle: #F1F3F5
Surface Warm: #FBFAF7
Border: #DDE1E6
Border Strong: #C6CCD4
Border Draft: #C6CCD4 (dashed)
Text Primary: #20242A
Text Secondary: #606975
Text Muted: #8A94A3

Accent: #2563EB
Accent Soft: #E8F0FF
Accent Strong: #1D4ED8

Creative Accent: #7C3AED
Build Accent: #0F766E
Publishing Accent: #B45309

Success: #2F8A5B
Success Soft: #E7F5EE
Warning: #B7791F
Warning Soft: #FFF7E6
Error: #C2413B
Error Soft: #FDECEC
Info: #2563EB
Info Soft: #E8F0FF
```

Changelog operation 색상:

```txt
Create badge:  Success Soft + Text Success
Update badge:  Info Soft + Text Info
Append badge:  #DCEEF7 + Text #0E7490
Delete badge:  Error Soft + Text Error
```

사용 원칙:

- 기본 UI는 neutral 중심으로 구성한다.
- 프로젝트 유형 색상은 작은 badge, icon, selected accent 정도에만 사용한다.
- 상태 색상은 텍스트/아이콘/label과 함께 사용한다.
- 전체 화면이 하나의 색상 계열로 읽히지 않게 한다.
- Task 제안은 dashed border + 옅은 배경으로 확정 항목과 구분한다.

### 11.5 Icons

권장:

- lucide icon 계열 사용
- 프로젝트 유형, Phase 상태, Task 상태, sync 상태, 승인 상태에 icon을 사용
- 버튼은 가능하면 icon 또는 icon+text 조합 사용

예:

- BookOpen: 도서 출판
- Feather 또는 PenLine: 소설 쓰기
- Code2: 개인 코딩 프로젝트
- Layers: Phase
- ListTree: 재귀 Task
- GitBranch 또는 Workflow: Agent 실행 흐름
- Bot: Agent
- Sparkles: Task 제안
- FileText: 자료/산출물
- FileDiff: Result changelog
- AlertTriangle: 충돌/주의
- CheckCircle: 완료
- Clock: 대기

### 11.6 Motion

- 캔버스 zoom/pan은 부드럽지만 과하지 않게 한다.
- panel open/close는 160-220ms 범위의 짧은 transition을 사용한다.
- Phase 펼침/접힘은 160-220ms의 height transition.
- running 상태는 과도한 animation보다 subtle progress를 우선한다.
- Task 제안 생성 중 상태는 subtle pulsing 또는 progress, sparkle 형태는 피한다 (요란하지 않게).
- `prefers-reduced-motion`을 존중한다.

