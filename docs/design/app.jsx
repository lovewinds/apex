// Root app + shell (TopBar, Sidebar). Owns top-level state and view routing.
// Loads after icons.jsx and data.js.

const { useState, useEffect, useRef, useMemo, useCallback } = React;

const TYPE_META = {
  publishing: { label: '도서 출판', icon: 'BookOpen', accent: 'publishing' },
  novel:      { label: '소설 쓰기', icon: 'Feather',  accent: 'novel' },
  coding:     { label: '개인 코딩', icon: 'Code2',    accent: 'coding' },
};

const STATUS_META = {
  active:        { label: '진행 중',        cls: 'running'   },
  running:       { label: '진행 중',        cls: 'running'   },
  waiting_user:  { label: '사용자 답변 대기', cls: 'waiting'   },
  waiting_approval:{ label: '승인 대기',     cls: 'waiting'   },
  completed:     { label: '완료',           cls: 'completed' },
  done:          { label: '완료',           cls: 'completed' },
  ready:         { label: '준비됨',          cls: 'pending'   },
  pending:       { label: '대기',           cls: 'pending'   },
  not_started:   { label: '시작 전',         cls: 'pending'   },
  proposal_pending: { label: '제안 검토 대기', cls: 'proposal' },
  blocked:       { label: '준비 필요',       cls: 'blocked'   },
};

function StatusPill({ status, animated, label }) {
  const meta = STATUS_META[status] || { label: status, cls: 'pending' };
  return (
    <span className={`pill pill--${meta.cls}${animated ? ' pill--animated' : ''}`}>
      <span className="pill__dot" />
      {label || meta.label}
    </span>
  );
}

function TypePill({ type }) {
  const t = TYPE_META[type];
  return (
    <span className={`pill pill--type-${type}`}>
      <Icon name={t.icon} size={11} />
      {t.label}
    </span>
  );
}

function AgentChip({ agent, compact, edited }) {
  if (!agent) return null;
  return (
    <span className={`chip chip--agent${edited ? ' chip--edited' : ''}`} style={{ color: `var(--accent-${agent.color}, var(--color-label-alternative))` }}>
      <span className="chip__dot" />
      <span style={{ color: 'var(--color-label-strong)', fontWeight: 500 }}>{agent.name}</span>
      {edited && <span className="chip__edit-mark" title="원본에서 수정됨">*</span>}
    </span>
  );
}

function getAgent(id) { return WS_DATA.AGENTS[id]; }

// Agent Instance 수정 사항(edits) 유틸. edits = { add:[], replace:[], remove:[] }.
// 인자는 meta({source,inherited,edits}) 또는 edits 자체 모두 허용.
function hasEdits(x) {
  const d = x && (x.edits || x);
  if (!d) return false;
  return !!((d.add && d.add.length) || (d.replace && d.replace.length) || (d.remove && d.remove.length));
}
function editSummary(x) {
  const d = x && (x.edits || x);
  if (!d) return '변경 없음';
  const parts = [];
  if (d.add && d.add.length)         parts.push('추가 지침 ' + d.add.length);
  if (d.replace && d.replace.length) parts.push('도구 교체 ' + d.replace.length);
  if (d.remove && d.remove.length)   parts.push('제외 ' + d.remove.length);
  return parts.length ? parts.join(' · ') : '변경 없음';
}

// ─────────────────────────── TopBar ───────────────────────────

function TopBar({ approvalCount, syncWarnings, onApprovalClick }) {
  return (
    <header className="topbar">
      <div className="topbar__brand">
        <div className="topbar__brand-mark">A</div>
        Apex Agent
      </div>
      <button className="topbar__workspace">
        개인 (Yejin) <Icon name="ChevronDown" size={14} />
      </button>
      <div className="topbar__search">
        <Icon name="Search" size={16} />
        <input placeholder="프로젝트, 태스크, 자료 검색" />
        <span className="kbd">⌘K</span>
      </div>
      <div className="topbar__spacer" />
      <div className="topbar__actions">
        {syncWarnings > 0 && (
          <button className="topbar__pill topbar__pill--sync-warning" title="파일 충돌">
            <Icon name="CloudOff" size={13} /> 파일 충돌 {syncWarnings}
          </button>
        )}
        <button className="topbar__pill" title="동기화 상태">
          <span className="topbar__pill-dot" style={{ background: 'var(--color-status-positive)' }} />
          로컬 동기화됨
        </button>
        <button className="topbar__pill topbar__pill--alert" onClick={onApprovalClick}>
          <Icon name="Inbox" size={13} /> 승인 {approvalCount}건
        </button>
        <button className="btn btn--icon" title="설정"><Icon name="Settings" size={18} /></button>
      </div>
    </header>
  );
}

