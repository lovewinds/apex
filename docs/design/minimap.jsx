// 우측 미니맵 — 단일 통합 뷰(레일 기반).
// 래퍼 PhaseTaskMinimap이 좌측 레일(Phase 상태색 바) + Phase 목록을 렌더한다.
//
// 정보구조:
//   ① 브레드크럼 Project ▸ Phase ▸ Task
//   ② Phase: 상태색 레일 바 + 이름 + 진행도 + 마지막 활동 롤업 시간. 현재 Phase만 펼침(포커스).
//   ③ Task: 펼치기 전 1행(글리프·제목·Agent dot 우측·상대시간). 포커스 Task만 펼쳐 병렬 Agent 그룹 + Result.
//   ④ 상대시간(어제·2분 전): Phase=롤업, Task=완료/업데이트. 예정·제안 Task는 생략.
//
// 동작 계약: Task 클릭 → onSelectTask(id) / Phase·brc·ghost 클릭 → onClearTask()
// 전역 충돌 회피: 고유 별칭 mm* 사용(app.jsx useState…, conversation.jsx cv…, project-view.jsx useSt…).

const { useState: mmState, useMemo: mmMemo, useRef: mmRef, useEffect: mmEffect } = React;

// ─────────────── 공통 헬퍼 ───────────────
// Task 선두 글리프 = Result 상태 기준(확정/구성중/확인대기) + 예정/제안.
function mmResultGlyphCls(t) {
  if (t.status === 'completed' || (t.result && t.result.state === 'confirmed')) return 'confirmed';
  if (t.status === 'waiting_approval') return 'awaiting';
  if (t.status === 'running')          return 'composing';
  if (t.status === 'proposal_pending') return 'proposal';
  return 'pending';
}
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

