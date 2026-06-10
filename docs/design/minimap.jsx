// 우측 미니맵 — 프로젝트별로 다른 스타일을 적용해 비교한다.
// 래퍼 PhaseTaskMinimap이 project.minimapStyle(+헤더 토글)에 따라 4종 렌더러를 위임한다:
//   dag(베이스라인, 위치기반 SVG) · timeline(S1) · cards(S2) · rail(S3)
//
// 모든 새 스타일(S1/S2/S3)이 공통 내장하는 정보구조:
//   ① 브레드크럼 Project ▸ Phase ▸ Task  ② Phase 목록 + 진행도, 현재 Phase만 펼침(포커스)
//   ③ 병렬 표현 — Task: 실행중 뚜렷/예정 흐림/완료 체크/제안 고스트, 병렬 Agent는 배경색 그룹
//
// 동작 계약: Task 클릭 → onSelectTask(id) / Phase·brc·ghost 클릭 → onClearTask()
// 전역 충돌 회피: 고유 별칭 mm* 사용(app.jsx useState…, conversation.jsx cv…, project-view.jsx useSt…).

const { useState: mmState, useMemo: mmMemo, useRef: mmRef, useEffect: mmEffect } = React;

// ─────────────── 공통 헬퍼 ───────────────
function mmGlyphCls(status) { return (STATUS_META[status] || {}).cls || 'pending'; }
function mmPhaseCls(status) {
  return status === 'done' ? 'completed' : status === 'active' ? 'running' : status === 'in_review' ? 'waiting' : 'pending';
}
function mmAgentStatus(task, aid) {
  const s = (task.steps || []).filter(x => x.agent === aid);
  if (s.some(x => x.status === 'running')) return 'running';
  if (s.length && s.every(x => x.status === 'completed')) return 'done';
  if (['completed', 'done'].includes(task.status)) return 'done';
  return 'upcoming';
}
function mmAgentGroups(task) {
  const src = task.agentGroups || (task.agents || []).map(a => [a]);
  return src.map(g => {
    const agents = g.map(aid => ({ agent: getAgent(aid), status: mmAgentStatus(task, aid) })).filter(x => x.agent);
    const gs = agents.some(a => a.status === 'running') ? 'running'
      : (agents.length && agents.every(a => a.status === 'done') ? 'done' : 'upcoming');
    return { parallel: agents.length > 1, agents, groupStatus: gs };
  }).filter(g => g.agents.length);
}

