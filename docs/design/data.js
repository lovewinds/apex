// Sample data for AI Personal Project Workspace prototype.
// All state lives here at module load — components mutate via app-level state
// after copying these into useState.

const TEMPLATES = [
  {
    id: 'publishing',
    name: '도서 출판',
    en: 'Book Publishing',
    description: '한 권의 책을 기획하고, 챕터별 초안과 비평·퇴고를 거쳐 출판 준비까지 이어가는 흐름.',
    accent: 'publishing',
    icon: 'BookOpen',
    useCases: [
      '에세이, 실용서, 자기 기록을 책 한 권으로 정리',
      '챕터별 초안 — 비평 — 퇴고 흐름이 반복되는 작업',
      '여러 챕터를 동시에 다루며 전체 구성을 유지해야 할 때',
    ],
    knowledgeSchema: [
      { name: '도서 개요', type: 'doc' },
      { name: '독자와 기획 의도', type: 'doc' },
      { name: '전체 도서 구성', type: 'doc' },
      { name: '챕터', type: 'folder', children: ['1장', '2장', '3장'] },
      { name: '비평 메모', type: 'doc' },
      { name: '퇴고 이력', type: 'doc' },
      { name: '출판 준비', type: 'doc' },
    ],
    flow: ['기획 정리', '전체 구성 설계', '챕터 초안 작성', '비평', '퇴고', '출판 준비'],
    agents: ['작성', '비평·리뷰', '퇴고', '검색', '인터뷰', '검증'],
    artifacts: ['도서 개요', '챕터 초안', '비평 리포트', '퇴고 안', '출판 체크리스트'],
  },
  {
    id: 'novel',
    name: '소설 쓰기',
    en: 'Novel Writing',
    description: '세계관·인물·플롯을 고정하고 장면 단위 초안을 만들며 문체와 일관성을 지켜가는 흐름.',
    accent: 'novel',
    icon: 'Feather',
    useCases: [
      '중·장편 소설 또는 시나리오 초안 작성',
      '세계관과 인물 설정이 본문보다 먼저 고정되어야 하는 작업',
      '장면 단위로 초안을 만들고 플롯/캐릭터 일관성을 점검',
    ],
    knowledgeSchema: [
      { name: '작품 기획', type: 'doc' },
      { name: '세계관', type: 'doc' },
      { name: '인물', type: 'folder', children: ['주인공', '대립자', '조연'] },
      { name: '플롯', type: 'doc' },
      { name: '장면', type: 'folder', children: ['1막', '2막', '3막'] },
      { name: '문체 가이드', type: 'doc' },
      { name: '수정 메모', type: 'doc' },
    ],
    flow: ['작품 기획 정리', '세계관·인물 설정', '플롯 설계', '장면 초안 작성', '플롯·캐릭터 점검', '문체 퇴고'],
    agents: ['설계', '작성', '비평·리뷰', '퇴고', '검색', '인터뷰'],
    artifacts: ['세계관 시트', '인물 시트', '플롯 개요', '장면 초안', '점검 리포트'],
  },
  {
    id: 'coding',
    name: '개인 코딩 프로젝트',
    en: 'Personal Coding',
    description: '요구사항과 기술 결정을 정리하고, 마일스톤 단위로 구현·리뷰·디버깅을 반복하는 흐름.',
    accent: 'coding',
    icon: 'Code2',
    useCases: [
      '혼자 만드는 데스크톱 / CLI / 웹 유틸리티 프로젝트',
      '마일스톤 단위로 구현하고 직접 리뷰가 필요한 작업',
      '구현 중 발생한 버그와 결정 사항을 한 곳에 누적해야 할 때',
    ],
    knowledgeSchema: [
      { name: '프로젝트 개요', type: 'doc' },
      { name: '요구사항', type: 'doc' },
      { name: '기술 결정', type: 'doc' },
      { name: '마일스톤', type: 'folder', children: ['m1', 'm2', 'm3'] },
      { name: '구현 점검', type: 'doc' },
      { name: '리뷰', type: 'doc' },
      { name: '디버깅', type: 'doc' },
      { name: '릴리스 노트', type: 'doc' },
    ],
    flow: ['요구사항 정리', '기술 설계', '마일스톤 구현', '코드 리뷰', '디버깅', '릴리스 정리'],
    agents: ['코딩', '비평·리뷰', '디버깅', '검색', '검증', '인터뷰'],
    artifacts: ['요구사항 문서', '기술 결정 노트', '구현 점검 리포트', '리뷰 리포트', '릴리스 노트'],
  },
];

// Agents — referenced by id. base = System Agent Catalog 원본 (versioned, 불변).
// catalogId@version 은 Task에 배정되는 Agent Instance의 base를 가리킨다 (문서 §7.8).
// updateAvailable: 원본 카탈로그가 더 최신 버전을 가질 때 표시 (자동 follow 안 함).
// 능력/도구 기준 하이브리드 9개 로스터 — 도메인 차이는 Agent Instance 수정으로 흡수한다.
// (spec: docs/superpowers/specs/2026-06-03-system-catalog-seed-design.md)
const AGENTS = {
  writer:   { id: 'writer',   name: '작성',      role: '초안을 작성한다',                   color: 'publishing', catalogId: 'System.Writer',  version: 'v0.3' },
  reviser:  { id: 'reviser',  name: '퇴고',      role: '피드백을 반영해 수정·문체 정리를 한다', color: 'redOrange',  catalogId: 'System.Reviser', version: 'v0.1' },
  planner:  { id: 'planner',  name: '설계',      role: '구조와 흐름을 설계한다',            color: 'novel',      catalogId: 'System.Planner', version: 'v0.1' },
  critic:   { id: 'critic',   name: '비평·리뷰', role: '산출물을 검토해 비판적 피드백을 준다', color: 'amber',      catalogId: 'System.Critic',  version: 'v0.2', updateAvailable: 'v0.3' },
  search:   { id: 'search',   name: '검색',      role: '자료를 검색하고 출처와 함께 정리한다', color: 'lightBlue',  catalogId: 'System.Search',  version: 'v0.2', updateAvailable: 'v0.3' },
  interview:{ id: 'interview',name: '인터뷰',    role: '질문으로 사용자 의도와 경험을 끌어낸다', color: 'cyan',       catalogId: 'System.Interview', version: 'v0.1' },
  verify:   { id: 'verify',   name: '검증',      role: '사실·정확성을 출처나 테스트로 확인한다', color: 'amber',      catalogId: 'System.Verify',  version: 'v0.1' },
  coder:    { id: 'coder',    name: '코딩',      role: '구현·패치 초안을 만든다',           color: 'coding',     catalogId: 'System.Coder',   version: 'v0.4' },
  debugger: { id: 'debugger', name: '디버깅',    role: '실패 원인을 진단·수정한다',         color: 'lightBlue',  catalogId: 'System.Debug',   version: 'v0.1' },
};

