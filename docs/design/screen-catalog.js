// screen-catalog.js — 스크린 카탈로그(apex-screens.html) 매니페스트.
// 구현된 R0 화면을 제품 모델 단계(진입·Project·Phase·Task)로 묶고, 각 화면을
// App initialState로 딥링크한다.
// data.js 다음 / screens-catalog.jsx 전에 로드 (WS_DATA 참조 가능, 현재는 미사용).
//
// 화면 항목 필드:
//   sid        — PRD 화면 번호(들). 모호한 매핑은 정직하게 표기.
//   name       — 화면 이름.
//   frame      — 아트보드(프레임) 크기 {w,h}. 앱 셸 기준 1280 폭 고정.
//   initialState — App에 주입할 딥링크 상태. (app.jsx App({initialState}) 참고)
//   desc       — 한 줄 설명 (포커스 패널 상단).
//   note       — 매핑/구현 관련 주석 (선택).
//   caption    — 캔버스 캡션에 보일 핵심 인터랙션 2~3개 (짧게).
//   interactions — 전체 인터랙션 목록. 각 { label, status }.
//       status: 'live'     = 실제로 동작 (상태 변경/네비게이션)
//               'scripted' = 정적 데모 스크립트 (정해진 프롬프트→정해진 결과)
//               'static'   = 시각 표현만 / 버튼 동작 없음
//
// 데모 데이터: 프로젝트 'p-essay', 대표 Task 't3'(1장 초안 작성·실행 중·수정 사항 보유),
//             't2'(전체 구성 설계·Result 확정됨), 제안 데모 PROPOSAL_DEMO('2장 집필 준비').

const AGENT_EDITOR_DEMO = {
  agentId: 'critic',
  inherited: false,
  usedIn: ['1장 초안 작성'],
  edits: {
    add: ['독자 적합성 — 30대 직장인 페르소나를 우선 가정'],
    replace: [{ from: '출력 형식: 자유 서술', to: '출력 형식: 항목별 체크리스트' }],
    remove: [],
  },
};

// 아트보드 프레임 — FHD 비율(16:9, 1920×1080). 높이 1080은 가장 큰 화면(실행 콘솔
// ~1050, lg 생성 모달 ~963)도 잘리지 않는다(실제 앱의 100vh와 동일한 효과). 폭은
// FHD에 맞춰 1920으로 넓혔다(앱 레이아웃은 sidebar + 1fr 가변이라 메인 영역이 넓어짐).
const FRAME = { w: 1920, h: 1080 };