// 컨텍스트 인지형 view-model — S1/S2/S3 공통 소비.
function buildMinimapVM(project, activeTaskId) {
  const phases = [...(project.phases || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
  const tasks = project.tasks || [];
  const childrenOf = id => tasks.filter(t => t.parentId === id);
  const top = pid => tasks.filter(t => t.phaseId === pid && !t.parentId && t.status !== 'proposal_pending');
  const ghosts = pid => tasks.filter(t => t.phaseId === pid && !t.parentId && t.status === 'proposal_pending');
  const activeTask = activeTaskId ? tasks.find(t => t.id === activeTaskId) : null;
  const curPhaseId = activeTask ? activeTask.phaseId : ((phases.find(p => p.status === 'active') || phases[0] || {}).id);
  // Task 미선택(기획 대화)이어도 현재 Phase의 실행 중 Task를 자동 포커스 → Agent 병렬 그룹이 바로 보임.
  const runningInPhase = tasks.find(t => t.phaseId === curPhaseId && !t.parentId && t.status === 'running');
  const focusId = activeTaskId || (runningInPhase ? runningInPhase.id : null);
  const emph = t => t.status === 'running' ? 'running'
    : (['completed', 'done'].includes(t.status) ? 'done'
      : (t.status === 'proposal_pending' ? 'proposal' : 'upcoming'));
  const taskVM = t => ({
    task: t, cls: mmGlyphCls(t.status), emphasis: emph(t),
    isSelected: t.id === activeTaskId,   // 링 = 대화 열린 Task(선택)
    isFocus: t.id === focusId,           // 에이전트 상세 확장 = 현재 작업(선택 또는 실행 중)
    children: childrenOf(t.id).map(taskVM),
    agentGroups: mmAgentGroups(t),
    result: t.result || null,
    hasResult: !!(t.result || ['completed', 'waiting_approval'].includes(t.status)),
  });
  const phaseRows = phases.map(ph => {
    const all = tasks.filter(t => t.phaseId === ph.id && !t.parentId && t.status !== 'proposal_pending');
    const done = all.filter(t => ['completed', 'done'].includes(t.status)).length;
    return {
      phase: ph, phaseCls: mmPhaseCls(ph.status), expanded: ph.id === curPhaseId,
      progress: { done, total: all.length },
      tasks: [...top(ph.id), ...ghosts(ph.id)].map(taskVM),
    };
  });
  return {
    breadcrumb: { project: project.name, phase: phases.find(p => p.id === curPhaseId) || null, task: activeTask },
    phases: phaseRows,
  };
}

// ─────────────── 공통 하위 컴포넌트 ───────────────
function MinimapBreadcrumb({ bc, onClearTask }) {
  return (
    <div className="mm-bc">
      <button className="mm-bc__crumb" onClick={onClearTask}>{bc.project}</button>
      {bc.phase && <><span className="mm-bc__sep">▸</span>
        <button className="mm-bc__crumb" onClick={onClearTask}>{bc.phase.name}</button></>}
      {bc.task && <><span className="mm-bc__sep">▸</span>
        <span className="mm-bc__crumb mm-bc__crumb--cur">{bc.task.title}</span></>}
    </div>
  );
}
function MmProgress({ progress }) {
  return <span className="mm-progress">{progress.done}/{progress.total}</span>;
}
// Task 상태 글리프 단일 소스: 완료=초록 원+흰 체크, 실행=파란 원+pulse, 그 외=hollow/dashed 원.
function MmGlyph({ cls, running }) {
  if (cls === 'completed') return <span className="mglyph mglyph--completed"><Icon name="Check" size={9} /></span>;
  return <span className={`mglyph mglyph--${cls}${running ? ' is-pulse' : ''}`} />;
}
// 에이전트 동작 상태 → 상태색(Task 글리프 색 정책과 동일).
function mmStatusColor(s) {
  return s === 'running' ? 'var(--status-running)' : s === 'done' ? 'var(--status-completed)' : 'var(--color-label-assistive)';
}
// 비포커스/compact: 점은 유지하되 에이전트 식별색이 아니라 '동작 상태색'으로.
function MmDots({ task }) {
  return (
    <span className="mm-dots">
      {(task.agents || []).slice(0, 3).map(aId => {
        const a = getAgent(aId);
        return a ? <span key={aId} className="mini-dot" style={{ background: mmStatusColor(mmAgentStatus(task, aId)) }} /> : null;
      })}
    </span>
  );
}
// 포커스(확장) 뷰: 상태는 Task와 동일한 글리프, 에이전트 식별색은 '이름'에만.
function MmAgentMini({ a }) {
  const cls = a.status === 'done' ? 'completed' : a.status === 'running' ? 'running' : 'pending';
  return (
    <span className="mm-agent">
      <MmGlyph cls={cls} running={a.status === 'running'} />
      <span className="mm-agent__name" style={{ color: `var(--accent-${a.agent.color}, var(--color-label-strong))` }}>{a.agent.name}</span>
    </span>
  );
}
function MmAgentGroups({ groups }) {
  if (!groups.length) return null;
  return (
    <div className="mm-agents">
      {groups.map((g, i) => g.parallel ? (
        <div key={i} className="mm-agroup">
          {g.agents.map(a => <MmAgentMini key={a.agent.id} a={a} />)}
          <span className="mm-agroup__tag">병렬</span>
        </div>
      ) : g.agents.map(a => <MmAgentMini key={a.agent.id} a={a} />))}
    </div>
  );
}
function MmResultChip({ tv }) {
  if (!tv.hasResult) return null;
  const confirmed = tv.result && tv.result.state === 'confirmed';
  return (
    <div className={`mm-result${confirmed ? ' is-done' : ''}`}>
      <Icon name="Layers" size={11} /> Result · {confirmed ? '확정' : (tv.task.status === 'waiting_approval' ? '확인 대기' : '구성 중')}
    </div>
  );
}
// proposal 노드는 기획 대화로, 그 외 Task는 해당 Task 대화로.
function mmPick(tv, onSelectTask, onClearTask) {
  if (tv.task.status === 'proposal_pending') onClearTask(); else onSelectTask(tv.task.id);
}

// ─────────────── S1: 포커스 타임라인 ───────────────
function MinimapTimeline({ vm, onSelectTask, onClearTask, onTogglePhase }) {
  return (
    <div className="mm-tl">
      <MinimapBreadcrumb bc={vm.breadcrumb} onClearTask={onClearTask} />
      {vm.phases.map(pr => (
        <div key={pr.phase.id} className={`mm-tl__phase${pr.expanded ? ' is-open' : ''}`}>
          <div className="mm-tl__phase-row" onClick={() => onTogglePhase(pr.phase.id)}>
            <Icon name={pr.expanded ? 'ChevronDown' : 'ChevronRight'} size={12} className="mm-chev" />
            <span className={`mglyph mglyph--phase mglyph--phase-${pr.phaseCls}`} />
            <span className="mm-tl__phase-name">{pr.phase.name}</span>
            <MmProgress progress={pr.progress} />
          </div>
          {pr.expanded && (
            <div className="mm-tl__tasks">
              {pr.tasks.map(tv => <MmTimelineTask key={tv.task.id} tv={tv} onSelectTask={onSelectTask} onClearTask={onClearTask} />)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
function MmTimelineTask({ tv, onSelectTask, onClearTask, depth = 0 }) {
  return (
    <>
      <div className={`mm-tl__task is-${tv.emphasis}${tv.isSelected ? ' is-selected' : ''}`}
           style={{ paddingLeft: 8 + depth * 16 }}
           onClick={() => mmPick(tv, onSelectTask, onClearTask)}>
        <MmGlyph cls={tv.cls} running={tv.emphasis === 'running'} />
        <span className="mm-tl__task-name">{tv.task.title}</span>
        <MmDots task={tv.task} />
      </div>
      {tv.isFocus && (tv.agentGroups.length > 0 || tv.hasResult) && (
        <div className="mm-tl__detail" style={{ marginLeft: 8 + depth * 16 }}>
          <MmAgentGroups groups={tv.agentGroups} />
          <MmResultChip tv={tv} />
        </div>
      )}
      {tv.children.map(c => <MmTimelineTask key={c.task.id} tv={c} onSelectTask={onSelectTask} onClearTask={onClearTask} depth={depth + 1} />)}
    </>
  );
}

// ─────────────── S2: 컨텍스트 카드 스택 ───────────────
function MinimapCards({ vm, onSelectTask, onClearTask, onTogglePhase }) {
  return (
    <div className="mm-cards">
      <MinimapBreadcrumb bc={vm.breadcrumb} onClearTask={onClearTask} />
      {vm.phases.map(pr => (
        <div key={pr.phase.id} className="mm-cards__phase">
          <div className="mm-cards__phase-head" onClick={() => onTogglePhase(pr.phase.id)}>
            <Icon name={pr.expanded ? 'ChevronDown' : 'ChevronRight'} size={13} />
            <span className={`mglyph mglyph--phase mglyph--phase-${pr.phaseCls}`} />
            <span className="mm-cards__phase-name">{pr.phase.name}</span>
            <MmProgress progress={pr.progress} />
          </div>
          {pr.expanded && (
            <div className="mm-cards__grid">
              {pr.tasks.map(tv => <MmTaskCard key={tv.task.id} tv={tv} onSelectTask={onSelectTask} onClearTask={onClearTask} />)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
function MmTaskCard({ tv, onSelectTask, onClearTask }) {
  return (
    <div className={`mm-card is-${tv.emphasis}${tv.isSelected ? ' is-selected' : ''}`}
         onClick={() => mmPick(tv, onSelectTask, onClearTask)}>
      <div className="mm-card__head">
        <MmGlyph cls={tv.cls} running={tv.emphasis === 'running'} />
        <span className="mm-card__title">{tv.task.title}</span>
      </div>
      {tv.isFocus ? (
        <>
          <MmAgentGroups groups={tv.agentGroups} />
          <MmResultChip tv={tv} />
        </>
      ) : <MmDots task={tv.task} />}
    </div>
  );
}

// ─────────────── S3: 레일 + 병렬 레인 ───────────────
function MinimapRail({ vm, onSelectTask, onClearTask, onTogglePhase }) {
  return (
    <div className="mm-rail">
      <MinimapBreadcrumb bc={vm.breadcrumb} onClearTask={onClearTask} />
      {vm.phases.map(pr => {
        const doing = pr.tasks.filter(t => t.emphasis === 'running' || t.emphasis === 'done');
        const planned = pr.tasks.filter(t => t.emphasis === 'upcoming' || t.emphasis === 'proposal');
        return (
          <div key={pr.phase.id} className={`mm-rail__phase${pr.expanded ? ' is-open' : ''}`}>
            <span className={`mm-rail__bar is-${pr.phaseCls}`} />
            <div className="mm-rail__content">
              <div className="mm-rail__phase-head" onClick={() => onTogglePhase(pr.phase.id)}>
                <Icon name={pr.expanded ? 'ChevronDown' : 'ChevronRight'} size={12} className="mm-chev" />
                <span className="mm-rail__phase-name">{pr.phase.name}</span>
                <MmProgress progress={pr.progress} />
              </div>
              {pr.expanded && (
                <div className="mm-rail__lanes">
                  <div className="mm-rail__lane">
                    <div className="mm-rail__lane-head">진행 · 완료</div>
                    {doing.length ? doing.map(tv => <MmTaskCard key={tv.task.id} tv={tv} onSelectTask={onSelectTask} onClearTask={onClearTask} />)
                      : <div className="mm-rail__empty">—</div>}
                  </div>
                  <div className="mm-rail__lane mm-rail__lane--planned">
                    <div className="mm-rail__lane-head">예정 · 병렬</div>
                    {planned.length ? planned.map(tv => <MmTaskCard key={tv.task.id} tv={tv} onSelectTask={onSelectTask} onClearTask={onClearTask} />)
                      : <div className="mm-rail__empty">—</div>}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────── dag(베이스라인) — 위치기반 SVG ───────────────
const MM_ROW_H = 46, MM_PAD_TOP = 18, MM_SPINE_X = 20, MM_LANE_W = 22;

function buildMinimapModel(project) {
  const phases = [...(project.phases || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
  const tasks = project.tasks || [];
  const edges = project.edges || [];
  const childrenOf = tid => tasks.filter(t => t.parentId === tid);
  const topByPhase = pid => tasks.filter(t => t.phaseId === pid && !t.parentId && t.status !== 'proposal_pending');
  const ghostByPhase = pid => tasks.filter(t => t.phaseId === pid && !t.parentId && t.status === 'proposal_pending');
  const rows = [], nodeById = {};
  const push = n => {
    n.row = rows.length;
    n.y = MM_PAD_TOP + n.row * MM_ROW_H + MM_ROW_H / 2;
    n.x = MM_SPINE_X + n.lane * MM_LANE_W;
    rows.push(n); nodeById[n.key] = n;
  };
  phases.forEach(ph => {
    push({ key: 'phase:' + ph.id, type: 'phase', ref: ph, lane: 0, phaseId: ph.id });
    const emit = (t, lane) => { push({ key: t.id, type: 'task', ref: t, lane, phaseId: ph.id }); childrenOf(t.id).forEach(c => emit(c, Math.min(lane + 1, 3))); };
    topByPhase(ph.id).forEach(t => emit(t, 1));
    ghostByPhase(ph.id).forEach(t => emit(t, 1));
  });
  const edgeList = [];
  const phaseNodes = rows.filter(n => n.type === 'phase');
  for (let i = 0; i < phaseNodes.length - 1; i++) edgeList.push({ kind: 'spine', from: phaseNodes[i], to: phaseNodes[i + 1] });
  rows.filter(n => n.type === 'task').forEach(n => {
    const t = n.ref;
    if (t.parentId && nodeById[t.parentId]) { edgeList.push({ kind: 'child', from: nodeById[t.parentId], to: n }); return; }
    const preds = edges.filter(([, b]) => b === t.id).map(([a]) => a).map(id => nodeById[id]).filter(p => p && p.type === 'task' && p.ref.phaseId === t.phaseId);
    if (preds.length) preds.forEach(p => edgeList.push({ kind: preds.length > 1 ? 'merge' : 'branch', from: p, to: n }));
    else { const ph = nodeById['phase:' + t.phaseId]; if (ph) edgeList.push({ kind: 'branch', from: ph, to: n }); }
  });
  return { rows, edges: edgeList, height: MM_PAD_TOP * 2 + rows.length * MM_ROW_H };
}
function mmEdgePath(e) {
  const { x: fx, y: fy } = e.from, { x: tx, y: ty } = e.to;
  if (e.kind === 'spine') return `M${fx},${fy} L${tx},${ty}`;
  const my = (fy + ty) / 2;
  return `M${fx},${fy} C${fx},${my} ${tx},${my} ${tx},${ty}`;
}
function mmEdgeStroke(e) {
  if (e.to.type === 'task' && e.to.ref.status === 'proposal_pending') return { stroke: 'var(--accent-novel)', width: 1.5, dash: '3 3', opacity: 0.6 };
  if (e.kind === 'spine') return { stroke: 'var(--color-label-assistive)', width: 2, opacity: 0.9 };
  if (e.kind === 'child') return { stroke: 'rgba(112,115,124,0.28)', width: 1.5, opacity: 1 };
  if (e.kind === 'merge') return { stroke: 'var(--color-primary-normal)', width: 1.5, opacity: 0.5 };
  return { stroke: 'rgba(112,115,124,0.4)', width: 1.5, opacity: 1 };
}
function MinimapDag({ project, activeTaskId, onSelectTask, onClearTask }) {
  const model = mmMemo(() => buildMinimapModel(project), [project.phases, project.tasks, project.edges]);
  const handleClick = n => {
    if (n.type === 'phase' || n.ref.status === 'proposal_pending') onClearTask();
    else onSelectTask(n.ref.id);
  };
  return (
    <>
      <div className="minimap__canvas" style={{ height: model.height }}>
        <svg className="minimap__edges" width="100%" height={model.height}>
          {model.edges.map((e, i) => {
            const s = mmEdgeStroke(e);
            return <path key={i} d={mmEdgePath(e)} fill="none" stroke={s.stroke} strokeWidth={s.width} strokeDasharray={s.dash || 'none'} opacity={s.opacity} />;
          })}
        </svg>
        {model.rows.map(n => {
          if (n.type === 'phase') {
            const pcls = mmPhaseCls(n.ref.status);
            return (
              <div key={n.key} className="mnode mnode--phase" style={{ top: n.y - MM_ROW_H / 2, left: n.x - 8 }} onClick={() => handleClick(n)}>
                <span className={`mglyph mglyph--phase mglyph--phase-${pcls}`} />
                <span className="mnode__body"><span className="mnode__label mnode__label--phase">{n.ref.name}</span><StatusPill status={n.ref.status} /></span>
              </div>
            );
          }
          const t = n.ref, cls = mmGlyphCls(t.status), selected = t.id === activeTaskId;
          return (
            <div key={n.key} className={`mnode mnode--task${selected ? ' is-selected' : ''}`} style={{ top: n.y - MM_ROW_H / 2, left: n.x - 7 }} onClick={() => handleClick(n)} title={t.objective || t.title}>
              <MmGlyph cls={cls} running={t.status === 'running'} />
              <span className="mnode__body"><span className="mnode__label">{t.title}</span><MmDots task={t} /></span>
            </div>
          );
        })}
      </div>
      <div className="minimap__legend">
        <span className="minimap__leg"><span className="mglyph mglyph--phase" /> Phase</span>
        <span className="minimap__leg"><MmGlyph cls="completed" /> 완료</span>
        <span className="minimap__leg"><span className="mglyph mglyph--running" /> 실행</span>
        <span className="minimap__leg"><span className="mglyph mglyph--pending" /> 대기</span>
        <span className="minimap__leg"><span className="mglyph mglyph--proposal" /> 제안</span>
      </div>
    </>
  );
}

// ─────────────── 래퍼: 스타일 선택 + 토글 ───────────────
const MM_STYLES = {
  dag:      { label: 'DAG',     render: MinimapDag },
  timeline: { label: '타임라인', render: MinimapTimeline },
  cards:    { label: '카드',    render: MinimapCards },
  rail:     { label: '레일',    render: MinimapRail },
};
const MM_ORDER = ['dag', 'timeline', 'cards', 'rail'];

function PhaseTaskMinimap({ project, activeTaskId, onSelectTask, onClearTask, onToggle }) {
  const [style, setStyle] = mmState(project.minimapStyle || 'dag');
  mmEffect(() => { setStyle(project.minimapStyle || 'dag'); }, [project.id]);  // 프로젝트 전환 시 기본값으로 리셋

  const scrollRef = mmRef(null);
  const ghostKey = (project.tasks || []).filter(t => t.status === 'proposal_pending').map(t => t.id).join(',');
  mmEffect(() => { const el = scrollRef.current; if (el && ghostKey) el.scrollTop = el.scrollHeight; }, [ghostKey, style]);

  const vm = mmMemo(() => buildMinimapVM(project, activeTaskId), [project.tasks, project.phases, activeTaskId, project.id]);

  // Phase 펼침/접기 — 기본은 VM(현재 Phase만 펼침), 사용자가 헤더를 누르면 override.
  const [phaseOverride, setPhaseOverride] = mmState({});
  mmEffect(() => { setPhaseOverride({}); }, [project.id]);  // 프로젝트 전환 시 펼침 상태 초기화
  const vmR = { ...vm, phases: vm.phases.map(pr => ({ ...pr, expanded: pr.phase.id in phaseOverride ? phaseOverride[pr.phase.id] : pr.expanded })) };
  const onTogglePhase = (pid) => {
    const cur = vmR.phases.find(p => p.phase.id === pid);
    setPhaseOverride(o => ({ ...o, [pid]: !(cur && cur.expanded) }));
  };

  const Render = (MM_STYLES[style] || MM_STYLES.dag).render;

  return (
    <aside className="minimap">
      <div className="minimap__head">
        <span className="minimap__title"><Icon name="GitBranch" size={14} /> 구조</span>
        <div className="mm-switch">
          {MM_ORDER.map(s => (
            <button key={s} className={`mm-switch__btn${style === s ? ' is-on' : ''}`} onClick={() => setStyle(s)}>
              {MM_STYLES[s].label}
            </button>
          ))}
        </div>
        <button className="minimap__toggle" title="그래프 접기" onClick={onToggle}><Icon name="ChevronRight" size={15} /></button>
      </div>
      <div className="minimap__scroll" ref={scrollRef}>
        <Render vm={vmR} project={project} activeTaskId={activeTaskId} onSelectTask={onSelectTask} onClearTask={onClearTask} onTogglePhase={onTogglePhase} />
      </div>
    </aside>
  );
}

Object.assign(window, { PhaseTaskMinimap, buildMinimapVM, buildMinimapModel });