// 사전 정의된 도구 카탈로그 — S17 "도구 교체(replace)" dropdown 선택지 (MVP).
const TOOL_CATALOG = ['default-search', 'naver-news-mcp', 'web-fetch', 'local-grep', 'citation-check'];

// Three projects — book is the deep one (PRD demo state)
const PROJECTS = [
  {
    id: 'p-essay',
    name: '개인 에세이 출판',
    template: 'publishing',
    favorite: true,
    goal: '일과 창작을 병행하는 경험을 바탕으로 에세이 초고를 완성한다.',
    stage: '1장 초안 작성',
    statusLabel: '진행 중',
    status: 'active',
    waiting: 2,
    syncWarning: 1,
    updated: '2분 전',
    folder: '~/Documents/projects/essay-2026',
    phases: [
      { id: 'ph1', name: '기획 정리',     description: '책의 목표·독자·기획 의도를 정리한다.', status: 'done',        order: 1, updated: '3일 전' },
      { id: 'ph2', name: '전체 구성 설계', description: '챕터 목록과 전체 흐름을 확정한다.',     status: 'done',        order: 2, updated: '어제' },
      { id: 'ph3', name: '1장 집필',      description: '1장 초안 → 비평 → 퇴고를 진행한다.',    status: 'active',      order: 3, updated: '2분 전' },
      { id: 'ph4', name: '이후 챕터',     description: '2장 이후 챕터 작업을 이어간다.',        status: 'not_started', order: 4 },
      { id: 'ph5', name: '출판 준비',     description: '출판에 필요한 자료와 절차를 정리한다.', status: 'not_started', order: 5 },
    ],
    tasks: [
      {
        id: 't1', title: '기획 정리', status: 'completed', phaseId: 'ph1', updated: '3일 전',
        x: 80, y: 80, agents: ['writer'],
        objective: '책의 목표·독자·기획 의도를 정리한다.',
        inputs: ['초기 메모.md'], outputs: ['도서 개요', '독자와 기획 의도'],
        steps: [], approvals: 0,
      },
      {
        id: 't2', title: '전체 구성 설계', status: 'completed', phaseId: 'ph2', updated: '어제',
        x: 340, y: 80, agents: ['writer', 'critic'],
        objective: '챕터 목록과 흐름을 확정한다.',
        inputs: ['도서 개요', '독자와 기획 의도'], outputs: ['전체 도서 구성', '챕터 목록'],
        steps: [], approvals: 0,
        result: {
          state: 'confirmed',
          summary: '도서 개요와 독자·기획 의도를 바탕으로 전체 8장 구성을 확정했습니다. 1·2장은 시간과 일상, 3·4장은 회사와 글의 거리, 5·6장은 인터뷰 기록, 7·8장은 회복과 회고로 이어지는 흐름으로 정리했습니다.',
          changelog: [
            { target: 'knowledge/outline.md', op: 'create', note: '전체 8장 구성과 장별 한 줄 요약 작성' },
            { target: 'knowledge/chapters/', op: 'append', note: '1~3장 자리 표시 문서 추가' },
          ],
          artifacts: [{ name: 'outline v2' }, { name: '챕터 목록' }],
          decision: '전체 구성 — 8장, 시간 → 거리 → 인터뷰 → 회고 4부 흐름',
          memoryCandidates: [
            { scope: 'project', text: '이 책은 8장 구성이며 시간·일상에서 출발해 회고로 마무리한다.', needsApproval: false },
            { scope: 'user',    text: '사용자는 도입부에 일상 디테일을 먼저 두고 결론을 끝에 한 줄로 정리하는 흐름을 선호한다.', needsApproval: true },
          ],
          execution: { id: '#2', when: '어제 22:10', agentNames: ['글 작성', '비평'], inputs: ['도서 개요 (2026-05-26)', '독자와 기획 의도 (2026-05-26)'] },
        },
      },
      {
        id: 't3', title: '1장 초안 작성', status: 'running', phaseId: 'ph3', updated: '2분 전',
        // Agent Instance 별 수정 사항 + 출처 (문서 §7.8). 수정 표시 = add/replace/remove 중 비어있지 않을 때.
        agentMeta: {
          writer:  { source: 'template', inherited: false, edits: { add: [], replace: [], remove: [] } },
          critic:  { source: 'proposal', inherited: false, edits: {
            add: ['독자 적합성 — 30대 직장인 페르소나를 우선 가정'],
            replace: [{ from: '출력 형식: 자유 서술', to: '출력 형식: 항목별 체크리스트' }],
            remove: [],
          } },
          reviser: { source: 'template', inherited: false, edits: { add: [], replace: [], remove: [] } },
        },
        x: 600, y: 80, agents: ['writer', 'critic', 'reviser'],
        // 병렬 Agent 그룹(미니맵 시각화 데모): 작성 단독 → 비평·퇴고 병렬.
        agentGroups: [['writer'], ['critic', 'reviser']],
        objective: '전체 구성과 1장 세부 내용을 바탕으로 1장 초안을 만든다.',
        inputs: ['전체 도서 구성', '1장 세부 내용', '독자와 기획 의도'],
        outputs: ['chapter-01 draft', '비평 메모', '퇴고 안'],
        steps: [
          { name: '전체 도서 구성 확인', agent: 'writer',   status: 'completed' },
          { name: '1장 세부 내용 확인',  agent: 'writer',   status: 'completed' },
          { name: '초안 작성',           agent: 'writer',   status: 'running' },
          { name: '논리·독자 적합성 검토', agent: 'critic',   status: 'pending' },
          { name: '수정안 제안',         agent: 'reviser',  status: 'pending' },
          { name: 'chapter-01 자료 업데이트', agent: null,   status: 'pending', approval: true },
        ],
        approvals: 1,
        sync: 'conflict',
      },
      // ── '1장 초안 작성'(t3)의 자식 Task (재귀, 문서 §7.5) — 부모 Agent Instance 자동 상속 ──
      {
        id: 't3c1', title: '1장 도입부 다듬기', status: 'completed', phaseId: 'ph3', parentId: 't3',
        agents: ['writer'],
        agentMeta: { writer: { source: 'template', inherited: true, edits: { add: [], replace: [], remove: [] } } },
        objective: '독자가 첫 문단에서 시간 감각에 몰입하도록 도입부를 다듬는다.',
        inputs: ['chapter-01 draft'], outputs: ['chapter-01 draft'], steps: [], approvals: 0,
      },
      {
        id: 't3c2', title: '핵심 일화 보강', status: 'running', phaseId: 'ph3', parentId: 't3',
        agents: ['writer', 'critic'],
        agentMeta: {
          writer: { source: 'template', inherited: true, edits: { add: [], replace: [], remove: [] } },
          critic: { source: 'proposal', inherited: true, edits: { add: ['독자 적합성 — 30대 직장인 페르소나를 우선 가정'], replace: [], remove: [] } },
        },
        objective: '중반부 사례를 구체적인 개인 일화로 보강한다.',
        inputs: ['chapter-01 draft', '비평 메모'], outputs: ['chapter-01 draft'], steps: [], approvals: 0,
      },
      {
        id: 't3c3', title: '맺음 문단 정리', status: 'pending', phaseId: 'ph3', parentId: 't3',
        agents: ['reviser'],
        agentMeta: { reviser: { source: 'template', inherited: true, edits: { add: [], replace: [], remove: [] } } },
        objective: '장의 메시지를 한 문단으로 정리해 맺는다.',
        inputs: ['chapter-01 draft'], outputs: ['chapter-01 draft'], steps: [], approvals: 0,
      },
      {
        id: 't4', title: '1장 비평', status: 'completed', phaseId: 'ph3', updated: '어제',
        x: 860, y: 80, agents: ['critic'],
        objective: '독자 적합성과 논리적 흐름을 점검한다.',
        inputs: ['chapter-01 draft'], outputs: ['비평 메모'],
        steps: [], approvals: 0,
        result: {
          state: 'confirmed',
          summary: '1장 초안을 독자 적합성과 논리 흐름 관점에서 검토했습니다. 도입부 몰입은 좋으나 중반부 사례가 추상적이고, 맺음 문단의 메시지가 약하다는 점을 지적했습니다.',
          changelog: [
            { target: 'knowledge/비평 메모', op: 'update', note: '1장 비평 항목 5개 정리 (도입·중반·맺음·어휘·길이)' },
          ],
          artifacts: [{ name: '비평 메모 v2' }],
          memoryCandidates: [
            { scope: 'project', text: '1장은 중반부 사례 구체화와 맺음 메시지 강화가 필요하다.', needsApproval: false },
          ],
          execution: { id: '#1', when: '어제 21:08', agentNames: ['비평'], inputs: ['chapter-01 draft (어제 17:42)'] },
        },
      },
      {
        id: 't5', title: '1장 퇴고', status: 'pending', phaseId: 'ph3',
        x: 1120, y: 80, agents: ['reviser'],
        objective: '비평 메모를 반영한 수정안을 만든다.',
        inputs: ['chapter-01 draft', '비평 메모'], outputs: ['퇴고 안'],
        // 실행 전(pending) — 모든 단계 pending이라 흐름 전체를 드래그로 재정렬할 수 있다(문서 §8.8).
        steps: [
          { name: '비평 메모 반영', agent: 'reviser', status: 'pending' },
          { name: '문장 다듬기',   agent: 'reviser', status: 'pending' },
          { name: '최종 점검',     agent: 'reviser', status: 'pending' },
        ],
        approvals: 0,
      },
      {
        id: 'tP', title: '2장 집필 준비', status: 'proposal_pending', phaseId: 'ph3',
        x: 600, y: 260, agents: [],
        objective: '2장 초안을 위한 자식 Task 구성을 제안받는 중입니다.',
        inputs: [], outputs: [], steps: [], approvals: 0,
      },
      {
        id: 't6', title: '출판 준비 체크리스트', status: 'pending', phaseId: 'ph5',
        x: 860, y: 260, agents: ['critic'],
        objective: '출판에 필요한 자료와 절차를 정리한다.',
        inputs: ['전체 도서 구성'], outputs: ['출판 체크리스트'],
        steps: [], approvals: 0,
      },
      // ── 이후 챕터(ph4): 서로 의존 없는 병렬 Task → 미니맵에서 fork로 표시 ──
      {
        id: 't7', title: '2장 초안 작성', status: 'not_started', phaseId: 'ph4',
        x: 600, y: 440, agents: ['writer'],
        objective: '2장 초안을 작성한다.',
        inputs: ['전체 도서 구성'], outputs: ['chapter-02 draft'],
        steps: [], approvals: 0,
      },
      {
        id: 't8', title: '3장 초안 작성', status: 'not_started', phaseId: 'ph4',
        x: 860, y: 440, agents: ['writer'],
        objective: '3장 초안을 작성한다.',
        inputs: ['전체 도서 구성'], outputs: ['chapter-03 draft'],
        steps: [], approvals: 0,
      },
    ],
    edges: [
      ['t1', 't2'], ['t2', 't3'], ['t3', 't4'], ['t4', 't5'],
      ['t2', 't6'],
    ],
    selectedTaskId: 't3',
    // 기획 대화(Container Loop) — 대화로 Phase/Task가 도출된 흐름. 마지막은 2장 자식 Task 제안.
    conversation: [
      { id: 'cm1', role: 'user',      text: '일과 창작을 병행한 경험을 에세이 한 권으로 정리하고 싶어요.', ts: '3일 전' },
      { id: 'cm2', role: 'architect', text: '좋아요. 기획 정리 → 전체 구성 설계 → 1장 집필 순서로 단계를 잡았어요. 먼저 기획부터 정리할게요.', ts: '3일 전' },
      { id: 'cm3', role: 'architect', text: '기획 정리와 전체 구성 설계를 마쳤어요. 전체 8장 구성으로 확정했고, 지금은 1장 집필 단계예요.', ts: '2일 전' },
      { id: 'cm4', role: 'user',      text: '1장 초안 작업을 진행해줘.', ts: '어제' },
      { id: 'cm5', role: 'architect', text: '1장 초안 작성 Task를 만들었어요. 작성·비평·퇴고 에이전트가 참여하고, 지금 초안 작성이 진행 중이에요. 우측 그래프의 노드를 누르면 그 Task의 진행 대화를 볼 수 있어요.', ts: '어제', taskIds: ['t3'] },
      { id: 'cm6', role: 'user',      text: '2장도 미리 준비하자. 인터뷰 → 사례 조사 → 초안·비평으로 묶어줘.', ts: '방금' },
      { id: 'cm7', role: 'architect', kind: 'proposal', text: '2장 집필을 위한 자식 Task 3개를 제안했어요. 아래에서 검토하고 확정하세요.', ts: '방금', proposalRef: 'PROPOSAL_DEMO', phaseId: 'ph3', taskIds: ['tP'] },
    ],
    approvals: [
      {
        id: 'a1',
        type: 'memory',
        impact: 'medium',
        title: '사용자 메모리 저장 제안',
        body: '사용자는 챕터 초안을 받을 때 핵심 주장과 독자 기대효과를 먼저 요약받는 것을 선호합니다.',
        reason: '개인 에세이 출판 프로젝트의 1장·2장 초안 태스크에서 동일한 피드백을 제공했습니다.',
        actions: ['승인', '이번 프로젝트에만 저장', '거부'],
      },
      {
        id: 'a2',
        type: 'conflict',
        impact: 'high',
        title: '외부 변경 충돌 처리',
        body: 'chapter-01.md가 8분 전 외부에서 수정되었습니다. 앱에서도 같은 자료를 편집 중입니다.',
        reason: '편집 중인 자료가 외부에서 변경되면 자동 덮어쓰기를 하지 않습니다.',
        actions: ['다시 불러오기', '현재 편집 유지', '비교 후 반영'],
      },
    ],
    knowledge: {
      tree: [
        { id: 'k1', name: '도서 개요',           type: 'doc',    updated: '3일 전' },
        { id: 'k2', name: '독자와 기획 의도',     type: 'doc',    updated: '3일 전' },
        { id: 'k3', name: '전체 도서 구성',       type: 'doc',    updated: '1일 전' },
        { id: 'k4', name: '챕터',                 type: 'folder', updated: '오늘', children: [
          { id: 'k4-1', name: '1장 — 사이의 시간',       type: 'doc', updated: '오늘',  sync: 'conflict' },
          { id: 'k4-2', name: '2장 — 두 시계 사이',      type: 'doc', updated: '어제' },
          { id: 'k4-3', name: '3장 — 작업의 외곽선',     type: 'doc', updated: '5일 전' },
        ]},
        { id: 'k5', name: '비평 메모',           type: 'doc',    updated: '오늘' },
        { id: 'k6', name: '퇴고 이력',           type: 'doc',    updated: '어제' },
        { id: 'k7', name: '출판 준비',           type: 'doc',    updated: '4일 전' },
      ],
      selected: 'k4-1',
      detail: {
        'k4-1': {
          name: '1장 — 사이의 시간',
          summary: '회사를 다니며 글을 쓰는 사람의 시간 감각을 다룬다. 출근 전 새벽, 점심, 퇴근 후, 주말의 네 구간을 비교한다.',
          relatedTasks: ['1장 초안 작성', '1장 비평'],
          relatedArtifacts: ['chapter-01 draft v3'],
          sync: 'conflict',
          path: 'knowledge/chapters/01-between-times.md',
          lastIndexed: '오늘 11:42',
          externalModified: '오늘 11:50',
        },
        'k3': {
          name: '전체 도서 구성',
          summary: '총 8장 구성. 1·2장은 시간/일상, 3·4장은 회사와 글의 거리, 5·6장은 인터뷰 기록, 7·8장은 회복과 회고.',
          relatedTasks: ['전체 구성 설계', '1장 초안 작성'],
          relatedArtifacts: ['outline v2'],
          path: 'knowledge/outline.md',
          lastIndexed: '어제 22:10',
        },
      },
    },
  },
  {
    id: 'p-novel',
    name: '도시 판타지 중편',
    template: 'novel',
    favorite: false,
    goal: '세계관과 인물 설정을 고정하고 1막 장면 초안을 작성한다.',
    stage: '플롯 점검 대기',
    statusLabel: '사용자 답변 대기',
    status: 'waiting_user',
    waiting: 1, syncWarning: 0, updated: '어제',
    folder: '~/Documents/projects/urban-fantasy',
    phases: [
      { id: 'phn1', name: '작품 기획',    description: '작품의 방향과 톤을 정리한다.',          status: 'done',        order: 1, updated: '5일 전' },
      { id: 'phn2', name: '세계관·인물',  description: '세계관 규칙과 주요 인물을 고정한다.',   status: 'done',        order: 2, updated: '3일 전' },
      { id: 'phn3', name: '플롯',         description: '막 단위 플롯을 설계하고 점검한다.',     status: 'active',      order: 3, updated: '어제' },
      { id: 'phn4', name: '장면 집필',    description: '장면 초안 작성과 문체 퇴고.',           status: 'not_started', order: 4 },
    ],
    tasks: [
      { id: 'n1', title: '작품 기획 정리', status: 'completed',  phaseId: 'phn1', x: 80,   y: 80, agents: ['planner'], updated: '5일 전' },
      { id: 'n2', title: '세계관·인물 설정', status: 'completed', phaseId: 'phn2', x: 340,  y: 80, agents: ['planner', 'critic'], updated: '3일 전' },
      { id: 'n3', title: '플롯 설계',       status: 'waiting_user', phaseId: 'phn3', x: 600, y: 80, agents: ['planner'], updated: '어제' },
      { id: 'n4', title: '장면 초안 작성',  status: 'pending', phaseId: 'phn4', x: 860,  y: 80, agents: ['writer'] },
      { id: 'n5', title: '플롯·캐릭터 점검', status: 'pending', phaseId: 'phn3', x: 600, y: 260, agents: ['planner', 'critic'] },
      { id: 'n6', title: '문체 퇴고',       status: 'pending', phaseId: 'phn4', x: 860,  y: 260, agents: ['reviser'] },
    ],
    edges: [['n1','n2'],['n2','n3'],['n3','n4'],['n3','n5'],['n4','n6']],
    selectedTaskId: 'n3',
    conversation: [
      { id: 'nm1', role: 'user',      text: '도시 판타지 중편을 쓰려고 해요. 세계관부터 잡아줘.', ts: '5일 전' },
      { id: 'nm2', role: 'architect', text: '작품 기획과 세계관·인물 설정을 먼저 고정했어요. 지금은 플롯 단계예요.', ts: '3일 전' },
      { id: 'nm3', role: 'architect', text: '플롯 설계 Task가 사용자 답변을 기다리고 있어요. 1막에서 강민과의 충돌 시점을 언제로 둘지 골라주세요.', ts: '어제', taskIds: ['n3'] },
    ],
    approvals: [],
    knowledge: {
      tree: [
        { id: 'nk1', name: '작품 기획',  type: 'doc', updated: '5일 전' },
        { id: 'nk2', name: '세계관',     type: 'doc', updated: '3일 전' },
        { id: 'nk3', name: '인물',       type: 'folder', updated: '어제', children: [
          { id: 'nk3-1', name: '주인공 — 윤재',  type: 'doc', updated: '어제' },
          { id: 'nk3-2', name: '대립자 — 강민',  type: 'doc', updated: '2일 전' },
          { id: 'nk3-3', name: '조연 — 한나',    type: 'doc', updated: '3일 전' },
        ]},
        { id: 'nk4', name: '플롯',       type: 'doc', updated: '어제' },
        { id: 'nk5', name: '장면',       type: 'folder', updated: '오늘', children: [
          { id: 'nk5-1', name: '1막 1장 — 첫 만남', type: 'doc', updated: '오늘' },
        ]},
        { id: 'nk6', name: '문체 가이드', type: 'doc', updated: '3일 전' },
        { id: 'nk7', name: '수정 메모',   type: 'doc', updated: '어제' },
      ],
      selected: 'nk4',
      detail: {
        'nk4': {
          name: '플롯',
          summary: '1막에서 윤재가 도시 균열을 처음 인지하고, 강민과 충돌한다. 2막은 한나의 합류와 균열 추적, 3막은 균열 봉합 선택.',
          relatedTasks: ['플롯 설계', '플롯·캐릭터 점검'],
          relatedArtifacts: ['plot v1'],
          path: 'knowledge/plot.md',
          lastIndexed: '어제 21:00',
        },
      },
    },
  },
  {
    id: 'p-coding',
    name: '로컬 노트 자동 정리 앱',
    template: 'coding',
    favorite: true,
    goal: 'Markdown 노트를 태그와 요약 기준으로 정리하는 desktop utility를 만든다.',
    stage: '태그 분류 코드 리뷰',
    statusLabel: '진행 중',
    status: 'active',
    waiting: 0, syncWarning: 0, updated: '3시간 전',
    folder: '~/Documents/projects/note-tidy',
    // 구현 Phase는 "마일스톤 N" 순번 대신 기능 이름을 쓴다 — 구현→리뷰→디버깅은
    // 각 기능 Phase 내부의 Task 사이클로 반복된다 (기획 §12.2).
    phases: [
      { id: 'phc1', name: '요구사항·설계', description: '요구사항을 정리하고 기술 방향을 정한다.',                       status: 'done',        order: 1, updated: '6일 전' },
      { id: 'phc2', name: '노트 인덱싱',   description: '노트 폴더를 스캔해 검색 가능한 인덱스를 만들고 변경을 추적한다.', status: 'done',        order: 2, updated: '2일 전' },
      { id: 'phc3', name: '태그 자동 분류', description: '태그 체계를 정하고 노트에 태그를 자동 부여한다.',               status: 'active',      order: 3, updated: '3시간 전' },
      { id: 'phc4', name: '요약·검색',     description: '노트 요약을 생성하고 요약 기반 검색을 제공한다.',               status: 'not_started', order: 4 },
      { id: 'phc5', name: '릴리스',        description: '릴리스 노트와 마무리 작업.',                                     status: 'not_started', order: 5 },
    ],
    tasks: [
      // ── 요구사항·설계(phc1): 완료 Phase — 사용자 확정으로 닫힘 ──
      {
        id: 'c1', title: '요구사항 정리', status: 'completed', phaseId: 'phc1', updated: '6일 전',
        x: 80, y: 80, agents: ['interview', 'planner'],
        objective: '노트 정리 앱이 풀어야 할 문제와 사용 시나리오를 정리해 요구사항으로 확정한다.',
        inputs: ['초기 메모.md'], outputs: ['요구사항', '프로젝트 개요'],
        steps: [
          { name: '사용 시나리오 인터뷰',   agent: 'interview', status: 'completed' },
          { name: '요구사항 정리·우선순위', agent: 'planner',   status: 'completed' },
        ],
        approvals: 0,
        result: {
          state: 'confirmed',
          summary: '노트가 늘면서 태그·요약 기준으로 정리가 안 된다는 문제를 정리하고, MVP 범위를 노트 인덱싱 → 태그 자동 분류 → 요약·검색 순서로 합의했습니다.',
          changelog: [
            { target: 'knowledge/요구사항',     op: 'create', note: '문제 정의·사용 시나리오·MVP 범위 정리' },
            { target: 'knowledge/프로젝트 개요', op: 'append', note: '목표와 범위 요약 추가' },
          ],
          artifacts: [{ name: '요구사항 v1' }],
          decision: 'MVP 범위 — 로컬 Markdown 노트만, 클라우드 동기화 제외',
          memoryCandidates: [
            { scope: 'project', text: '이 앱은 로컬 Markdown 노트만 다루고 클라우드 동기화는 범위 밖이다.', needsApproval: false },
          ],
          execution: { id: '#1', when: '6일 전 14:20', agentNames: ['인터뷰', '설계'], inputs: ['초기 메모 (2026-06-04)'] },
        },
      },
      {
        id: 'c2', title: '기술 설계', status: 'completed', phaseId: 'phc1', updated: '6일 전',
        x: 340, y: 80, agents: ['planner', 'critic'],
        objective: '데스크톱 스택과 핵심 모듈 구조를 정하고 검토한다.',
        inputs: ['요구사항', '프로젝트 개요'], outputs: ['기술 결정', '모듈 구조도'],
        steps: [
          { name: '스택·모듈 구조 설계', agent: 'planner', status: 'completed' },
          { name: '설계 검토',          agent: 'critic',  status: 'completed' },
        ],
        approvals: 0,
        result: {
          state: 'confirmed',
          summary: 'Electron 데스크톱 + 전 과정 로컬 처리로 스택을 확정하고, 인덱서·분류기·요약기 3개 모듈의 경계를 정리했습니다.',
          changelog: [
            { target: 'knowledge/기술 결정',     op: 'create', note: '스택·모듈 구조 결정 기록' },
            { target: 'knowledge/프로젝트 개요', op: 'append', note: '모듈 구조 요약 추가' },
          ],
          artifacts: [{ name: '기술 결정 v1' }, { name: '모듈 구조도' }],
          decision: '스택 — Electron 데스크톱 + 전 과정 로컬 처리 (외부 서비스 없음)',
          memoryCandidates: [
            { scope: 'project', text: '스택은 Electron 데스크톱이고 인덱서·분류기·요약기 3모듈로 나눈다.', needsApproval: false },
          ],
          execution: { id: '#1', when: '6일 전 18:05', agentNames: ['설계', '비평·리뷰'], inputs: ['요구사항 (2026-06-05)', '프로젝트 개요 (2026-06-05)'] },
        },
      },
      // ── 노트 인덱싱(phc2): 완료 Phase — 모든 Task completed → in_review → 사용자 확정 done ──
      {
        id: 'c3', title: '인덱서 구현', status: 'completed', phaseId: 'phc2', updated: '5일 전',
        x: 600, y: 80, agents: ['interview', 'coder', 'verify'],
        objective: 'frontmatter·본문을 파싱해 검색 가능한 노트 인덱스를 만든다.',
        inputs: ['요구사항', '기술 결정'], outputs: ['indexer v1', '인덱싱 벤치마크 리포트'],
        steps: [
          { name: '노트 구조·검색 요구 확인', agent: 'interview', status: 'completed' },
          { name: '스캔·파싱·인덱스 빌드',    agent: 'coder',     status: 'completed' },
          { name: '인덱싱 벤치마크 측정',     agent: 'verify',    status: 'completed' },
        ],
        approvals: 0,
        result: {
          state: 'confirmed',
          summary: '노트 폴더를 스캔해 frontmatter·본문을 파싱하고 검색 가능한 인덱스를 만들었습니다. 1,200개 노트 기준 전체 인덱싱 4.2초, 검색 응답 50ms 목표를 충족합니다.',
          changelog: [
            { target: 'src/indexer/', op: 'create', note: '스캔·파싱·인덱스 빌드 모듈 추가' },
            { target: 'knowledge/기술 결정', op: 'append', note: '인덱스 저장소 결정 기록 추가' },
          ],
          artifacts: [{ name: 'indexer v1' }, { name: '인덱싱 벤치마크 리포트' }],
          decision: '인덱스 저장소 — SQLite FTS5 단일 파일 (외부 서비스 없음)',
          memoryCandidates: [
            { scope: 'project', text: '노트 인덱스는 SQLite FTS5 단일 파일을 쓴다.', needsApproval: false },
            { scope: 'user',    text: '사용자는 외부 서비스 의존 없는 로컬 처리 방식을 선호한다.', needsApproval: true },
          ],
          execution: { id: '#1', when: '5일 전 20:31', agentNames: ['인터뷰', '코딩', '검증'], inputs: ['요구사항 (2026-06-05)', '기술 결정 (2026-06-05)'] },
        },
      },
      {
        id: 'c4', title: '변경 감지 구현', status: 'completed', phaseId: 'phc2', updated: '5일 전',
        x: 860, y: 80, agents: ['coder', 'verify'],
        objective: '노트 폴더의 추가·수정·삭제를 감지해 인덱스를 증분 갱신한다.',
        inputs: ['indexer v1', '기술 결정'], outputs: ['watcher v1', '증분 인덱싱 테스트'],
        steps: [
          { name: '파일 변경 감지 구현', agent: 'coder',  status: 'completed' },
          { name: '증분 인덱싱 연결',    agent: 'coder',  status: 'completed' },
          { name: '변경 시나리오 테스트', agent: 'verify', status: 'completed' },
        ],
        approvals: 0,
        result: {
          state: 'confirmed',
          summary: 'fs.watch 기반 변경 감지에 300ms 디바운스를 더해 증분 갱신을 구현했습니다. 1,000개 노트 중 5개가 바뀌면 0.3초 안에 인덱스에 반영됩니다.',
          changelog: [
            { target: 'src/watcher/', op: 'create', note: '파일 변경 감지·디바운스 모듈 추가' },
            { target: 'src/indexer/', op: 'update', note: '증분 인덱싱 진입점 연결' },
          ],
          artifacts: [{ name: 'watcher v1' }],
          decision: '변경 감지 — fs.watch + 300ms 디바운스 (폴링 대비 CPU 절감)',
          memoryCandidates: [
            { scope: 'project', text: '변경 감지는 fs.watch + 디바운스로 증분 갱신한다.', needsApproval: false },
          ],
          execution: { id: '#1', when: '5일 전 22:48', agentNames: ['코딩', '검증'], inputs: ['indexer v1 (2026-06-06)', '기술 결정 (2026-06-05)'] },
        },
      },
      {
        id: 'c5', title: '인덱싱 코드 리뷰', status: 'completed', phaseId: 'phc2', updated: '5일 전',
        x: 1120, y: 80, agents: ['critic', 'coder'],
        objective: '인덱서·변경 감지 코드를 요구사항·성능 기준으로 검토하고 개선 패치를 정리한다.',
        inputs: ['indexer v1', 'watcher v1', '요구사항'], outputs: ['리뷰 리포트', '개선 패치'],
        steps: [
          { name: '코드·요구 적합성 검토', agent: 'critic', status: 'completed' },
          { name: '개선 패치 초안',        agent: 'coder',  status: 'completed' },
          { name: '재검토',                agent: 'critic', status: 'completed' },
        ],
        approvals: 0,
        result: {
          state: 'confirmed',
          summary: '검토 항목 14개 중 12개를 통과했습니다. 대용량 폴더에서 메모리 사용이 높고 frontmatter 누락 처리가 미흡한 2건을 지적해 패치로 반영했습니다.',
          changelog: [
            { target: 'src/indexer/', op: 'update', note: '스트리밍 파싱으로 대용량 메모리 절감' },
            { target: 'knowledge/리뷰', op: 'append', note: '인덱싱 리뷰 항목 14개 정리' },
          ],
          artifacts: [{ name: 'review report 2026-06-06' }, { name: '개선 패치' }],
          memoryCandidates: [
            { scope: 'project', text: '인덱싱은 스트리밍 파싱으로 대용량에서 메모리를 절감한다.', needsApproval: false },
          ],
          execution: { id: '#1', when: '5일 전 23:30', agentNames: ['비평·리뷰', '코딩'], inputs: ['indexer v1 (2026-06-06)', 'watcher v1 (2026-06-06)'] },
        },
      },
      {
        id: 'c6', title: '인덱싱 디버깅', status: 'completed', phaseId: 'phc2', updated: '5일 전',
        x: 1380, y: 80, agents: ['debugger', 'verify'],
        objective: '리뷰에서 발견된 결함과 재현된 버그의 원인을 진단·수정한다.',
        inputs: ['리뷰 리포트', 'indexer v1'], outputs: ['수정 패치', '디버깅 기록'],
        steps: [
          { name: '실패 재현',        agent: 'debugger', status: 'completed' },
          { name: '원인 진단',        agent: 'debugger', status: 'completed' },
          { name: '수정·회귀 테스트', agent: 'verify',   status: 'completed' },
        ],
        approvals: 0,
        result: {
          state: 'confirmed',
          summary: '일부 노트의 한글 frontmatter가 파싱에 실패하던 원인을 인코딩 처리 누락으로 진단해 수정했고, 회귀 테스트를 통과했습니다.',
          changelog: [
            { target: 'src/indexer/', op: 'update', note: 'frontmatter 인코딩 처리(UTF-8 BOM·한글) 수정' },
            { target: 'knowledge/디버깅', op: 'append', note: 'frontmatter 파싱 실패 디버깅 기록' },
          ],
          artifacts: [{ name: '디버깅 기록 2026-06-06' }],
          memoryCandidates: [
            { scope: 'project', text: '노트 파싱은 UTF-8 BOM과 한글 frontmatter를 모두 처리해야 한다.', needsApproval: false },
          ],
          execution: { id: '#1', when: '5일 전 23:58', agentNames: ['디버깅', '검증'], inputs: ['리뷰 리포트 (2026-06-06)'] },
        },
      },
      // ── 태그 자동 분류(phc3): 진행 중 Phase — 구현→리뷰→디버깅 사이클, 상태 혼재 ──
      {
        id: 'c7', title: '태그 체계 설계', status: 'completed', phaseId: 'phc3', updated: '2일 전',
        x: 600, y: 260, agents: ['planner', 'critic'],
        objective: '노트에 부여할 태그 체계와 자동 분류 기준을 설계·검토한다.',
        inputs: ['요구사항', '노트 인덱스'], outputs: ['태그 체계', '분류 기준'],
        steps: [
          { name: '태그 체계 설계',   agent: 'planner', status: 'completed' },
          { name: '체계·기준 검토',   agent: 'critic',  status: 'completed' },
        ],
        approvals: 0,
        result: {
          state: 'confirmed',
          summary: '영역(work/life/study) × 주제로 묶는 2단계 계층 태그 체계를 확정했습니다. 규칙 기반 분류를 우선하고 모호한 노트만 LLM 분류로 보완하는 기준을 정리했습니다.',
          changelog: [
            { target: 'knowledge/마일스톤/태그 분류', op: 'create', note: '태그 체계·분류 기준 정리' },
            { target: 'knowledge/기술 결정',          op: 'append', note: '태그 체계 결정 기록 추가' },
          ],
          artifacts: [{ name: '태그 체계 v1' }],
          decision: '태그 체계 — 2단계 계층(영역 × 주제), 규칙 우선·LLM 보완',
          memoryCandidates: [
            { scope: 'project', text: '태그는 영역×주제 2단계 계층을 쓰고 규칙 우선·LLM 보완으로 분류한다.', needsApproval: false },
          ],
          execution: { id: '#1', when: '2일 전 11:05', agentNames: ['설계', '비평·리뷰'], inputs: ['요구사항 (2026-06-05)', '노트 인덱스 (2026-06-06)'] },
        },
      },
      {
        id: 'c8', title: '태그 분류기 구현', status: 'completed', phaseId: 'phc3', updated: '2일 전',
        x: 860, y: 260, agents: ['coder', 'verify'],
        objective: '태그 체계에 따라 노트에 태그를 자동 부여하는 분류기를 구현한다.',
        inputs: ['태그 체계', '노트 인덱스'], outputs: ['classifier v1', '분류 정확도 리포트'],
        steps: [
          { name: '규칙 기반 분류 구현', agent: 'coder',  status: 'completed' },
          { name: 'LLM 분류 경로 구현',  agent: 'coder',  status: 'completed' },
          { name: '분류 정확도 측정',    agent: 'verify', status: 'completed' },
        ],
        approvals: 0,
        result: {
          state: 'confirmed',
          summary: '규칙 12개와 LLM 보완 경로로 분류기를 구현했습니다. 200개 표본에서 규칙 11개가 통과했고 초기 오분류율은 8%로, 목표 5%에 못 미쳐 리뷰·디버깅 대상으로 넘깁니다.',
          changelog: [
            { target: 'src/classifier/', op: 'create', note: '규칙 기반 + LLM 보완 분류기 추가' },
            { target: 'knowledge/마일스톤/태그 분류', op: 'append', note: '분류 정확도 측정 결과 추가' },
          ],
          artifacts: [{ name: 'classifier v1' }, { name: '분류 정확도 리포트' }],
          memoryCandidates: [
            { scope: 'project', text: '분류기는 규칙 12개 + LLM 보완 경로로 동작한다.', needsApproval: false },
          ],
          execution: { id: '#1', when: '2일 전 16:40', agentNames: ['코딩', '검증'], inputs: ['태그 체계 (2026-06-09)', '노트 인덱스 (2026-06-06)'] },
        },
      },
      {
        id: 'c9', title: '분류 코드 리뷰', status: 'running', phaseId: 'phc3', updated: '3시간 전',
        x: 1120, y: 260, agents: ['critic', 'coder'],
        // 병렬 Agent 그룹(미니맵 시각화 데모): 비평·코딩이 동시에 점검·패치.
        agentGroups: [['critic', 'coder']],
        // Agent Instance 수정 — 비평 에이전트에 오분류 정리 지침 추가(문서 §7.8). 수정 표시 = add/replace/remove 중 비어있지 않을 때.
        agentMeta: {
          critic: { source: 'proposal', inherited: false, edits: {
            add: ['오분류 사례를 영역(work/life/study)별로 분류해 정리'],
            replace: [], remove: [],
          } },
          coder:  { source: 'template', inherited: false, edits: { add: [], replace: [], remove: [] } },
        },
        objective: '분류 규칙과 LLM 분류 경로를 점검하고 오분류 사례를 정리한다.',
        inputs: ['classifier v1', '태그 체계', '분류 정확도 리포트'],
        outputs: ['리뷰 리포트', '오분류 사례 목록', '수정 패치 초안'],
        steps: [
          { name: '분류 규칙·LLM 경로 점검',    agent: 'critic', status: 'running' },
          { name: '오분류 수정 패치 초안',      agent: 'coder',  status: 'running' },
          { name: '점검 결과·오분류 사례 정리', agent: 'critic', status: 'pending' },
        ],
        approvals: 0,
      },
      {
        id: 'c10', title: '오분류 디버깅', status: 'pending', phaseId: 'phc3',
        x: 1380, y: 260, agents: ['debugger', 'verify'],
        objective: '리뷰에서 모인 오분류 사례의 원인을 진단해 분류 규칙·프롬프트를 수정한다.',
        inputs: ['오분류 사례 목록', 'classifier v1'], outputs: ['수정 패치', '디버깅 기록'],
        steps: [
          { name: '오분류 사례 재현',   agent: 'debugger', status: 'pending' },
          { name: '규칙/프롬프트 수정', agent: 'debugger', status: 'pending' },
          { name: '회귀 테스트',        agent: 'verify',   status: 'pending' },
        ],
        approvals: 0,
      },
      // 요약·검색(phc4): 시작 전 Phase — Task 없음. Container Loop("Task 제안 받기") 미실행.
      { id: 'c11', title: '릴리스 정리',      status: 'pending',  phaseId: 'phc5', x: 1380, y: 440, agents: ['coder', 'critic'] },
    ],
    edges: [['c1','c2'],['c2','c3'],['c3','c4'],['c4','c5'],['c5','c6'],['c6','c7'],['c7','c8'],['c8','c9'],['c9','c10'],['c10','c11'],['c9','c11']],
    selectedTaskId: 'c9',
    conversation: [
      { id: 'cc1', role: 'user',      text: 'Markdown 노트를 태그·요약으로 정리하는 데스크톱 앱을 만들래.', ts: '7일 전' },
      { id: 'cc2', role: 'architect', text: '요구사항 정리와 기술 설계를 마치고 노트 인덱싱 단계로 넘어갔어요. 인덱서와 변경 감지를 구현하고 리뷰·디버깅까지 끝냈어요.', ts: '5일 전', taskIds: ['c3'] },
      { id: 'cc3', role: 'user',      text: '인덱싱 단계 확정할게. 태그 분류로 넘어가자.', ts: '2일 전' },
      { id: 'cc4', role: 'architect', text: '노트 인덱싱 단계를 확정해 완료로 닫았어요. 태그 자동 분류 단계를 시작했고, 태그 체계 설계와 분류기 구현을 마쳤어요.', ts: '2일 전' },
      { id: 'cc5', role: 'architect', text: '지금은 분류 코드 리뷰가 진행 중이에요. 리뷰가 끝나면 오분류 디버깅이 이어지고, 태그 자동 분류가 확정되면 요약·검색 단계의 Task 제안을 받아요.', ts: '3시간 전', taskIds: ['c9'] },
    ],
    approvals: [
      {
        id: 'ca1',
        type: 'apply',
        impact: 'low',
        title: '태그 분류 점검 결과를 milestones/tagging.md에 반영',
        body: '리뷰 에이전트가 분류 규칙 12개 중 11개 통과, 오분류율 8%(목표 5%)로 판단했습니다.',
        reason: '낮은 위험의 자료 반영은 사용자 승인을 받습니다.',
        actions: ['승인', '거부'],
      },
    ],
    knowledge: {
      tree: [
        { id: 'ck1', name: '프로젝트 개요',  type: 'doc',    updated: '7일 전' },
        { id: 'ck2', name: '요구사항',       type: 'doc',    updated: '6일 전' },
        { id: 'ck3', name: '기술 결정',      type: 'doc',    updated: '5일 전' },
        { id: 'ck4', name: '마일스톤',       type: 'folder', updated: '오늘', children: [
          { id: 'ck4-1', name: '인덱싱',     type: 'doc', updated: '2일 전' },
          { id: 'ck4-2', name: '태그 분류',  type: 'doc', updated: '오늘' },
          { id: 'ck4-3', name: '요약·검색',  type: 'doc', updated: '—' },
        ]},
        { id: 'ck5', name: '구현 점검',      type: 'doc',    updated: '오늘' },
        { id: 'ck6', name: '리뷰',           type: 'doc',    updated: '오늘' },
        { id: 'ck7', name: '디버깅',         type: 'doc',    updated: '4일 전' },
        { id: 'ck8', name: '릴리스 노트',    type: 'doc',    updated: '—' },
      ],
      selected: 'ck5',
      detail: {
        'ck5': {
          name: '구현 점검',
          summary: '태그 자동 분류 — 분류 규칙 12개 중 11개 통과, 오분류율 8%(목표 5%). 노트 인덱싱은 1,200개 노트 4.2초·검색 응답 50ms로 목표 충족 후 확정.',
          relatedTasks: ['분류 코드 리뷰', '오분류 디버깅'],
          relatedArtifacts: ['review report 2026-06-09'],
          path: 'knowledge/implementation-check.md',
          lastIndexed: '오늘 09:12',
        },
      },
    },
  },
];