// 컨텍스트 인지형 view-model — 통합 렌더러가 소비.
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
    task: t, cls: mmResultGlyphCls(t), emphasis: emph(t),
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
// Task 상태 글리프 단일 소스: 확정=초록 원+흰 체크, 확인대기=주황 점선 원+체크, 구성중=파랑 반채움+pulse, 그 외=hollow/dashed 원.
function MmGlyph({ cls, running }) {
  if (cls === 'confirmed' || cls === 'completed') return <span className="mglyph mglyph--completed"><Icon name="Check" size={9} /></span>;
  if (cls === 'awaiting') return <span className="mglyph mglyph--awaiting"><Icon name="Check" size={8} /></span>;
  const pulse = running || cls === 'composing';
  return <span className={`mglyph mglyph--${cls}${pulse ? ' is-pulse' : ''}`} />;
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
// 완료/최근 업데이트 상대시간 — 흐린 색. 없으면(예정·제안 Task) 렌더하지 않음.
function MmTime({ when }) {
  return when ? <span className="mm-time">{when}</span> : null;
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
  const awaiting = !confirmed && tv.task.status === 'waiting_approval';
  return (
    <div className={`mm-result${confirmed ? ' is-done' : awaiting ? ' is-awaiting' : ''}`}>
      <Icon name="Layers" size={11} /> Result · {confirmed ? '확정' : (awaiting ? '확인 대기' : '구성 중')}
    </div>
  );
}
// proposal 노드는 기획 대화로, 그 외 Task는 해당 Task 대화로.
function mmPick(tv, onSelectTask, onClearTask) {
  if (tv.task.status === 'proposal_pending') onClearTask(); else onSelectTask(tv.task.id);
}

// ─────────────── Task 카드: 펼치기 전 1행, 포커스 시 본문 확장 ───────────────
function MmTaskCard({ tv, onSelectTask, onClearTask }) {
  const showBody = tv.isFocus && (tv.agentGroups.length > 0 || tv.hasResult);
  return (
    <div className={`mm-card is-${tv.emphasis}${tv.isSelected ? ' is-selected' : ''}${tv.isFocus ? ' is-focus' : ''}`}
         onClick={() => mmPick(tv, onSelectTask, onClearTask)}>
      <div className="mm-card__head">
        <MmGlyph cls={tv.cls} running={tv.emphasis === 'running'} />
        <span className="mm-card__title">{tv.task.title}</span>
        <MmTime when={tv.task.updated} />
        <MmDots task={tv.task} />
      </div>
      {showBody && (
        <div className="mm-card__body">
          <MmAgentGroups groups={tv.agentGroups} />
          <MmResultChip tv={tv} />
        </div>
      )}
    </div>
  );
}

// ─────────────── 통합 렌더러: 레일 + 1행 Task ───────────────
function MinimapRail({ vm, onSelectTask, onClearTask, onTogglePhase }) {
  return (
    <div className="mm-rail">
      <MinimapBreadcrumb bc={vm.breadcrumb} onClearTask={onClearTask} />
      {vm.phases.map(pr => (
        <div key={pr.phase.id} className={`mm-rail__phase${pr.expanded ? ' is-open' : ''}`}>
          <span className={`mm-rail__bar is-${pr.phaseCls}`} />
          <div className="mm-rail__content">
            <div className="mm-rail__phase-head" onClick={() => { onClearTask(); onTogglePhase(pr.phase.id); }}>
              <Icon name={pr.expanded ? 'ChevronDown' : 'ChevronRight'} size={12} className="mm-chev" />
              <span className="mm-rail__phase-name">{pr.phase.name}</span>
              {pr.phase.updated && <span className="mm-time">{pr.phase.updated}</span>}
              <MmProgress progress={pr.progress} />
            </div>
            {pr.expanded && (
              <div className="mm-rail__tasks">
                {pr.tasks.map(tv => <MmTaskCard key={tv.task.id} tv={tv} onSelectTask={onSelectTask} onClearTask={onClearTask} />)}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─────────────── 래퍼: 단일 미니맵 ───────────────
function PhaseTaskMinimap({ project, activeTaskId, onSelectTask, onClearTask, onToggle }) {
  const scrollRef = mmRef(null);
  const ghostKey = (project.tasks || []).filter(t => t.status === 'proposal_pending').map(t => t.id).join(',');
  mmEffect(() => { const el = scrollRef.current; if (el && ghostKey) el.scrollTop = el.scrollHeight; }, [ghostKey]);

  const vm = mmMemo(() => buildMinimapVM(project, activeTaskId), [project.tasks, project.phases, activeTaskId, project.id]);

  // Phase 펼침/접기 — 기본은 VM(현재 Phase만 펼침), 사용자가 헤더를 누르면 override.
  const [phaseOverride, setPhaseOverride] = mmState({});
  mmEffect(() => { setPhaseOverride({}); }, [project.id]);  // 프로젝트 전환 시 펼침 상태 초기화
  const vmR = { ...vm, phases: vm.phases.map(pr => ({ ...pr, expanded: pr.phase.id in phaseOverride ? phaseOverride[pr.phase.id] : pr.expanded })) };
  const onTogglePhase = (pid) => {
    const cur = vmR.phases.find(p => p.phase.id === pid);
    setPhaseOverride(o => ({ ...o, [pid]: !(cur && cur.expanded) }));
  };

  return (
    <aside className="minimap">
      <div className="minimap__head">
        <span className="minimap__title"><Icon name="GitBranch" size={14} /> 구조</span>
        <button className="minimap__toggle" title="그래프 접기" onClick={onToggle}><Icon name="ChevronRight" size={15} /></button>
      </div>
      <div className="minimap__scroll" ref={scrollRef}>
        <MinimapRail vm={vmR} onSelectTask={onSelectTask} onClearTask={onClearTask} onTogglePhase={onTogglePhase} />
      </div>
    </aside>
  );
}

Object.assign(window, { PhaseTaskMinimap, buildMinimapVM });