// ─────────────────────────── Sidebar ───────────────────────────

function Sidebar({ projects, selectedId, onSelect, onNew, view }) {
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = projects.filter(p => {
    if (typeFilter !== 'all' && p.template !== typeFilter) return false;
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    return true;
  });

  const counts = {
    type: { all: projects.length, publishing: 0, novel: 0, coding: 0 },
    status: { all: projects.length, active: 0, waiting_user: 0, waiting_approval: 0 },
  };
  projects.forEach(p => {
    counts.type[p.template]++;
    counts.status[p.status] = (counts.status[p.status] || 0) + 1;
  });

  return (
    <aside className="sidebar">
      <div className="sidebar__top">
        <button className="sidebar__new" onClick={onNew}>
          <Icon name="Plus" size={16} /> 새 프로젝트
        </button>
      </div>

      <div className="sidebar__section">프로젝트</div>
      <div className="sidebar__list">
        {filtered.map(p => {
          const meta = TYPE_META[p.template];
          const isSelected = p.id === selectedId && view === 'project';
          return (
            <div key={p.id}
                 className={`sidebar__item${isSelected ? ' is-selected' : ''}`}
                 onClick={() => onSelect(p.id)}>
              <div className="sidebar__item-icon" style={{ color: `var(--accent-${meta.accent})` }}>
                <Icon name={meta.icon} size={15} />
              </div>
              <div className="sidebar__item-title">{p.name}</div>
              {p.favorite && <div style={{ color: 'var(--color-atomic-orange-50)' }}>
                <Icon name="StarFilled" size={12} />
              </div>}
              <div className="sidebar__item-meta">
                <span className={`sidebar__item-dot dot--${p.status}`} />
                {STATUS_META[p.status]?.label || p.statusLabel}
                <span style={{ color: 'var(--color-label-assistive)' }}>·</span>
                {p.updated}
                {p.waiting > 0 && (
                  <span className="sidebar__item-badge" style={{ marginLeft: 'auto' }}>
                    승인 {p.waiting}
                  </span>
                )}
                {p.syncWarning > 0 && (
                  <span className="sidebar__item-warning" title="파일 충돌">
                    <Icon name="AlertTriangle" size={12} />
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ borderTop: '1px solid var(--color-line-normal-alternative)', padding: '8px 6px 12px' }}>
        <div className="sidebar__section">유형</div>
        {[
          ['all', '전체', counts.type.all],
          ['publishing', '도서 출판', counts.type.publishing],
          ['novel', '소설 쓰기', counts.type.novel],
          ['coding', '개인 코딩', counts.type.coding],
        ].map(([id, label, c]) => (
          <div key={id}
               className={`sidebar__filter${typeFilter === id ? ' is-on' : ''}`}
               onClick={() => setTypeFilter(id)}>
            {label} <span className="sidebar__filter-count">{c}</span>
          </div>
        ))}
        <div className="sidebar__section" style={{ marginTop: 8 }}>상태</div>
        {[
          ['all', '전체', counts.status.all],
          ['active', '진행 중', counts.status.active || 0],
          ['waiting_user', '사용자 답변 대기', counts.status.waiting_user || 0],
        ].map(([id, label, c]) => (
          <div key={id}
               className={`sidebar__filter${statusFilter === id ? ' is-on' : ''}`}
               onClick={() => setStatusFilter(id)}>
            {label} <span className="sidebar__filter-count">{c}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}

// ─────────────────────────── App root ───────────────────────────

const DEFAULT_TWEAKS = /*EDITMODE-BEGIN*/{
  "nodeDensity": "comfortable",
  "homeLayout": "summary"
}/*EDITMODE-END*/;

// 제안 모드(S16+S19) state 객체를 PROPOSAL_DEMO에서 구성. startProposal과 initialState가 공유.
function buildDemoProposal(phaseId) {
  const demo = WS_DATA.PROPOSAL_DEMO;
  return {
    containerId: demo.containerId,
    containerName: demo.containerName,
    phaseId: phaseId || demo.phaseId,
    tasks: JSON.parse(JSON.stringify(demo.tasks)),
    messages: JSON.parse(JSON.stringify(demo.initialMessages)),
    usedScript: [],
    highlightId: null,
    archived: false,
  };
}

// initialState (optional): 특정 화면으로 딥링크 — 스크린 카탈로그(apex-screens.html)에서 사용.
//   { view, selectedProjectId, tab, selectTaskId, rightTab, approvalOpen,
//     modal, proposal:true|obj, consoleTaskId, agentEditor }
// embedded=true 이면 TweaksPanel(고정 위치 오버레이)을 숨긴다. 인자 없이 호출하면 기존 동작.
function App({ initialState, embedded } = {}) {
  // Tweaks
  const [tweaks, setTweak] = useTweaks(DEFAULT_TWEAKS);

  // Deep-clone the seed data so we can mutate locally (toggle agents, advance steps).
  const [projects, setProjects] = useState(() => {
    const cloned = JSON.parse(JSON.stringify(WS_DATA.PROJECTS));
    if (initialState?.selectTaskId) {
      const proj = cloned.find(p => p.id === (initialState.selectedProjectId || 'p-essay'));
      if (proj) proj.selectedTaskId = initialState.selectTaskId;
    }
    return cloned;
  });

  // 'home' | 'create' | 'project'
  const [view, setView] = useState(initialState?.view ?? 'project');
  const [selectedProjectId, setSelectedProjectId] = useState(initialState?.selectedProjectId ?? 'p-essay');

  // 프로젝트 내부 내비게이션 — 드릴다운(zoom) 모델.
  //   tab: 'home' | 'flow' | 'knowledge' | 'artifacts' | 'memory'  (Flow = Phase+Task 지도)
  //   taskPath: [] = Flow 지도 / ['t3'] = Task 작업공간 / ['t3','t3a'] = 자식 드릴인
  //   mode: null | 'console' | 'proposal'  — 현재 고도에 종속된 하위 모드
  const [nav, setNav] = useState(() => {
    const tab = initialState?.tab === 'canvas' ? 'flow' : (initialState?.tab ?? 'flow');
    let taskPath = [], mode = null;
    if (initialState?.consoleTaskId) { taskPath = [initialState.consoleTaskId]; mode = 'console'; }
    else if (initialState?.rightTab && initialState?.selectTaskId) { taskPath = [initialState.selectTaskId]; }
    else if (initialState?.proposal) { mode = 'proposal'; }
    return { tab, taskPath, mode };
  });
  const currentTaskId = nav.taskPath.length ? nav.taskPath[nav.taskPath.length - 1] : null;

  const [approvalOpen, setApprovalOpen] = useState(initialState?.approvalOpen ?? false);

  // Modal state: null | { kind: 'add-task', phaseId? } | { kind: 'add-phase' } | { kind: 'add-agent' }
  const [modal, setModal] = useState(initialState?.modal ?? null);

  // Task 제안 모드 (S16 + S19) 페이로드. 가시성은 nav.mode === 'proposal'이 구동.
  const [proposal, setProposal] = useState(() =>
    initialState?.proposal === true ? buildDemoProposal() : (initialState?.proposal ?? null));
  // S17 Agent 편집 drawer 컨텍스트. { agentId, edits, inherited, usedIn, onApply } | null
  const [agentEditor, setAgentEditor] = useState(initialState?.agentEditor ?? null);

  // Runtime-added agents (per-project agent library). Keyed by project id.
  const [extraAgents, setExtraAgents] = useState({});

  // 대화 중심 셸(conversation.jsx) — 중앙 대화의 컨텍스트(선택 Task)와 우측 미니맵 열림 상태.
  // convTaskId === null → 기획 대화 / <taskId> → 그 Task의 에이전트 대화.
  const [convTaskId, setConvTaskId] = useState(null);
  const [minimapOpen, setMinimapOpen] = useState(true);

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  const totalApprovals = projects.reduce((sum, p) => sum + (p.approvals?.length || 0), 0);
  const totalSync = projects.reduce((sum, p) => sum + (p.syncWarning || 0), 0);

  const handleSelectProject = (id) => {
    setSelectedProjectId(id);
    setView('project');
    setProposal(null);
    setConvTaskId(null);   // 프로젝트 진입 시 기획 대화로
    setNav(n => ({ tab: n.tab === 'home' ? 'home' : 'flow', taskPath: [], mode: null }));
  };

  const updateProject = useCallback((id, updater) => {
    setProjects(prev => prev.map(p => p.id === id ? updater(p) : p));
  }, []);

  // ── 드릴다운 내비게이션 ──
  // Task 카드 클릭 → 그 Task 작업공간 진입. selectedTaskId 미러로 기존 reader/highlight 호환 유지.
  const drillTask = (taskId) => {
    setProposal(null);
    setNav({ tab: 'flow', taskPath: [taskId], mode: null });
    if (selectedProjectId) updateProject(selectedProjectId, p => ({ ...p, selectedTaskId: taskId }));
  };
  // 자식 Task 진입 → 빵부스러기 연장.
  const drillChild = (childId) => {
    setProposal(null);
    setNav(n => ({ ...n, taskPath: [...n.taskPath, childId], mode: null }));
    if (selectedProjectId) updateProject(selectedProjectId, p => ({ ...p, selectedTaskId: childId }));
  };
  // 빵부스러기 세그먼트/위로 이동 — 임의 nav로 점프.
  const navigateTo = (next) => {
    setProposal(null);
    setNav(next);
    const tid = next.taskPath?.length ? next.taskPath[next.taskPath.length - 1] : null;
    if (tid && selectedProjectId) updateProject(selectedProjectId, p => ({ ...p, selectedTaskId: tid }));
  };

  // S20 실행 콘솔 — Task 작업공간 안 하위 모드(전역 takeover 아님).
  const openConsole = (taskId) => {
    setProposal(null);
    setNav(n => ({ ...n, tab: 'flow', taskPath: n.taskPath.length ? n.taskPath : (taskId ? [taskId] : n.taskPath), mode: 'console' }));
  };
  const closeConsole = () => setNav(n => ({ ...n, mode: null }));

  const handleCreateProject = (data) => {
    const tpl = WS_DATA.TEMPLATES.find(t => t.id === data.template);
    const newProj = {
      id: 'p-new-' + Date.now(),
      name: data.name || '새 프로젝트',
      template: data.template,
      favorite: false,
      goal: data.goal || '',
      stage: '템플릿 적용됨',
      statusLabel: '진행 중',
      status: 'active',
      waiting: 0, syncWarning: 0,
      updated: '방금 전',
      folder: data.folder,
      phases: tpl.flow.map((title, i) => ({
        id: 'nph' + i,
        name: title,
        description: title,
        status: i === 0 ? 'active' : 'not_started',
        order: i + 1,
      })),
      tasks: tpl.flow.map((title, i) => ({
        id: 'nt' + i,
        title,
        status: i === 0 ? 'ready' : 'pending',
        phaseId: 'nph' + i,
        x: 80 + i * 260, y: i % 2 === 0 ? 80 : 260,
        agents: tpl.agents.slice(0, 1 + (i % 2)).map(a => {
          const found = Object.values(WS_DATA.AGENTS).find(ag => ag.name === a);
          return found?.id;
        }).filter(Boolean),
        objective: title,
        inputs: [], outputs: [], steps: [], approvals: 0,
      })),
      edges: tpl.flow.slice(0, -1).map((_, i) => ['nt'+i, 'nt'+(i+1)]),
      selectedTaskId: 'nt0',
      approvals: [],
      knowledge: { tree: [], selected: null, detail: {} },
    };
    setProjects(prev => [newProj, ...prev]);
    setSelectedProjectId(newProj.id);
    setView('project');
    setNav({ tab: 'home', taskPath: [], mode: null });
  };

  // ── Modal handlers ──

  // 'task-proposal' 은 모달이 아니라 제안 모드(S16+S19)로 진입한다.
  const openModal = (kind, extra) => {
    if (kind === 'task-proposal') { startProposal(extra?.phaseId); return; }
    setModal({ kind, ...(extra || {}) });
  };
  const closeModal = () => setModal(null);

  const handleTabChange = (t) => { setProposal(null); setNav({ tab: t, taskPath: [], mode: null }); };

  const handleCreateTask = (data) => {
    if (!selectedProject) return;
    const id = 'nt-' + Date.now();
    const maxX = selectedProject.tasks.length ? Math.max(...selectedProject.tasks.map(t => t.x || 0)) : 80;
    const newTask = {
      id, title: data.name, status: 'ready',
      phaseId: data.phaseId,
      x: maxX + 260, y: 80,
      agents: data.agentIds || [], objective: data.objective,
      inputs: [], outputs: [], steps: [], approvals: 0,
    };
    updateProject(selectedProject.id, p => ({
      ...p,
      tasks: [...p.tasks, newTask],
      selectedTaskId: id,
    }));
    setNav({ tab: 'flow', taskPath: [id], mode: null });
  };

  // ── Task 제안 모드 (S16 + S19) ──

  const startProposal = (phaseId) => {
    setProposal(buildDemoProposal(phaseId));
    setNav(n => ({ ...n, tab: n.taskPath.length ? n.tab : 'flow', mode: 'proposal' }));
    setView('project');
  };

  const confirmProposal = () => {
    if (!proposal || !selectedProject) return;
    const phaseId = proposal.phaseId;
    const base = Date.now();
    const newTasks = proposal.tasks.filter(t => !t.excluded).map((t, i) => ({
      id: 'pt-' + base + '-' + i,
      title: t.name, status: 'ready', phaseId,
      x: 80 + i * 260, y: 80,
      agents: t.agents.map(a => a.agentId),
      agentMeta: Object.fromEntries(t.agents.map(a => [a.agentId, { source: 'proposal', inherited: false, edits: a.edits }])),
      objective: t.objective || '',
      inputs: [], outputs: [], steps: [], approvals: 0,
    }));
    updateProject(selectedProject.id, p => ({
      ...p,
      tasks: [...p.tasks.filter(t => t.id !== proposal.containerId), ...newTasks],
      selectedTaskId: newTasks[0]?.id || p.selectedTaskId,
    }));
    setProposal(null);
    setNav(n => ({ ...n, mode: null }));
  };

  const rejectProposal = () => { setProposal(null); setNav(n => ({ ...n, mode: null })); };

  const rePropose = () => setProposal(p => ({
    ...p,
    tasks: JSON.parse(JSON.stringify(WS_DATA.PROPOSAL_DEMO.tasks)),
    usedScript: [], highlightId: null,
    messages: [...p.messages, { role: 'system', text: '제안을 다시 구성했어요. 다시 검토해 주세요.' }],
  }));

  // ── 대화 셸 인라인 액션 (conversation.jsx) ──
  // 기획 대화의 인라인 제안 카드 "확정" — PROPOSAL_DEMO를 정식 Task로 승격하고 placeholder(tP) 제거.
  const confirmInlineProposal = () => {
    if (!selectedProject) return;
    const demo = WS_DATA.PROPOSAL_DEMO;
    const base = Date.now();
    const newTasks = demo.tasks.filter(t => !t.excluded).map((t, i) => ({
      id: 'pt-' + base + '-' + i,
      title: t.name, status: 'ready', phaseId: demo.phaseId,
      x: 80 + i * 260, y: 440,
      agents: t.agents.map(a => a.agentId),
      agentMeta: Object.fromEntries(t.agents.map(a => [a.agentId, { source: 'proposal', inherited: false, edits: a.edits }])),
      objective: t.objective || '',
      inputs: [], outputs: [], steps: [], approvals: 0,
    }));
    updateProject(selectedProject.id, p => ({
      ...p,
      tasks: [...p.tasks.filter(t => t.id !== demo.containerId), ...newTasks],
    }));
  };

  // Task 대화의 결과 카드 "확정" — Task를 completed로, result.state를 confirmed로.
  const confirmInlineResult = (taskId) => {
    if (!selectedProject) return;
    updateProject(selectedProject.id, p => ({
      ...p,
      tasks: p.tasks.map(t => t.id === taskId
        ? { ...t, status: 'completed', result: { ...(t.result || buildResultFor(t)), state: 'confirmed' } }
        : t),
    }));
  };

  // ── S17 Agent 편집 drawer 진입 ──

  const openProposalAgentEditor = (taskId, inst) => setAgentEditor({
    agentId: inst.agentId, edits: inst.edits, inherited: false, usedIn: [],
    onApply: (edits) => setProposal(p => ({
      ...p, tasks: p.tasks.map(t => t.id === taskId
        ? { ...t, agents: t.agents.map(a => a.agentId === inst.agentId ? { ...a, edits } : a) } : t),
    })),
  });

  const openTaskAgentEditor = (taskId, agentId, meta) => setAgentEditor({
    agentId, edits: meta.edits, inherited: meta.inherited, usedIn: meta.usedIn || [],
    onApply: (edits, inherited) => updateProject(selectedProject.id, p => ({
      ...p, tasks: p.tasks.map(t => t.id === taskId
        ? { ...t, agentMeta: { ...(t.agentMeta || {}), [agentId]: { source: t.agentMeta?.[agentId]?.source || 'user', inherited, edits } } } : t),
    })),
  });

  const handleCreatePhase = (data) => {
    if (!selectedProject) return;
    const id = 'nph-' + Date.now();
    updateProject(selectedProject.id, p => {
      const phases = [...(p.phases || [])].sort((a, b) => a.order - b.order);
      const newPhase = { id, name: data.name, description: data.description || '', status: 'not_started', order: 0 };
      const idx = data.position === 'start' ? 0 : phases.length;
      phases.splice(idx, 0, newPhase);
      return { ...p, phases: phases.map((ph, i) => ({ ...ph, order: i + 1 })) };
    });
  };

  const handleCompletePhase = (phaseId) => {
    if (!selectedProject) return;
    updateProject(selectedProject.id, p => ({
      ...p,
      phases: (p.phases || []).map(ph => ph.id === phaseId ? { ...ph, status: 'done' } : ph),
    }));
  };

  const handleDeletePhase = (phaseId) => {
    if (!selectedProject) return;
    updateProject(selectedProject.id, p => ({
      ...p,
      phases: (p.phases || []).filter(ph => ph.id !== phaseId),
      tasks: p.tasks.filter(t => t.phaseId !== phaseId),
    }));
  };

  const handleCreateAgent = (data) => {
    if (!selectedProject) return;
    const id = 'agent-' + Date.now();
    const newAgent = {
      id,
      name: data.name,
      role: data.role,
      color: data.color,
      tone: data.tone,
      capabilities: data.capabilities,
      custom: true,
    };
    // Register globally so getAgent() finds it.
    WS_DATA.AGENTS[id] = newAgent;
    setExtraAgents(prev => ({
      ...prev,
      [selectedProject.id]: [...(prev[selectedProject.id] || []), id],
    }));
    // Auto-assign to currently selected task so user sees the result.
    updateProject(selectedProject.id, p => ({
      ...p,
      tasks: p.tasks.map(t => t.id === p.selectedTaskId
        ? { ...t, agents: [...(t.agents || []), id] }
        : t),
    }));
  };

  // 대화 중심 셸은 라이브 앱(initialState 없음)에서만. 스크린 카탈로그(initialState)는 기존 ProjectView 유지.
  const useConvShell = view === 'project' && !!selectedProject && !initialState;

  return (
    <div className="app">
      <TopBar approvalCount={totalApprovals}
              syncWarnings={totalSync}
              onApprovalClick={() => setApprovalOpen(true)} />
      <div className={`shell${useConvShell ? ' shell--conversation' : ''}${useConvShell && !minimapOpen ? ' is-minimap-collapsed' : ''}`}>
        <Sidebar projects={projects}
                 selectedId={selectedProjectId}
                 view={view}
                 onSelect={handleSelectProject}
                 onNew={() => setView('create')} />

        {view === 'home' && (
          <WorkspaceHome
            projects={projects}
            onSelect={handleSelectProject}
            onNew={() => setView('create')}
            onApprovalClick={() => setApprovalOpen(true)} />
        )}

        {view === 'create' && (
          <ProjectCreate
            onCancel={() => setView(selectedProjectId ? 'project' : 'home')}
            onCreate={handleCreateProject} />
        )}

        {view === 'project' && selectedProject && (useConvShell ? (
          <>
            <ConversationView
              project={selectedProject}
              activeTaskId={convTaskId}
              onSelectTask={setConvTaskId}
              onClearTask={() => setConvTaskId(null)}
              onConfirmProposal={confirmInlineProposal}
              onConfirmResult={confirmInlineResult}
              minimapOpen={minimapOpen}
              onToggleMinimap={() => setMinimapOpen(o => !o)} />
            <PhaseTaskMinimap
              project={selectedProject}
              activeTaskId={convTaskId}
              onSelectTask={setConvTaskId}
              onClearTask={() => setConvTaskId(null)}
              onToggle={() => setMinimapOpen(o => !o)} />
          </>
        ) : (
          <ProjectView
            project={selectedProject}
            extraAgentIds={extraAgents[selectedProject.id] || []}
            nav={nav}
            currentTaskId={currentTaskId}
            onNavigate={navigateTo}
            onTabChange={handleTabChange}
            onDrillTask={drillTask}
            onDrillChild={drillChild}
            tweaks={tweaks}
            openModal={openModal}
            onCompletePhase={handleCompletePhase}
            onDeletePhase={handleDeletePhase}
            proposal={proposal}
            setProposal={setProposal}
            onConfirmProposal={confirmProposal}
            onRejectProposal={rejectProposal}
            onRePropose={rePropose}
            onEditProposalAgent={openProposalAgentEditor}
            onEditTaskAgent={openTaskAgentEditor}
            onOpenConsole={openConsole}
            onCloseConsole={closeConsole}
            onOpenApprovals={() => setApprovalOpen(true)}
            onResolveApproval={(apprId) => updateProject(selectedProject.id, p => ({ ...p, approvals: p.approvals.filter(a => a.id !== apprId), waiting: Math.max(0, p.waiting - 1) }))}
            initialRightTab={initialState?.rightTab}
            updateProject={(updater) => updateProject(selectedProject.id, updater)} />
        ))}
      </div>

      <ApprovalDrawer
        open={approvalOpen}
        onClose={() => setApprovalOpen(false)}
        projects={projects}
        onResolve={(projId, apprId) => {
          updateProject(projId, p => ({ ...p, approvals: p.approvals.filter(a => a.id !== apprId), waiting: Math.max(0, p.waiting - 1) }));
        }} />

      {selectedProject && (
        <>
          <AddTaskModal
            open={modal?.kind === 'add-task'}
            onClose={closeModal}
            project={selectedProject}
            prefillPhaseId={modal?.phaseId}
            embedded={embedded}
            onCreate={handleCreateTask} />
          <AddPhaseModal
            open={modal?.kind === 'add-phase'}
            onClose={closeModal}
            project={selectedProject}
            embedded={embedded}
            onCreate={handleCreatePhase} />
          <AddAgentModal
            open={modal?.kind === 'add-agent'}
            onClose={closeModal}
            project={selectedProject}
            embedded={embedded}
            onCreate={handleCreateAgent} />
          <AgentEditor
            open={!!agentEditor}
            ctx={agentEditor}
            onClose={() => setAgentEditor(null)}
            onApply={(edits, inherited) => agentEditor?.onApply?.(edits, inherited)} />
        </>
      )}
      {!embedded && (
      <TweaksPanel title="Tweaks">
        <TweakSection title="캔버스">
          <TweakRadio
            label="노드 밀도"
            value={tweaks.nodeDensity}
            onChange={(v) => setTweak('nodeDensity', v)}
            options={[
              { value: 'comfortable', label: 'Comfortable' },
              { value: 'compact', label: 'Compact' },
            ]} />
        </TweakSection>
        <TweakSection title="Project Home">
          <TweakRadio
            label="레이아웃"
            value={tweaks.homeLayout}
            onChange={(v) => setTweak('homeLayout', v)}
            options={[
              { value: 'summary', label: '요약 카드' },
              { value: 'preview', label: '캔버스 preview' },
            ]} />
        </TweakSection>
      </TweaksPanel>
      )}
    </div>
  );
}

window.App = App;
window.TYPE_META = TYPE_META;
window.STATUS_META = STATUS_META;
window.StatusPill = StatusPill;
window.TypePill = TypePill;
window.AgentChip = AgentChip;
window.getAgent = getAgent;
window.hasEdits = hasEdits;
window.editSummary = editSummary;