// ─────────────────────── Task 제안 데모 (S16 + S19) ───────────────────────
// 스크립트 데모: 정적 프로토타입이라 실제 NLP는 없다. 미리 정의된 프롬프트를
// 누르면 정해진 편집이 제안 state에 적용되고(highlight pulse) Assistant가 응답한다.
// 문서 S16/S19 "주제 선정" 시나리오를 책 프로젝트(2장 집필 준비)에 맞춰 재현.
const PROPOSAL_DEMO = {
  containerId: 'tP',
  containerName: '2장 집필 준비',
  phaseId: 'ph3',
  intent: '2장 초안을 위해 사전 인터뷰 → 사례 조사 → 초안·비평까지 자식 Task로 묶어줘.',
  // proposal task: agents = [{ agentId, edits:{add,replace,remove} }]. 표시는 getAgent(agentId)로.
  tasks: [
    {
      id: 'pr1', name: '2장 인터뷰',
      objective: '2장에서 다룰 경험과 관점을 인터뷰로 끌어낸다.',
      agents: [
        { agentId: 'interview', edits: { add: [], replace: [], remove: [] } },
      ],
      excluded: false,
    },
    {
      id: 'pr2', name: '2장 사례 조사',
      objective: '2장 주제와 관련된 사례·자료를 모아 출처와 함께 정리한다.',
      agents: [
        { agentId: 'search', edits: { add: [], replace: [], remove: [] } },
        { agentId: 'verify', edits: { add: [], replace: [], remove: [] } },
      ],
      excluded: false,
    },
    {
      id: 'pr3', name: '2장 초안·비평',
      objective: '인터뷰와 조사를 바탕으로 초안을 만들고 비평한다.',
      agents: [
        { agentId: 'writer', edits: { add: [], replace: [], remove: [] } },
        { agentId: 'critic', edits: { add: [], replace: [], remove: [] } },
      ],
      excluded: false,
    },
  ],
  initialMessages: [
    { role: 'user', text: '2장 초안을 위해 사전 인터뷰 → 사례 조사 → 초안·비평까지 묶어줘.' },
    { role: 'system', text: '자식 Task 3개를 제안했어요. 왼쪽에서 검토하세요.', bullets: ['①번: 인터뷰로 2장 관점 정리', '②번: 사례 조사 + 검증', '③번: 초안 작성과 비평'] },
  ],
  // 자연어 수정 스크립트 — chip으로 노출. apply 가 제안 state를 바꾼다.
  script: [
    {
      id: 'sc1',
      prompt: '②번 Task 조사 Agent에 "검색 출처 — 메이저 언론사 위주" 추가해줘.',
      apply: { taskId: 'pr2', agentId: 'search', addInstruction: '검색 출처 — 메이저 언론사 위주' },
      reply: '적용했어요. ②번 Task 조사 Agent의 추가 지침에 ‘검색 출처 — 메이저 언론사 위주’가 반영됐어요. 다른 수정 있나요?',
    },
    {
      id: 'sc2',
      prompt: '③번 Task에 퇴고 Agent도 추가해줘.',
      apply: { taskId: 'pr3', addAgentId: 'reviser' },
      reply: '③번 Task 실행 순서 마지막에 퇴고 에이전트를 추가했어요.',
    },
    {
      id: 'sc3',
      prompt: '①번 Task 이름을 "2장 사전 인터뷰"로 바꿔줘.',
      apply: { taskId: 'pr1', rename: '2장 사전 인터뷰' },
      reply: '①번 Task 이름을 ‘2장 사전 인터뷰’로 바꿨어요.',
    },
  ],
};

window.WS_DATA = { TEMPLATES, AGENTS, PROJECTS, TOOL_CATALOG, PROPOSAL_DEMO };