// 그룹은 제품 모델(진입 · Project · Phase · Task) 단위. 모달은 각자 소속 레벨로 귀속
// (새 Phase 추가→Phase, 직접 Task 추가·새 에이전트 만들기→Task). 각 그룹 행은 렌더러에서
// 3열 그리드로 줄바꿈된다(screens-catalog.jsx의 columns={3}) — 가로 스크롤 절감.
const SCREEN_CATALOG = [
  {
    id: 'entry',
    title: '진입',
    subtitle: '앱 진입 · 프로젝트 생성',
    screens: [
      {
        sid: 'S01', name: 'Workspace Home', frame: FRAME,
        initialState: { view: 'home' },
        desc: '앱 진입 화면 — 최근 프로젝트, 진행 중 태스크, 승인 대기 요약.',
        note: '기본 진입은 프로젝트 뷰라 평소엔 보이지 않는 fallback 홈(상단 워크스페이스로 진입).',
        caption: ['프로젝트 카드 클릭 → 진입', '진행 중 태스크 행 → 해당 프로젝트', '"모두 보기" → 승인 드로어'],
        interactions: [
          { label: '최근 프로젝트 카드 3개 — 클릭 시 해당 프로젝트로 진입', status: 'live' },
          { label: '진행 중 태스크 행 클릭 → 프로젝트 선택', status: 'live' },
          { label: '승인 대기 "모두 보기" → 승인 드로어(S09) 열림', status: 'live' },
          { label: '진행 중 태스크 / 승인 요약 집계 표시', status: 'static' },
        ],
      },
      {
        sid: 'S02', name: 'Project Create / Template Select', frame: FRAME,
        initialState: { view: 'create' },
        desc: '새 프로젝트 생성 — 3종 템플릿(도서/소설/코딩) 선택 + 우측 실시간 프리뷰.',
        caption: ['템플릿 선택 → 우측 프리뷰 갱신', '이름·목표 입력', '만들기 → 캔버스 진입'],
        interactions: [
          { label: '프로젝트 이름·목표 입력', status: 'live' },
          { label: '템플릿 카드 3종 선택 → 우측 프리뷰(흐름·자료구조·에이전트·산출물) 갱신', status: 'live' },
          { label: '프로젝트 폴더 경로 표시 ("변경" 버튼)', status: 'static' },
          { label: '"프로젝트 만들기" → 템플릿 기반 Phase/Task 생성 후 진입', status: 'live' },
          { label: '취소 → 이전 화면', status: 'live' },
        ],
      },
    ],
  },
  {
    id: 'project',
    title: 'Project',
    subtitle: '프로젝트 홈 · 지식 · 승인',
    screens: [
      {
        sid: 'S03', name: 'Project Home', frame: FRAME,
        initialState: { view: 'project', tab: 'home' },
        desc: '프로젝트 현황 — 다음 할 일, 진행 중/다음 태스크, 승인 대기, 최근 자료·산출물.',
        note: '레이아웃 토글(요약↔캔버스 preview)은 Tweaks 패널 옵션 — 카탈로그에선 숨겨져 기본(요약)으로 표시.',
        caption: ['다음 할 일 → 작업공간/실행', '태스크 행 클릭 → 작업공간 드릴인'],
        interactions: [
          { label: '"다음 할 일" — 작업공간 열기 / 실행', status: 'live' },
          { label: '진행 중/다음 태스크 행 클릭 → 해당 Task 작업공간(S05) 드릴인', status: 'live' },
          { label: '승인 대기 카드 액션 버튼 → 1차=즉시 처리 / 그 외=승인 드로어(S09)', status: 'live' },
          { label: '최근 업데이트 자료 · 최근 산출물 행 클릭 → Knowledge 이동(+자료 선택)', status: 'live' },
        ],
      },
      {
        sid: 'S08', name: 'Knowledge View', frame: FRAME,
        initialState: { view: 'project', tab: 'knowledge' },
        desc: '프로젝트 자료 — 트리 탐색 + 상세(요약·경로·관련 Task/산출물), 외부 변경 충돌 배너.',
        caption: ['트리 폴더 펼침/접힘', '파일 선택 → 상세'],
        interactions: [
          { label: '자료 트리 — 폴더 펼침/접힘', status: 'live' },
          { label: '파일 선택 → 우측 상세(요약·경로·인덱싱 시각) 갱신', status: 'live' },
          { label: '외부 변경 충돌 배너 — 다시 불러오기/비교/현재 유지 → 충돌 해제', status: 'live' },
          { label: '미리보기 / 편집 · 관련 태스크/산출물', status: 'static' },
        ],
      },
      {
        sid: 'S09', name: 'Approval Inbox (드로어)', frame: FRAME,
        initialState: { view: 'project', tab: 'canvas', approvalOpen: true },
        desc: '프로젝트 전체 승인 대기 큐 — 메모리 저장, 자료 반영, 파일 충돌 처리.',
        caption: ['항목 액션 → 큐에서 해소', '오버레이/닫기'],
        interactions: [
          { label: '전체 프로젝트 승인 항목 목록(영향도 배지·근거)', status: 'static' },
          { label: '각 항목 액션 버튼 → 해당 승인 해소(목록에서 제거)', status: 'live' },
          { label: '오버레이 클릭 / 닫기 버튼', status: 'live' },
        ],
      },
    ],
  },
  {
    id: 'phase',
    title: 'Phase',
    subtitle: 'Phase+Task 지도 · Phase 생성',
    screens: [
      {
        sid: 'S04', name: 'Flow — Phase + Task 지도', frame: FRAME,
        initialState: { view: 'project', tab: 'canvas', selectTaskId: 't3' },
        desc: 'Phase+Task 지도 전용(구 "Canvas"). Task 카드 클릭 = 그 Task 작업공간(S05)으로 드릴인.',
        caption: ['Phase 펼침/접힘', 'Task 카드 클릭 → 작업공간 드릴인', 'Task 추가(직접/제안)'],
        interactions: [
          { label: 'Phase 블록 펼침/접힘 · 모두 펼치기/접기', status: 'live' },
          { label: 'Phase 추가 / 삭제 / "마무리"(완료 처리)', status: 'live' },
          { label: 'Task 카드 클릭 → Task 작업공간(S05) 드릴인 + 빵부스러기', status: 'live' },
          { label: '자식 Task 서브트랙 토글(하위 N)', status: 'live' },
          { label: 'Task 추가 메뉴 → 직접 추가(S11형 모달) / 제안 받기(S16)', status: 'live' },
          { label: '제안 대기 Task 클릭 → 제안 검토 모드(Phase 종속)', status: 'live' },
          { label: '새 에이전트 만들기 모달', status: 'live' },
        ],
      },
      {
        sid: '생성 모달', name: '새 Phase 추가', frame: FRAME,
        initialState: { view: 'project', tab: 'canvas', modal: { kind: 'add-phase' } },
        desc: 'Phase 생성 다이얼로그 — 이름·설명·삽입 위치(맨 앞/맨 뒤).',
        caption: ['이름·설명', '삽입 위치 맨앞/맨뒤'],
        interactions: [
          { label: 'Phase 이름 / 설명 입력', status: 'live' },
          { label: '삽입 위치 세그먼트(맨 뒤/맨 앞)', status: 'live' },
          { label: '추가(→캔버스에 Phase 삽입) / 취소', status: 'live' },
        ],
      },
    ],
  },
  {
    id: 'task',
    title: 'Task',
    subtitle: '작업공간 · 에이전트 · 제안 · 실행 · 생성',
    screens: [
      {
        sid: 'S05', name: 'Task 작업공간 (Task Detail)', frame: FRAME,
        initialState: { view: 'project', tab: 'canvas', selectTaskId: 't3', rightTab: 'detail' },
        desc: '드릴인한 Task의 전체폭 작업공간 — 에이전트 실행 흐름, 자식/상위 Task, 입력·출력 자료, 최근 Result.',
        note: 'Flow 지도(S04)에서 Task 드릴인 시 열린다. 상단 빵부스러기로 위치 표시·복귀. 탭(Detail/Agents/Knowledge/Run/Result/History) 모두 라이브.',
        caption: ['빵부스러기 위치 표시', '자식 드릴인 / 상위 복귀', '탭 전환 · 실행/콘솔'],
        interactions: [
          { label: '에이전트 실행 흐름 — [수정]으로 편집 모드 진입 후 드래그 재정렬(실행 전 전체·실행 중 pending만·완료 읽기 전용)', status: 'live' },
          { label: '자식 Task → 드릴인(빵부스러기 연장) / 상위 Task·세그먼트 → 복귀', status: 'live' },
          { label: '최근 Result 미리보기 → Result 탭(S18)', status: 'live' },
          { label: '우측 패널 탭 전환(Detail·Agents·Knowledge·Run·Result·History)', status: 'live' },
          { label: '하단 실행/일시정지, 실행 콘솔 열기(S20)', status: 'live' },
        ],
      },
      {
        sid: 'S06', name: 'Agent Assignment (우측 Agents 탭)', frame: FRAME,
        initialState: { view: 'project', tab: 'canvas', selectTaskId: 't3', rightTab: 'agents' },
        desc: 'Task에 배정된 Agent Instance(원본 + 수정 사항) 검토·구성.',
        caption: ['편집 → 에이전트 편집(S17)', '배정/해제', '새 에이전트'],
        interactions: [
          { label: '배정 에이전트 — 원본 catalogId@version + 수정 요약 + 출처/상속 태그', status: 'static' },
          { label: '"편집" → 에이전트 편집 드로어(S17)', status: 'live' },
          { label: '배정 해제 · 사용 가능 에이전트 배정', status: 'live' },
          { label: '"Task 제안 받기" / "Catalog에서 추가" / "새 에이전트 만들기"', status: 'live' },
        ],
      },
      {
        sid: 'S07', name: 'Task Execution glance (우측 Run 탭)', frame: FRAME,
        initialState: { view: 'project', tab: 'canvas', selectTaskId: 't3', rightTab: 'run' },
        desc: '실행 중 Task 요약 — 현재 단계, 사용/생성 자료, 남은 질문. 깊은 보기는 콘솔(S20).',
        note: 't3가 실행 중(running)이라 활성 실행 상태로 표시됨.',
        caption: ['콘솔에서 자세히 → S20', '실행 완료 처리 → Result'],
        interactions: [
          { label: '"콘솔에서 자세히 보기" → Task 실행 콘솔(S20)', status: 'live' },
          { label: '현재 단계 / 사용 중 자료 / 생성 중 산출물 / 완료 후 업데이트 자료', status: 'static' },
          { label: '남은 질문 선택지 → 선택 시 "기록됨"으로 접힘', status: 'live' },
          { label: '"실행 완료 처리 → Result" — Result(S18) 생성 + 탭 전환', status: 'live' },
        ],
      },
      {
        sid: 'S16', name: '제안 콘솔 (Proposal Console)', frame: FRAME,
        initialState: { view: 'project', proposal: true },
        desc: 'S20형 포커스 모드 — 가운데 Project Architect 대화 스트림 + 우측 컨펌 컬럼(제안 Task 카드). 구 S16 카드 + S19 Assistant 통합.',
        note: '가운데 대화/우측 컨펌 한 화면(2열). 요청한 컨테이너(Phase 또는 Task)에 종속 — 빵부스러기 "제안 검토". 자연어 수정은 정적 프로토타입이라 스크립트 데모.',
        caption: ['우측 카드 컴팩트↔인라인 편집', '수정 chip → 자동 편집 + pulse', '확정 → 요청한 자리로 복귀'],
        interactions: [
          { label: '우측 · 제안 카드 컴팩트 ↔ 인라인 편집 펼침', status: 'live' },
          { label: '우측 · 제외/복원 토글, 이름·목표·Agent 수정, Agent 추가/제거', status: 'live' },
          { label: '우측 · "수정" → 에이전트 편집(S17)', status: 'live' },
          { label: '우측 foot · 전부 거부 / 다시 제안 / 수정 후 확정(→복귀)', status: 'live' },
          { label: '가운데 · "제안된 수정" chip → 제안 자동 편집 + 우측 카드 pulse', status: 'scripted' },
          { label: '가운데 · 메시지의 ①②③ anchor 클릭 → 우측 카드로 pulse/스크롤', status: 'live' },
          { label: '가운데 · 자유 입력 전송 → 정해진 안내 응답', status: 'scripted' },
        ],
      },
      {
        sid: 'S17', name: 'Agent Editor (드로어)', frame: FRAME,
        initialState: { view: 'project', tab: 'canvas', selectTaskId: 't3', agentEditor: AGENT_EDITOR_DEMO },
        desc: '에이전트 원본(versioned) + 수정 사항(add/replace/remove) 편집 사이드 드로어.',
        note: 'Task 작업공간 위에 드로어 오버레이로 진입(S06 Agents 탭 / S16 카드에서 호출).',
        caption: ['추가 지침(add)', '도구 교체(replace)', '제외(remove) · 상속 토글'],
        interactions: [
          { label: 'Base 표시 — catalogId @ version + 원본 업데이트 가능 배지', status: 'static' },
          { label: '추가 지침(add) 입력', status: 'live' },
          { label: '도구 교체(replace) 행 추가/선택/제거', status: 'live' },
          { label: '제외 항목(remove) 토글', status: 'live' },
          { label: '"자식 Task 자동 상속" 토글', status: 'live' },
          { label: '적용 / 취소 / Esc 닫기', status: 'live' },
        ],
      },
      {
        sid: 'S20', name: 'Task 실행 콘솔', frame: FRAME,
        initialState: { view: 'project', tab: 'canvas', selectTaskId: 't3', consoleTaskId: 't3' },
        desc: '포커스 모드 — 중앙 이벤트 스트림 + 우측 실행 중 에이전트 레일. 진행자↔에이전트 조율.',
        note: '이벤트 스트림은 정적 프로토타입 스크립트. 드릴인/Result/허용/질문 조작은 라이브.',
        caption: ['에이전트 드릴인(State A↔B)', '허용/질문 응답', 'Task Result 열기'],
        interactions: [
          { label: '중앙 이벤트 스트림(진행자·단계·의뢰/응답·도구·파일·추론)', status: 'scripted' },
          { label: '우측 레일 에이전트 선택 → 드릴인(State B: 도구·파일·추론·완료 응답)', status: 'live' },
          { label: '"Task Result(구성 중)" 열기 / 드릴인 보기', status: 'live' },
          { label: '허용 요청 — 허용/거부', status: 'live' },
          { label: '질문(clarification) 선택지 응답', status: 'live' },
          { label: '실행 진행자에게 지시 전송 → 정해진 반영 응답', status: 'scripted' },
          { label: '콘솔 닫기 · "실행 완료 처리 → Result"(S18)', status: 'live' },
        ],
      },
      {
        sid: '생성 모달', name: '직접 Task 추가', frame: FRAME,
        initialState: { view: 'project', tab: 'canvas', modal: { kind: 'add-task', phaseId: 'ph3' } },
        desc: '캔버스 "Task 추가 → 직접 추가" 진입점. 이름·목표·Phase·에이전트를 직접 지정.',
        note: 'PRD S11(파일 싱크)·S12(템플릿 상세)와 다른 개념 — 캔버스 Task 생성 다이얼로그.',
        caption: ['이름·목표 입력', 'Phase·에이전트 선택', '만들기'],
        interactions: [
          { label: 'Task 이름 / 목표 입력', status: 'live' },
          { label: '소속 Phase 라디오 선택 → 추가 위치 프리뷰 갱신', status: 'live' },
          { label: '참여 에이전트 체크 토글(집합 — 배정/해제)', status: 'live' },
          { label: '템플릿 흐름에서 빠진 단계 제안 클릭 → 이름 채우기', status: 'live' },
          { label: '만들기(→캔버스에 Task 추가) / 취소 / Esc / 오버레이 클릭', status: 'live' },
        ],
      },
      {
        sid: '생성 모달', name: '새 에이전트 만들기', frame: FRAME,
        initialState: { view: 'project', tab: 'canvas', modal: { kind: 'add-agent' } },
        desc: '프로젝트 전용 에이전트 생성 — 역할·톤·권한·색상 + 실시간 미리보기.',
        caption: ['역할·톤·권한·색상', '템플릿 추천 프리셋', '미리보기 갱신'],
        interactions: [
          { label: '이름 / 역할 입력', status: 'live' },
          { label: '기본 톤 프리셋 선택', status: 'live' },
          { label: '접근 권한 토글(필수 항목 고정)', status: 'live' },
          { label: '대표 색상 선택 → 미리보기 갱신', status: 'live' },
          { label: '템플릿별 추천 에이전트 프리셋 적용', status: 'live' },
          { label: '만들기(→선택 Task에 배정) / 취소', status: 'live' },
        ],
      },
    ],
  },
];

window.SCREEN_CATALOG = SCREEN_CATALOG;
