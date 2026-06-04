// ProjectView (S03 Project Home + S04 Canvas + S05/S06 Task Detail panel
// + S07 Run + S08 Knowledge). Mounted when a project is selected.

const { useState: useSt, useRef: useR, useEffect: useEf, useMemo: useMe } = React;

// ─────────────────────── 빵부스러기 (드릴다운 위치 표시) ───────────────────────
// 프로젝트 ▸ Phase N · 이름 ▸ Task ▸ (자식 Task…) ▸ [실행 콘솔 | 제안 검토]
// nav + project에서 세그먼트를 도출하는 순수 컴포넌트. 각 세그먼트 클릭으로 위로 이동.
function Breadcrumb({ project, taskPath, mode, proposal, onNavigate }) {
  const taskById = (id) => project.tasks.find(t => t.id === id);
  const firstTask = taskPath.length ? taskById(taskPath[0]) : null;
  const phaseId = firstTask?.phaseId || proposal?.phaseId || null;
  const ordered = [...(project.phases || [])].sort((a, b) => a.order - b.order);
  const phaseIdx = phaseId ? ordered.findIndex(ph => ph.id === phaseId) : -1;
  const phase = phaseIdx >= 0 ? ordered[phaseIdx] : null;

  return (
    <nav className="breadcrumb" aria-label="현재 위치">
      <button className="breadcrumb__seg" onClick={() => onNavigate({ tab: 'flow', taskPath: [], mode: null })}>
        {project.name}
      </button>
      {phase && (
        <>
          <span className="breadcrumb__sep" aria-hidden="true">›</span>
          <button className="breadcrumb__seg" onClick={() => onNavigate({ tab: 'flow', taskPath: [], mode: null })}>
            Phase {phaseIdx + 1} · {phase.name}
          </button>
        </>
      )}
      {taskPath.map((id, i) => {
        const t = taskById(id);
        const isCur = i === taskPath.length - 1 && !mode;
        return (
          <React.Fragment key={id}>
            <span className="breadcrumb__sep" aria-hidden="true">›</span>
            {isCur ? (
              <span className="breadcrumb__seg breadcrumb__seg--cur">{t?.title || 'Task'}</span>
            ) : (
              <button className="breadcrumb__seg"
                      onClick={() => onNavigate({ tab: 'flow', taskPath: taskPath.slice(0, i + 1), mode: null })}>
                {t?.title || 'Task'}
              </button>
            )}
          </React.Fragment>
        );
      })}
      {mode && (
        <>
          <span className="breadcrumb__sep" aria-hidden="true">›</span>
          <span className="breadcrumb__seg breadcrumb__seg--cur">{mode === 'console' ? '실행 콘솔' : '제안 검토'}</span>
        </>
      )}
    </nav>
  );
}

// ─────────────────────── ProjectView (router) ───────────────────────

function ProjectView({ project, nav, currentTaskId, onNavigate, onTabChange, onDrillTask, onDrillChild,
                       tweaks, updateProject, openModal, extraAgentIds, onCompletePhase, onDeletePhase,
                       proposal, setProposal, onConfirmProposal, onRejectProposal, onRePropose, onEditProposalAgent, onEditTaskAgent,
                       onOpenConsole, onCloseConsole, initialRightTab,
                       onOpenApprovals, onResolveApproval }) {
  const meta = TYPE_META[project.template];
  const { tab, taskPath, mode } = nav;
  const inWorkspace = taskPath.length > 0;
  const focusTask = currentTaskId ? project.tasks.find(t => t.id === currentTaskId) : null;
  // 2열 레이아웃이 필요한 경우: 제안 검토(검토+Assistant), 실행 콘솔(콘솔+레일).
  const twoCol = mode === 'proposal' || mode === 'console';
  // 빵부스러기를 보일 조건: Task 작업공간 안이거나, 제안/콘솔 하위 모드일 때.
  const showCrumb = inWorkspace || !!mode;

  const renderBody = () => {
    if (mode === 'proposal' && proposal) {
      return (
        <ProposalConsole proposal={proposal} setProposal={setProposal}
                         onEditAgent={onEditProposalAgent}
                         onConfirm={onConfirmProposal} onReject={onRejectProposal} onRePropose={onRePropose} />
      );
    }
    if (mode === 'console' && focusTask) {
      return (
        <ExecutionConsoleView
          project={project} task={focusTask} updateProject={updateProject}
          onClose={onCloseConsole}
          onFinish={() => {
            updateProject(p => ({ ...p, selectedTaskId: focusTask.id, tasks: p.tasks.map(t => t.id === focusTask.id ? { ...t, status: 'waiting_approval', result: buildResultFor(t) } : t) }));
            onCloseConsole();
          }} />
      );
    }
    if (inWorkspace && focusTask) {
      return (
        <TaskWorkspace project={project} taskId={currentTaskId} tweaks={tweaks} openModal={openModal}
                       extraAgentIds={extraAgentIds} updateProject={updateProject}
                       onEditAgent={onEditTaskAgent} onOpenConsole={onOpenConsole}
                       onDrillChild={onDrillChild}
                       onNavigateUp={() => onNavigate({ tab: 'flow', taskPath: taskPath.slice(0, -1), mode: null })}
                       initialTab={initialRightTab} />
      );
    }
    if (tab === 'home') return <ProjectHome project={project} tweaks={tweaks} onTab={onTabChange} onDrillTask={onDrillTask} updateProject={updateProject} onOpenApprovals={onOpenApprovals} onResolveApproval={onResolveApproval} />;
    if (tab === 'knowledge') return <KnowledgeView project={project} updateProject={updateProject} />;
    if (tab === 'artifacts') return <ArtifactsPlaceholder project={project} />;
    if (tab === 'memory') return <MemoryPlaceholder project={project} />;
    // 기본: Flow 지도
    return <PhaseFlowCanvas key={project.id} project={project} tweaks={tweaks} openModal={openModal} updateProject={updateProject} onDrillTask={onDrillTask} onCompletePhase={onCompletePhase} onDeletePhase={onDeletePhase} />;
  };

  return (
    <main className="main">
      <div className="main__header">
        <div className="main__title-row">
          <div className={`project-card__icon project-card__icon--${meta.accent}`} style={{ width: 32, height: 32 }}>
            <Icon name={meta.icon} size={16} />
          </div>
          <div className="main__title">{project.name}</div>
          <TypePill type={project.template} />
          <StatusPill status={project.status} animated={project.status === 'active'} />
          {project.syncWarning > 0 && (
            <span className="pill pill--conflict">
              <Icon name="AlertTriangle" size={11} /> 파일 충돌 {project.syncWarning}
            </span>
          )}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button className="btn btn--sm">
              <Icon name="Folder" size={14} /> {project.folder}
            </button>
            <button className="btn btn--sm btn--ghost"><Icon name="Star" size={14} /></button>
          </div>
        </div>
        {showCrumb ? (
          <Breadcrumb project={project} taskPath={taskPath} mode={mode} proposal={proposal} onNavigate={onNavigate} />
        ) : (
          <div className="tabs">
            {[
              ['home', 'Home', null],
              ['flow', 'Flow', null],
              ['knowledge', 'Knowledge', null],
              ['artifacts', 'Artifacts', null],
              ['memory', 'Memory', null],
            ].map(([id, label, badge]) => (
              <button key={id} className={`tab${tab === id ? ' is-active' : ''}`} onClick={() => onTabChange(id)}>
                {label}
                {badge ? <span className="tab__badge">{badge}</span> : null}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="main__body" style={twoCol ? { display: 'grid', gridTemplateColumns: '1fr var(--rightpanel-w)' } : {}}>
        {renderBody()}
      </div>
    </main>
  );
}

// ─────────────────────── S03: Project Home ───────────────────────

function ProjectHome({ project, tweaks, onTab, onDrillTask, updateProject, onOpenApprovals, onResolveApproval }) {
  const meta = TYPE_META[project.template];
  const activeTask = project.tasks.find(t => t.id === project.selectedTaskId) || project.tasks.find(t => (t.status === 'running' || t.status === 'waiting_user') && !t.parentId);
  const layout = tweaks.homeLayout;
  // 자료/산출물 행 클릭 → Knowledge 탭으로 이동(+해당 자료 선택). id가 없으면 탭 전환만.
  const goToKnowledge = (id) => {
    if (id) updateProject(p => ({ ...p, knowledge: { ...p.knowledge, selected: id } }));
    onTab && onTab('knowledge');
  };

  return (
    <div className={`phome${layout === 'preview' ? ' phome--with-preview' : ''}`}>
      <div className="phome__hero">
        <div className="phome__hero-top">
          <div className={`phome__hero-icon project-card__icon--${meta.accent}`}>
            <Icon name={meta.icon} size={22} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="phome__hero-name">{project.name}</div>
            <div className="phome__hero-meta">
              <TypePill type={project.template} />
              <span style={{ color: 'var(--color-label-assistive)' }}>·</span>
              현재 Phase — <strong style={{ color: 'var(--color-label-strong)', fontWeight: 600 }}>{project.phases?.find(ph => ph.status === 'active')?.name || project.stage}</strong>
              <span style={{ color: 'var(--color-label-assistive)' }}>·</span>
              {project.updated} 업데이트
            </div>
            <div className="phome__hero-goal">{project.goal}</div>
          </div>
        </div>

        {activeTask && (
          <div className="phome__next">
            <div>
              <div className="phome__next-label">다음 할 일</div>
              <div className="phome__next-title">{activeTask.title}</div>
            </div>
            <div className="phome__next-actions">
              <button className="btn btn--sm" onClick={() => (activeTask ? onDrillTask(activeTask.id) : onTab('flow'))}>
                <Icon name="Layout" size={14} /> 작업공간 열기
              </button>
              <button className="btn btn--sm btn--primary">
                <Icon name="Play" size={14} /> 실행
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="phome__row phome__row--main">
        <div className="card card--padded">
          <div className="card__title">
            진행 중 / 다음 태스크
            <div className="card__title-sub">{project.tasks.length}개 태스크</div>
          </div>
          {project.tasks.filter(t => !t.parentId && ['running', 'waiting_user', 'pending', 'blocked'].includes(t.status)).slice(0, 4).map(t => {
            const agents = (t.agents || []).map(getAgent).filter(Boolean);
            return (
              <div key={t.id} className="active-row" onClick={() => onDrillTask(t.id)} style={{ cursor: 'pointer' }}>
                <div className={`active-row__progress`} style={{ background: t.status === 'running' ? 'var(--status-running-soft)' : 'var(--color-background-section)' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="active-row__title">{t.title}</div>
                  <div className="active-row__sub" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <StatusPill status={t.status} animated={t.status === 'running'} />
                    {t.objective && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.objective}</span>}
                  </div>
                </div>
                <div className="active-row__agents">
                  {agents.slice(0,3).map(a => <AgentChip key={a.id} agent={a} />)}
                  {agents.length > 3 && <span className="chip">+{agents.length-3}</span>}
                </div>
              </div>
            );
          })}
        </div>

        {layout === 'preview' ? (
          <div className="card card--padded">
            <div className="card__title">
              태스크 흐름
              <button className="btn btn--sm btn--ghost" style={{ marginLeft: 'auto' }} onClick={() => onTab('flow')}>
                <Icon name="Maximize" size={12} /> Flow
              </button>
            </div>
            <MiniCanvas project={project} />
          </div>
        ) : (
          <div className="card card--padded">
            <div className="card__title">
              승인 대기
              <div className="card__title-sub">{project.approvals?.length || 0}건</div>
            </div>
            {(project.approvals || []).map(a => (
              <div key={a.id} className="approval-row" style={{ marginBottom: 8, alignItems: 'flex-start' }}>
                <div className={`approval-row__icon approval-row__icon--${a.type}`}>
                  <Icon name={a.type === 'memory' ? 'Brain' : a.type === 'conflict' ? 'AlertTriangle' : 'Check'} size={14} />
                </div>
                <div className="approval-row__body">
                  <div className="approval-row__title">{a.title}</div>
                  <div className="approval-row__text" style={{ fontSize: 13 }}>{a.body}</div>
                  <div className="approval-row__actions">
                    {a.actions.slice(0, 2).map((act, i) => (
                      <button key={i} className={`btn btn--sm ${i === 0 ? 'btn--primary' : ''}`}
                              onClick={() => (i === 0 && onResolveApproval ? onResolveApproval(a.id) : onOpenApprovals && onOpenApprovals())}>
                        {act}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            {(project.approvals || []).length === 0 && (
              <div style={{ font: 'var(--typo-label-1-normal)', color: 'var(--color-label-alternative)' }}>대기 중인 승인이 없습니다.</div>
            )}
          </div>
        )}
      </div>

      <div className="phome__row" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card card--padded">
          <div className="card__title">최근 업데이트된 자료</div>
          {(project.knowledge?.tree || []).slice(0, 5).map(k => (
            <div key={k.id} className="phome__file-row" onClick={() => goToKnowledge(k.id)}
                 style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '1px solid var(--color-line-normal-alternative)', cursor: 'pointer' }}>
              <Icon name={k.type === 'folder' ? 'Folder' : 'FileText'} size={14} style={{ color: 'var(--color-label-alternative)' }} />
              <div style={{ flex: 1, font: 'var(--typo-label-1-normal)' }}>{k.name}</div>
              <div style={{ font: 'var(--typo-caption-1)', color: 'var(--color-label-alternative)' }}>{k.updated}</div>
            </div>
          ))}
        </div>

        <div className="card card--padded">
          <div className="card__title">최근 산출물</div>
          {TYPE_META[project.template] && WS_DATA.TEMPLATES.find(t => t.id === project.template).artifacts.slice(0, 4).map((a, i) => (
            <div key={i} className="phome__file-row" onClick={() => goToKnowledge(null)}
                 style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '1px solid var(--color-line-normal-alternative)', cursor: 'pointer' }}>
              <Icon name="FileText" size={14} style={{ color: 'var(--color-label-alternative)' }} />
              <div style={{ flex: 1, font: 'var(--typo-label-1-normal)' }}>{a} {i === 0 && <span className="pill pill--running" style={{ marginLeft: 6 }}>draft</span>}</div>
              <div style={{ font: 'var(--typo-caption-1)', color: 'var(--color-label-alternative)' }}>v{3 - i || 1}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Mini canvas preview for Project Home (preview layout)
function MiniCanvas({ project }) {
  const W = 580, H = 280;
  const tasks = project.tasks.filter(t => !t.parentId);
  const xs = tasks.map(t => t.x);
  const ys = tasks.map(t => t.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs) + 240;
  const minY = Math.min(...ys), maxY = Math.max(...ys) + 120;
  const scale = Math.min(W / (maxX - minX + 40), H / (maxY - minY + 40));

  const norm = (x, y) => ({ x: (x - minX) * scale + 10, y: (y - minY) * scale + 10 });
  return (
    <div className="mini-canvas">
      <div className="mini-canvas__bg" />
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {project.edges.map(([a, b], i) => {
          const ta = project.tasks.find(t => t.id === a);
          const tb = project.tasks.find(t => t.id === b);
          if (!ta || !tb) return null;
          const p1 = norm(ta.x + 240, ta.y + 40);
          const p2 = norm(tb.x,       tb.y + 40);
          return <path key={i} d={`M${p1.x},${p1.y} C${p1.x+30},${p1.y} ${p2.x-30},${p2.y} ${p2.x},${p2.y}`}
                       stroke="rgba(112,115,124,0.4)" fill="none" strokeWidth="1.5" />;
        })}
      </svg>
      {tasks.map(t => {
        const p = norm(t.x, t.y);
        const w = 240 * scale - 4;
        const h = 80 * scale;
        const meta = STATUS_META[t.status];
        return (
          <div key={t.id} style={{
            position: 'absolute', left: p.x, top: p.y, width: w, height: h,
            background: '#fff', border: `1.5px solid ${t.status === 'running' ? 'var(--status-running)' : 'var(--color-line-normal-normal)'}`,
            borderRadius: 6, padding: '4px 6px', overflow: 'hidden',
            fontSize: 10, color: 'var(--color-label-strong)',
            fontWeight: 600, lineHeight: 1.2,
          }}>
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</div>
            <div style={{ display: 'flex', gap: 2, marginTop: 2 }}>
              {(t.agents || []).slice(0, 2).map(aId => {
                const a = getAgent(aId);
                if (!a) return null;
                return <div key={aId} style={{ width: 4, height: 4, borderRadius: 999, background: `var(--accent-${a.color}, var(--color-label-alternative))` }} />;
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────── S04: Phase + Task Flow Canvas (PhaseFlowCanvas) ───────────────────────

function PhaseFlowCanvas({ project, tweaks, updateProject, openModal, onDrillTask, onCompletePhase, onDeletePhase }) {
  const phases = [...(project.phases || [])].sort((a, b) => a.order - b.order);

  // Collapse everything except the active phase by default.
  const [collapsed, setCollapsed] = useSt(() =>
    Object.fromEntries(phases.map(ph => [ph.id, ph.status !== 'active']))
  );
  const [addMenu, setAddMenu] = useSt(null); // phaseId whose Task-add menu is open

  const toggle = (id) => setCollapsed(c => ({ ...c, [id]: !c[id] }));
  const allCollapsed = phases.length > 0 && phases.every(ph => collapsed[ph.id]);
  const toggleAll = () => {
    const v = !allCollapsed;
    setCollapsed(Object.fromEntries(phases.map(ph => [ph.id, v])));
  };
  // Task 카드 클릭 = 그 Task 안으로 드릴인. 제안 대기 Task는 제안 검토 모드로.
  const selectTask = (id) => {
    const t = project.tasks.find(x => x.id === id);
    if (t?.status === 'proposal_pending') { openModal('task-proposal', { phaseId: t.phaseId }); return; }
    onDrillTask(id);
  };

  return (
    <div className="canvas-wrap">
      <div className="canvas-toolbar">
        <div className="canvas-toolbar__heading">
          Phase 흐름 <span className="canvas-toolbar__count">· {phases.length}개</span>
        </div>
        <button className="btn btn--sm" style={{ marginLeft: 8 }} onClick={() => openModal('add-phase')}>
          <Icon name="Plus" size={14} /> Phase 추가
        </button>
        <button className="btn btn--sm btn--ghost" onClick={toggleAll}>
          <Icon name={allCollapsed ? 'ChevronDown' : 'ChevronRight'} size={14} /> {allCollapsed ? '모두 펼치기' : '모두 접기'}
        </button>
        <button className="btn btn--sm btn--ghost" style={{ marginLeft: 'auto' }} onClick={() => openModal('add-agent')}>
          <Icon name="Bot" size={14} /> 새 에이전트
        </button>
      </div>

      <div className="phase-canvas">
        {phases.length === 0 && (
          <div className="phase-canvas__empty">
            <div className="empty__title">아직 Phase가 없습니다</div>
            <div className="empty__sub">Phase를 추가해 작업 흐름을 만들어보세요.</div>
            <button className="btn btn--primary btn--sm" style={{ marginTop: 12 }} onClick={() => openModal('add-phase')}>
              <Icon name="Plus" size={14} /> Phase 추가
            </button>
          </div>
        )}
        {phases.map((ph, i) => (
          <PhaseBlock
            key={ph.id}
            phase={ph}
            index={i}
            isLast={i === phases.length - 1}
            tasks={project.tasks.filter(t => t.phaseId === ph.id)}
            collapsed={!!collapsed[ph.id]}
            onToggle={() => toggle(ph.id)}
            selectedTaskId={project.selectedTaskId}
            onSelectTask={selectTask}
            addMenuOpen={addMenu === ph.id}
            onToggleAddMenu={() => setAddMenu(m => m === ph.id ? null : ph.id)}
            onCloseAddMenu={() => setAddMenu(null)}
            openModal={openModal}
            onComplete={() => onCompletePhase(ph.id)}
            onDelete={() => onDeletePhase(ph.id)}
          />
        ))}
        {phases.length > 0 && (
          <button className="phase-add" onClick={() => openModal('add-phase')}>
            <Icon name="Plus" size={16} /> Phase 추가
          </button>
        )}
      </div>
    </div>
  );
}

function PhaseBlock({ phase, index, isLast, tasks, collapsed, onToggle, selectedTaskId, onSelectTask, addMenuOpen, onToggleAddMenu, onCloseAddMenu, openModal, onComplete, onDelete }) {
  const topLevel = tasks.filter(t => !t.parentId);
  const childrenOf = (id) => tasks.filter(t => t.parentId === id);
  const total = topLevel.length;
  const done = topLevel.filter(t => t.status === 'completed').length;
  const proposals = topLevel.filter(t => t.status === 'proposal_pending').length;
  const approvals = tasks.reduce((s, t) => s + (t.approvals || 0) + (t.status === 'waiting_approval' ? 1 : 0), 0);
  // 자식 Task 서브트랙은 한 번에 하나만 펼친다(아코디언). 기본은 첫 부모를 펼침.
  const [openChildId, setOpenChildId] = useSt(() => {
    const p = topLevel.find(t => childrenOf(t.id).length > 0);
    return p ? p.id : null;
  });
  const isChildOpen = (id) => openChildId === id;
  const toggleChild = (id) => setOpenChildId(cur => (cur === id ? null : id));

  return (
    <div className={`phase phase--${phase.status}${collapsed ? ' is-collapsed' : ''}${isLast ? ' is-last' : ''}`}>
      <div className="phase__header" onClick={onToggle}>
        <button className="phase__toggle" aria-label={collapsed ? '펼치기' : '접기'}>
          <Icon name={collapsed ? 'ChevronRight' : 'ChevronDown'} size={16} />
        </button>
        <span className="phase__index">{index + 1}</span>
        <div className="phase__title-wrap">
          <div className="phase__title">{phase.name}</div>
          <div className="phase__progress">
            Task {done}/{total} 완료
            {proposals > 0 && <> · <span className="phase__progress-accent phase__progress-accent--proposal">제안 대기 {proposals}</span></>}
            {approvals > 0 && <> · <span className="phase__progress-accent phase__progress-accent--approval">승인 대기 {approvals}</span></>}
          </div>
        </div>
        <StatusPill status={phase.status} animated={phase.status === 'active'} />
        <div className="phase__actions" onClick={(e) => e.stopPropagation()}>
          {phase.status === 'active' && (
            <button className="btn btn--sm" onClick={onComplete} title="이 Phase 마무리">
              <Icon name="CheckCircle" size={14} /> 마무리
            </button>
          )}
          <button className="btn btn--icon" onClick={onDelete} title="Phase 삭제"><Icon name="X" size={16} /></button>
        </div>
      </div>

      {!collapsed && (
        <div className="phase__body">
          {topLevel.length > 0 ? (
            <div className="phase__track">
              {topLevel.map((t, i) => {
                const kids = childrenOf(t.id);
                const open = kids.length > 0 && isChildOpen(t.id);
                return (
                  <React.Fragment key={t.id}>
                    {i > 0 && <div className="flow-arrow" aria-hidden="true"><Icon name="ChevronRight" size={16} /></div>}
                    <div className="track-item">
                      <TaskCard task={t} isSelected={t.id === selectedTaskId} onSelect={() => onSelectTask(t.id)}
                                childCount={kids.length} childOpen={open}
                                onToggleChildren={kids.length > 0 ? () => toggleChild(t.id) : null} />
                      {open && (
                        <div className="task-subtrack">
                          <span className="task-subtrack__label" aria-hidden="true"><Icon name="GitBranch" size={12} /> 하위</span>
                          {kids.map((k, ki) => (
                            <React.Fragment key={k.id}>
                              {ki > 0 && <span className="subflow-arrow" aria-hidden="true"><Icon name="ChevronRight" size={12} /></span>}
                              <TaskCard task={k} mini isChild
                                        isSelected={k.id === selectedTaskId} onSelect={() => onSelectTask(k.id)} />
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          ) : (
            <div className="phase__empty">아직 Task가 없습니다. 직접 추가하거나 제안을 받아보세요.</div>
          )}

          <div className="taskadd">
            <button className={`taskadd__trigger${addMenuOpen ? ' is-open' : ''}`} onClick={onToggleAddMenu}>
              <Icon name="Plus" size={14} /> Task 추가
            </button>
            {addMenuOpen && (
              <div className="taskadd-menu">
                <button className="taskadd-menu__item" onClick={() => { onCloseAddMenu(); openModal('add-task', { phaseId: phase.id }); }}>
                  <span className="taskadd-menu__icon"><Icon name="PlusCircle" size={16} /></span>
                  <div>
                    <div className="taskadd-menu__title">직접 Task 추가</div>
                    <div className="taskadd-menu__sub">이름·설명·에이전트를 직접 정합니다. 의도가 명확할 때.</div>
                  </div>
                </button>
                <button className="taskadd-menu__item" onClick={() => { onCloseAddMenu(); openModal('task-proposal', { phaseId: phase.id }); }}>
                  <span className="taskadd-menu__icon"><Icon name="Sparkles" size={16} /></span>
                  <div>
                    <div className="taskadd-menu__title">Task 제안 받기</div>
                    <div className="taskadd-menu__sub">시스템이 자식 Task·에이전트 구성을 제안합니다.</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function TaskCard({ task, isSelected, onSelect, childCount = 0, childOpen, onToggleChildren, isChild, mini }) {
  const agents = (task.agents || []).map(getAgent).filter(Boolean);
  const isRunning = task.status === 'running';
  const isProposal = task.status === 'proposal_pending';

  if (mini) {
    const cls = STATUS_META[task.status]?.cls || 'pending';
    return (
      <div
        className={['task-card', 'task-card--mini', isSelected ? 'is-selected' : '', isRunning ? 'is-running' : ''].filter(Boolean).join(' ')}
        onClick={onSelect}
        title={task.title}
      >
        <div className="task-card--mini__head">
          <span className={`pill__dot dot--${cls}${isRunning ? ' dot--running' : ''}`} />
          <span className="task-card--mini__title">{task.title}</span>
        </div>
        {agents.length > 0 && (
          <div className="task-card--mini__agents">
            {agents.slice(0, 3).map(a => (
              <span key={a.id} className="mini-dot" style={{ background: `var(--accent-${a.color}, var(--color-label-alternative))` }}
                    title={`${a.name} 에이전트${hasEdits(task.agentMeta?.[a.id]) ? ' (수정됨)' : ''}`} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={['task-card', isSelected ? 'is-selected' : '', isRunning ? 'is-running' : '', isProposal ? 'task-card--proposal' : '', isChild ? 'task-card--child' : ''].filter(Boolean).join(' ')}
      onClick={onSelect}
    >
      {isRunning && <div className="node__progress" />}

      <div className="task-card__head">
        {isChild && <Icon name="GitBranch" size={12} className="task-card__child-icon" />}
        <div className="task-card__title">{task.title}</div>
        <StatusPill status={task.status} animated={isRunning} />
      </div>

      {(agents.length > 0 || childCount > 0) && (
        <div className="task-card__agents">
          {agents.slice(0, 3).map(a => (
            <AgentChip key={a.id} agent={a} edited={hasEdits(task.agentMeta?.[a.id])} />
          ))}
          {agents.length > 3 && <span className="chip">+{agents.length - 3}</span>}
          {childCount > 0 && (
            <button className={`task-card__childbadge${childOpen ? ' is-open' : ''}`}
                    onClick={(e) => { e.stopPropagation(); onToggleChildren && onToggleChildren(); }}>
              <Icon name={childOpen ? 'ChevronDown' : 'ChevronRight'} size={11} /> 하위 {childCount}
            </button>
          )}
        </div>
      )}

      {isProposal ? (
        <div className="task-card__draft">제안 검토 대기 — 확정 전 초안</div>
      ) : (
        <div className="task-card__meta">
          <span>입력 {task.inputs?.length || 0}</span>
          <span className="node__meta-sep">·</span>
          <span>출력 {task.outputs?.length || 0}</span>
          {task.approvals > 0 && (
            <>
              <span className="node__meta-sep">·</span>
              <span style={{ color: 'var(--color-atomic-orange-40)' }}>승인 {task.approvals}</span>
            </>
          )}
          {task.sync === 'conflict' && (
            <span className="node__warning"><Icon name="AlertTriangle" size={11} /> 충돌</span>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────── Free-drag canvas (preserved) ───────────────────────
// 자유 드래그 노드 캔버스. S04 프로젝트 흐름은 위의 Phase 블록 스택(PhaseFlowCanvas)으로 대체했고,
// 이 캔버스 메커니즘은 향후 "Task 내부 Agent 배치 / Agent 실행 흐름"(§5.6) 시각화에
// 재사용하기 위해 보존한다. 현재는 어떤 화면에도 연결되어 있지 않다.

function AgentFlowCanvas({ project, tweaks, updateProject, openModal }) {
  const canvasRef = useR(null);
  const [dragging, setDragging] = useSt(null); // { id, dx, dy }
  const [zoom] = useSt(1);

  const compact = tweaks.nodeDensity === 'compact';
  const NODE_W = compact ? 200 : 240;
  const NODE_H_EST = compact ? 90 : 130;

  useEf(() => {
    if (!dragging) return;
    const onMove = (e) => {
      const rect = canvasRef.current.getBoundingClientRect();
      const x = Math.max(0, e.clientX - rect.left + canvasRef.current.scrollLeft - dragging.dx);
      const y = Math.max(0, e.clientY - rect.top + canvasRef.current.scrollTop - dragging.dy);
      updateProject(p => ({
        ...p,
        tasks: p.tasks.map(t => t.id === dragging.id ? { ...t, x, y } : t),
      }));
    };
    const onUp = () => setDragging(null);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [dragging, updateProject]);

  const startDrag = (e, task) => {
    if (e.target.closest('.node__handle') || e.target.tagName === 'BUTTON') return;
    const rect = canvasRef.current.getBoundingClientRect();
    setDragging({
      id: task.id,
      dx: e.clientX - rect.left + canvasRef.current.scrollLeft - task.x,
      dy: e.clientY - rect.top + canvasRef.current.scrollTop - task.y,
    });
    updateProject(p => ({ ...p, selectedTaskId: task.id }));
  };

  // calculate canvas dimensions
  const maxX = Math.max(...project.tasks.map(t => t.x + NODE_W)) + 80;
  const maxY = Math.max(...project.tasks.map(t => t.y + NODE_H_EST)) + 80;

  return (
    <div className="canvas-wrap">
      <div className="canvas-toolbar">
        <div className="canvas-toolbar__group">
          <button className="btn is-on">선택</button>
          <button className="btn">연결</button>
          <button className="btn">팬</button>
        </div>
        <button className="btn btn--sm" style={{ marginLeft: 8 }} onClick={() => openModal('add-task', { predecessorId: project.selectedTaskId })}>
          <Icon name="Plus" size={14} /> 태스크 추가
        </button>
        <button className="btn btn--sm btn--ghost" onClick={() => openModal('add-agent')}>
          <Icon name="Bot" size={14} /> 새 에이전트
        </button>
        <button className="btn btn--sm btn--ghost">
          <Icon name="Layers" size={14} /> 자동 배치
        </button>
        <div className="canvas-toolbar__zoom">
          <button className="btn btn--icon"><Icon name="ZoomOut" size={14} /></button>
          <span style={{ width: 36, textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
          <button className="btn btn--icon"><Icon name="ZoomIn" size={14} /></button>
          <button className="btn btn--icon" title="Fit"><Icon name="Maximize" size={14} /></button>
        </div>
      </div>

      <div className="canvas" ref={canvasRef}>
        <div className="canvas__inner" style={{ width: maxX, height: maxY }}>
          <svg className="canvas__edges" width={maxX} height={maxY}>
            {project.edges.map(([a, b], i) => {
              const ta = project.tasks.find(t => t.id === a);
              const tb = project.tasks.find(t => t.id === b);
              if (!ta || !tb) return null;
              const x1 = ta.x + NODE_W, y1 = ta.y + NODE_H_EST / 2;
              const x2 = tb.x, y2 = tb.y + NODE_H_EST / 2;
              const midX = (x1 + x2) / 2;
              return (
                <g key={i}>
                  <path d={`M${x1},${y1} C${midX},${y1} ${midX},${y2} ${x2},${y2}`}
                        stroke="rgba(112,115,124,0.45)" strokeWidth="1.5" fill="none"
                        markerEnd="url(#arrow)" />
                </g>
              );
            })}
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill="rgba(112,115,124,0.7)" />
              </marker>
            </defs>
          </svg>

          {project.tasks.map(task => {
            const agents = (task.agents || []).map(getAgent).filter(Boolean);
            const isSelected = task.id === project.selectedTaskId;
            const isRunning = task.status === 'running';
            return (
              <div
                key={task.id}
                className={[
                  'node',
                  compact ? 'node--compact' : '',
                  isSelected ? 'is-selected' : '',
                  isRunning ? 'is-running' : '',
                  dragging?.id === task.id ? 'is-dragging' : '',
                ].filter(Boolean).join(' ')}
                style={{ left: task.x, top: task.y, width: NODE_W }}
                onMouseDown={(e) => startDrag(e, task)}
              >
                <div className="node__handle node__handle--in" />
                <div className="node__handle node__handle--out" />

                {isRunning && <div className="node__progress" />}

                <div className="node__head">
                  <div className="node__title">{task.title}</div>
                  <StatusPill status={task.status} animated={isRunning} />
                </div>

                {!compact && task.objective && <div className="node__obj">{task.objective}</div>}

                <div className="node__agents">
                  {agents.slice(0, compact ? 2 : 3).map(a => <AgentChip key={a.id} agent={a} />)}
                  {agents.length > (compact ? 2 : 3) && (
                    <span className="chip">+{agents.length - (compact ? 2 : 3)}</span>
                  )}
                </div>

                <div className="node__meta">
                  <span>입력 {task.inputs?.length || 0}</span>
                  <span className="node__meta-sep">·</span>
                  <span>출력 {task.outputs?.length || 0}</span>
                  {task.approvals > 0 && (
                    <>
                      <span className="node__meta-sep">·</span>
                      <span style={{ color: 'var(--color-atomic-orange-40)' }}>승인 {task.approvals}</span>
                    </>
                  )}
                  {task.sync === 'conflict' && (
                    <span className="node__warning"><Icon name="AlertTriangle" size={11} /> 충돌</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="canvas__legend">
          <div className="canvas__legend-item"><span className="dot dot--running" /> 진행 중</div>
          <div className="canvas__legend-item"><span className="dot dot--waiting" /> 대기</div>
          <div className="canvas__legend-item"><span className="dot dot--completed" /> 완료</div>
          <div className="canvas__legend-item"><span className="dot dot--conflict" /> 충돌</div>
          <div className="canvas__legend-item" style={{ marginLeft: 8 }}>
            <span className="kbd">drag</span> 노드 이동
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────── S05/S06/S07: Right Panel ───────────────────────

// Task 실행 완료 시 생성되는 Result 후보(S18). 데모용.
function buildResultFor(task) {
  return {
    state: 'pending',
    summary: `${task.title} 실행이 완료되었습니다. 입력 자료를 바탕으로 초안과 비평·퇴고 결과를 정리했습니다.`,
    changelog: [
      { target: 'knowledge/chapters/01-between-times.md', op: 'update', note: '1장 초안 v3 반영' },
      { target: 'knowledge/비평 메모', op: 'append', note: '비평 항목 추가' },
      { target: 'knowledge/퇴고 이력', op: 'append', note: '퇴고 안 기록' },
    ],
    artifacts: (task.outputs || []).map(n => ({ name: n })),
    decision: null,
    memoryCandidates: [
      { scope: 'project', text: '1장은 새벽·점심·퇴근 후·주말 네 구간의 시간 감각을 비교한다.', needsApproval: false },
      { scope: 'user', text: '사용자는 챕터 초안을 받을 때 핵심 주장과 독자 기대효과를 먼저 요약받기를 선호한다.', needsApproval: true },
    ],
    execution: { id: '#3', when: '방금', agentNames: (task.agents || []).map(a => getAgent(a)?.name).filter(Boolean), inputs: (task.inputs || []).map(n => `${n} (최근)`) },
  };
}

// Task 작업공간(S05/S06/S07/S18) — Flow 지도에서 Task를 드릴인하면 전체폭으로 열린다.
// (구 RightPanel을 승격. 하위 탭 Detail/Agents/Knowledge/Run/Result/History 구조는 그대로 재사용.)
function TaskWorkspace({ project, taskId, tweaks, updateProject, openModal, extraAgentIds, onEditAgent, onOpenConsole, onDrillChild, onNavigateUp, initialTab }) {
  const [tab, setTab] = useSt(initialTab || 'detail');
  const task = project.tasks.find(t => t.id === taskId);

  // 초점 Task가 바뀌면 탭 보정 — Result 있는 완료/대기 Task는 Result 탭으로.
  useEf(() => {
    if (task?.result && (task.status === 'completed' || task.status === 'waiting_approval')) setTab('result');
    else setTab(t => (t === 'result' ? 'detail' : t));
  }, [taskId]);

  if (!task) {
    return (
      <section className="task-workspace">
        <div className="rpanel__body">
          <div className="empty">
            <div className="empty__title">태스크를 찾을 수 없습니다</div>
            <div className="empty__sub">Flow 지도로 돌아가 다른 Task를 열어보세요.</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="task-workspace">
      <div className="rpanel__head">
        <div className="rpanel__title">{task.title}</div>
        <div className="rpanel__status-row">
          <StatusPill status={task.status} animated={task.status === 'running'} />
          {task.approvals > 0 && (
            <span className="pill pill--waiting">
              <Icon name="Inbox" size={11} /> 승인 {task.approvals}
            </span>
          )}
          {task.sync === 'conflict' && (
            <span className="pill pill--conflict">
              <Icon name="AlertTriangle" size={11} /> 파일 충돌
            </span>
          )}
          <button className="btn btn--sm" style={{ marginLeft: 'auto' }} title="Task 실행 콘솔 열기 (S20)"
                  onClick={() => onOpenConsole && onOpenConsole(task.id)}>
            <Icon name="Maximize" size={13} /> 실행 콘솔
          </button>
          <button className="btn btn--icon" title="더보기"><Icon name="Grip" size={16} /></button>
        </div>
        {task.objective && <div className="rpanel__obj">{task.objective}</div>}
      </div>

      <div className="rpanel__tabs">
        {(() => {
          const tabs = [['detail', 'Detail'], ['agents', 'Agents'], ['knowledge', 'Knowledge'], ['run', 'Run']];
          if (task.result) tabs.push(['result', 'Result']);
          tabs.push(['history', 'History']);
          return tabs.map(([id, label]) => (
            <button key={id}
                    className={`rpanel__tab${tab === id ? ' is-active' : ''}`}
                    onClick={() => setTab(id)}>
              {label}
              {id === 'agents' && task.agents?.length > 0 && <span className="tab__badge" style={{ background: 'var(--color-background-section)', color: 'var(--color-label-alternative)' }}>{task.agents.length}</span>}
              {id === 'run' && task.status === 'running' && <span className="dot dot--running" />}
              {id === 'result' && task.result?.state === 'pending' && <span className="dot dot--waiting" />}
            </button>
          ));
        })()}
      </div>

      <div className="rpanel__body">
        {tab === 'detail'    && <TabDetail task={task} project={project} updateProject={updateProject} setTab={setTab} onDrillChild={onDrillChild} onNavigateUp={onNavigateUp} />}
        {tab === 'agents'    && <TabAgents task={task} project={project} updateProject={updateProject} openModal={openModal} extraAgentIds={extraAgentIds} onEditAgent={onEditAgent} />}
        {tab === 'knowledge' && <TabKnowledge task={task} />}
        {tab === 'run'       && <TabRun task={task} project={project} updateProject={updateProject} onOpenConsole={onOpenConsole}
                                        onFinish={() => {
                                          updateProject(p => ({ ...p, tasks: p.tasks.map(t => t.id === task.id ? { ...t, status: 'waiting_approval', result: buildResultFor(t) } : t) }));
                                          setTab('result');
                                        }} />}
        {tab === 'result'    && <TabResult task={task} updateProject={updateProject} setTab={setTab} />}
        {tab === 'history'   && <TabHistory task={task} />}
      </div>

      <div className="rpanel__footer">
        {task.status === 'running' ? (
          <button className="btn btn--lg" style={{ flex: 1, height: 40 }} onClick={() => {
            updateProject(p => ({
              ...p, tasks: p.tasks.map(t => t.id === task.id ? { ...t, status: 'pending' } : t)
            }));
          }}>
            <Icon name="Pause" size={14} /> 일시정지
          </button>
        ) : (
          <button className="btn btn--lg btn--primary" style={{ flex: 1, height: 40 }} onClick={() => {
            updateProject(p => ({
              ...p, tasks: p.tasks.map(t => t.id === task.id ? { ...t, status: 'running' } : t)
            }));
            setTab('run');
          }}>
            <Icon name="Play" size={14} /> {task.status === 'completed' ? '다시 실행' : '실행'}
          </button>
        )}
        <button className="btn" style={{ width: 40, height: 40 }} title="더보기"><Icon name="Sliders" size={16} /></button>
      </div>
    </section>
  );
}

function TabDetail({ task, project, updateProject, setTab, onDrillChild, onNavigateUp }) {
  const steps = task.steps || [];
  // 실행 흐름 편집 범위 — 상태별 (문서 02 §8.8). 완료 Task=읽기 전용, 실행 중=pending만, 그 외(실행 전)=전체.
  const flowState = task.status === 'completed' ? 'done' : task.status === 'running' ? 'running' : 'before';
  const editable = flowState !== 'done';
  const flowHint = flowState === 'running' ? '실행 중 — 이후 단계만 재정렬' : '실행 전 — 순서 편집 가능';
  const [editing, setEditing] = useSt(false);
  const [dragIdx, setDragIdx] = useSt(null);
  const [overIdx, setOverIdx] = useSt(null);
  // Task가 바뀌면 편집 모드 해제 (컴포넌트가 재사용될 수 있어 명시적으로 초기화).
  useEf(() => { setEditing(false); setDragIdx(null); setOverIdx(null); }, [task.id]);
  // 편집 모드에 들어가야만 재정렬 가능. 완료 Task는 항상 읽기 전용, 실행 중엔 pending만.
  const canReorder = (s) => editing && editable && s.status === 'pending';
  const reorder = (from, to) => {
    if (from === to) return;
    updateProject(p => ({
      ...p,
      tasks: p.tasks.map(t => {
        if (t.id !== task.id) return t;
        const arr = [...(t.steps || [])];
        const [moved] = arr.splice(from, 1);
        arr.splice(to, 0, moved);
        return { ...t, steps: arr };
      }),
    }));
  };
  return (
    <>
      <div className={`rpanel__section${editing ? ' is-flow-edit' : ''}`}>
        <div className={`rpanel__section-label flow-head${editing ? ' is-editing' : ''}`}>
          <span>
            에이전트 실행 흐름
            {editing && <span className={`flow-hint flow-hint--${flowState}`}>{flowHint}</span>}
          </span>
          {editable && steps.length > 0 && (editing
            ? <button className="btn btn--sm btn--primary" onClick={() => { setEditing(false); setDragIdx(null); setOverIdx(null); }}><Icon name="Check" size={12} /> 완료</button>
            : <button className="btn btn--sm" onClick={() => setEditing(true)}><Icon name="Pencil" size={12} /> 수정</button>
          )}
        </div>
        {steps.length > 0 ? steps.map((s, i) => {
          const agent = getAgent(s.agent);
          const edits = agent && hasEdits(task.agentMeta?.[agent.id]);
          const drag = canReorder(s);
          const lockedRun = editing && flowState === 'running' && s.status === 'running';
          return (
            <div key={i}
              className={`step step--${s.status}${drag ? ' is-draggable' : ''}${dragIdx === i ? ' is-dragging' : ''}${overIdx === i ? ' is-dragover' : ''}`}
              draggable={drag}
              onDragStart={drag ? (e) => { setDragIdx(i); e.dataTransfer.effectAllowed = 'move'; } : undefined}
              onDragOver={drag ? (e) => { e.preventDefault(); if (overIdx !== i) setOverIdx(i); } : undefined}
              onDragLeave={drag ? () => setOverIdx(o => (o === i ? null : o)) : undefined}
              onDrop={drag ? (e) => { e.preventDefault(); if (dragIdx != null) reorder(dragIdx, i); setDragIdx(null); setOverIdx(null); } : undefined}
              onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}>
              <div className="step__index">
                {s.status === 'completed' ? <Icon name="Check" size={12} /> : i + 1}
              </div>
              <div>
                <div className="step__title">{s.name}</div>
                <div className="step__sub">
                  {agent ? <>
                    <span style={{ color: `var(--accent-${agent.color}, var(--color-label-alternative))` }}>●</span>{' '}
                    {agent.name} 에이전트
                    <span className="step__base">{agent.catalogId}@{agent.version}</span>
                    {edits && <span className="chip__edit-mark" title="원본에서 수정됨">*</span>}
                  </> : (s.approval ? '시스템 승인 필요' : '—')}
                </div>
              </div>
              <div className="step__status">
                {lockedRun && <span className="step__lockhint" title="중단/일시정지 후 이동할 수 있습니다"><Icon name="Pause" size={10} /> 중단 후 이동</span>}
                {s.status === 'completed' && '완료'}
                {s.status === 'running'   && '진행 중'}
                {s.status === 'pending'   && '대기'}
                {s.approval && s.status === 'pending' && (
                  <span style={{ color: 'var(--color-atomic-orange-40)' }}>승인 대기</span>
                )}
                {drag && <span className="step__grip" title="드래그로 순서 변경"><Icon name="Grip" size={13} /></span>}
              </div>
            </div>
          );
        }) : (
          <div style={{ font: 'var(--typo-label-1-normal)', color: 'var(--color-label-alternative)' }}>
            실행 전에는 에이전트 실행 흐름이 자동으로 만들어집니다.
          </div>
        )}
      </div>

      {(() => {
        const childTasks = (project?.tasks || []).filter(t => t.parentId === task.id);
        if (childTasks.length === 0) return null;
        return (
          <div className="rpanel__section">
            <div className="rpanel__section-label">자식 Task — {childTasks.length}</div>
            <div className="childtask-list">
              {childTasks.map(c => (
                <div key={c.id} className="childtask is-link"
                     onClick={() => onDrillChild ? onDrillChild(c.id) : updateProject(p => ({ ...p, selectedTaskId: c.id }))}>
                  <Icon name="GitBranch" size={13} className="childtask__icon" />
                  <span className="childtask__title">{c.title}</span>
                  <StatusPill status={c.status} />
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {task.parentId && (() => {
        const parent = (project?.tasks || []).find(t => t.id === task.parentId);
        if (!parent) return null;
        return (
          <div className="rpanel__section">
            <div className="rpanel__section-label">상위 Task</div>
            <div className="childtask is-link" onClick={() => onNavigateUp ? onNavigateUp() : updateProject(p => ({ ...p, selectedTaskId: parent.id }))}>
              <Icon name="ChevronLeft" size={13} className="childtask__icon" />
              <span className="childtask__title">{parent.title}</span>
            </div>
          </div>
        );
      })()}

      {task.result && (
        <div className="rpanel__section">
          <div className="rpanel__section-label">최근 Result</div>
          <button className="result-preview" onClick={() => setTab && setTab('result')}>
            <div className="result-preview__top">
              <span className={`pill ${task.result.state === 'pending' ? 'pill--waiting' : task.result.state === 'rejected' ? 'pill--conflict' : 'pill--completed'}`}>
                {task.result.state === 'pending' ? '확정 대기' : task.result.state === 'rejected' ? '거부됨' : '확정됨'}
              </span>
              <span className="result-preview__exec">{task.result.execution?.id} · {task.result.execution?.when}</span>
            </div>
            <div className="result-preview__summary">{task.result.summary}</div>
            <div className="result-preview__more">Result 보기 <Icon name="ChevronRight" size={12} /></div>
          </button>
        </div>
      )}

      <div className="rpanel__section">
        <div className="rpanel__section-label">입력 자료 — {task.inputs?.length || 0}</div>
        <div className="kref-list">
          {(task.inputs || []).map((n, i) => (
            <div key={i} className="kref">
              <Icon name="FileText" size={14} className="kref__icon" />
              <span>{n}</span>
              <span className="kref__meta">최근 1일 전</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rpanel__section">
        <div className="rpanel__section-label">출력 자료 — {task.outputs?.length || 0}</div>
        <div className="kref-list">
          {(task.outputs || []).map((n, i) => (
            <div key={i} className="kref">
              <Icon name="FileText" size={14} className="kref__icon" />
              <span>{n}</span>
              {i === 0 && <span className="pill pill--running" style={{ marginLeft: 'auto' }}>draft</span>}
            </div>
          ))}
        </div>
      </div>

      {task.sync === 'conflict' && (
        <div className="rpanel__section">
          <div className="rpanel__section-label">파일 동기화</div>
          <div style={{ padding: 12, borderRadius: 8, background: 'var(--status-conflict-soft)', color: 'var(--color-atomic-red-40)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <Icon name="AlertTriangle" size={16} style={{ marginTop: 2, flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 600 }}>chapter-01.md 외부에서 변경됨</div>
              <div style={{ font: 'var(--typo-label-2)', marginTop: 4 }}>8분 전 외부에서 수정. 앱에서도 같은 자료 편집 중. 자동 덮어쓰기를 하지 않습니다.</div>
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                <button className="btn btn--sm">다시 불러오기</button>
                <button className="btn btn--sm">현재 편집 유지</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const AGENT_SOURCE_LABEL = { template: '템플릿 기본', proposal: '제안에서 배정', user: '사용자 추가' };

function TabAgents({ task, project, updateProject, openModal, extraAgentIds, onEditAgent }) {
  const tpl = WS_DATA.TEMPLATES.find(t => t.id === project.template);
  const defaultAgents = (tpl?.agents || []).map(n => Object.values(WS_DATA.AGENTS).find(a => a.name === n)?.id).filter(Boolean);
  const assigned = task.agents || [];
  const extraAvailable = (extraAgentIds || []).map(id => WS_DATA.AGENTS[id]).filter(Boolean);
  const available = Object.values(WS_DATA.AGENTS).filter(a => !assigned.includes(a.id) && (defaultAgents.includes(a.id) || a.color === tpl?.accent || extraAvailable.includes(a)));

  const metaFor = (id) => task.agentMeta?.[id] || { source: defaultAgents.includes(id) ? 'template' : 'user', inherited: false, edits: { add: [], replace: [], remove: [] } };
  const usedInNames = (id) => project.tasks.filter(t => (t.agents || []).includes(id)).map(t => t.title);

  const toggle = (id, addRemove) => {
    updateProject(p => ({
      ...p,
      tasks: p.tasks.map(t => {
        if (t.id !== task.id) return t;
        if (addRemove === 'add')    return { ...t, agents: [...(t.agents||[]), id] };
        if (addRemove === 'remove') return { ...t, agents: (t.agents||[]).filter(x => x !== id) };
        return t;
      }),
    }));
  };

  return (
    <>
      <div className="rpanel__section">
        <div className="rpanel__section-label">배정된 에이전트 — {assigned.length}개</div>
        {assigned.map((id, i) => {
          const a = getAgent(id);
          if (!a) return null;
          const meta = metaFor(id);
          const edits = hasEdits(meta);
          return (
            <div key={id} className="agent-row is-assigned agent-row--rich">
              <div className="agent-row__avatar" style={{ background: `var(--accent-${a.color}, var(--color-background-section))20`, color: `var(--accent-${a.color}, var(--color-label-strong))`, fontWeight: 700 }}>
                {a.name[0]}
              </div>
              <div className="agent-row__main">
                <div className="agent-row__name">
                  {a.name} 에이전트
                  <span className="agent-row__base">{a.catalogId}@{a.version}</span>
                </div>
                <div className={`agent-row__edits${edits ? ' is-edited' : ''}`}>{editSummary(meta)}</div>
                <div className="agent-row__tags">
                  <span className="agent-row__source">{AGENT_SOURCE_LABEL[meta.source] || '사용자 추가'}</span>
                  {meta.inherited && <span className="agent-row__source agent-row__source--inherit">부모 Task에서 상속됨</span>}
                  {a.updateAvailable && <span className="agent-row__update">{a.updateAvailable} 가능</span>}
                </div>
              </div>
              <div className="agent-row__ops">
                <button className="btn btn--sm" onClick={() => onEditAgent && onEditAgent(task.id, id, { ...meta, usedIn: usedInNames(id) })}>
                  <Icon name="Sliders" size={12} /> 편집
                </button>
                <button className="agent-row__action agent-row__action--remove" onClick={() => toggle(id, 'remove')} title="배정 해제"><Icon name="X" size={14} /></button>
              </div>
            </div>
          );
        })}
        {assigned.length === 0 && (
          <div className="agent-empty">
            <Icon name="Bot" size={18} style={{ color: 'var(--color-label-alternative)' }} />
            <div className="agent-empty__title">아직 Agent가 배정되지 않았습니다</div>
            <div className="agent-empty__sub">시스템에 Task 제안을 요청하거나 Catalog에서 직접 추가할 수 있습니다.</div>
            <div className="agent-empty__actions">
              <button className="btn btn--sm btn--primary" onClick={() => openModal && openModal('task-proposal', { phaseId: task.phaseId })}><Icon name="Sparkles" size={12} /> Task 제안 받기</button>
              <button className="btn btn--sm" onClick={() => available[0] && toggle(available[0].id, 'add')}><Icon name="Plus" size={12} /> Catalog에서 추가</button>
            </div>
          </div>
        )}
      </div>

      <div className="rpanel__section">
        <div className="rpanel__section-label">이 프로젝트에서 사용 가능</div>
        {available.length === 0 ? (
          <div style={{ font: 'var(--typo-label-1-normal)', color: 'var(--color-label-alternative)', padding: 8 }}>
            추가로 배정할 수 있는 에이전트가 없습니다.
          </div>
        ) : available.map(a => (
          <div key={a.id} className="agent-row is-available">
            <div className="agent-row__avatar" style={{ background: `var(--accent-${a.color}, var(--color-background-section))20`, color: `var(--accent-${a.color}, var(--color-label-alternative))` }}>
              {a.name[0]}
            </div>
            <div>
              <div className="agent-row__name">{a.name} 에이전트</div>
              <div className="agent-row__role">{a.role}</div>
            </div>
            <button className="btn btn--sm" onClick={() => toggle(a.id, 'add')}>
              <Icon name="Plus" size={12} /> 배정
            </button>
          </div>
        ))}
      </div>

      <div className="rpanel__section">
        <div style={{ padding: 14, borderRadius: 12, border: '1px dashed var(--color-line-normal-normal)', textAlign: 'center', color: 'var(--color-label-alternative)' }}>
          <Icon name="Bot" size={18} style={{ color: 'var(--color-label-alternative)', marginBottom: 6 }} />
          <div style={{ font: 'var(--typo-label-1-normal)', color: 'var(--color-label-normal)' }}>필요한 에이전트가 없나요?</div>
          <div style={{ font: 'var(--typo-caption-1)', marginTop: 4, marginBottom: 10 }}>이 프로젝트에서만 사용할 새 에이전트를 만들 수 있습니다.</div>
          <button className="btn btn--sm btn--primary" onClick={() => openModal && openModal('add-agent')}>
            <Icon name="Plus" size={12} /> 새 에이전트 만들기
          </button>
        </div>
      </div>
    </>
  );
}

function TabKnowledge({ task }) {
  return (
    <>
      <div className="rpanel__section">
        <div className="rpanel__section-label">사용 자료 — 입력</div>
        <div className="kref-list">
          {(task.inputs || []).map((n, i) => (
            <div key={i} className="kref">
              <Icon name="FileText" size={14} className="kref__icon" />
              <span style={{ flex: 1 }}>{n}</span>
              <Icon name="ChevronRight" size={14} style={{ color: 'var(--color-label-assistive)' }} />
            </div>
          ))}
        </div>
      </div>
      <div className="rpanel__section">
        <div className="rpanel__section-label">생성·갱신될 자료 — 출력</div>
        <div className="kref-list">
          {(task.outputs || []).map((n, i) => (
            <div key={i} className="kref">
              <Icon name="FileText" size={14} className="kref__icon" />
              <span style={{ flex: 1 }}>{n}</span>
              {i === 0 && <span className="pill pill--running">draft</span>}
            </div>
          ))}
        </div>
      </div>
      <div className="rpanel__section">
        <div className="rpanel__section-label">관련 프로젝트 메모리</div>
        <div style={{ padding: 12, borderRadius: 8, background: 'var(--color-background-section)', font: 'var(--typo-label-1-reading)', color: 'var(--color-label-normal)' }}>
          "사용자는 도입부에 일상 디테일을 먼저 두고, 결론을 끝에 한 줄로 정리하는 흐름을 선호한다."
          <div style={{ marginTop: 6, font: 'var(--typo-caption-1)', color: 'var(--color-label-alternative)' }}>
            출처 — 전체 구성 설계 · 어제 22:10
          </div>
        </div>
      </div>
    </>
  );
}

function TabRun({ task, project, updateProject, onFinish, onOpenConsole }) {
  const running = task.status === 'running';
  const currentStep = (task.steps || []).find(s => s.status === 'running');
  const currentAgent = currentStep ? getAgent(currentStep.agent) : null;
  // S07 "남은 질문" 사용자 선택 — 화면 한정 로컬 상태(데이터 모델 무변경).
  const [answered, setAnswered] = useSt(null);

  return (
    <>
      <button className="console-open-link" onClick={() => onOpenConsole && onOpenConsole(task.id)}>
        <Icon name="Maximize" size={13} /> 콘솔에서 자세히 보기
        <span className="console-open-link__sub">도구·파일·허용 이벤트와 에이전트별 요청/응답을 대화형으로</span>
        <Icon name="ChevronRight" size={14} style={{ marginLeft: 'auto' }} />
      </button>
      <div className={`run-card ${running ? 'run-card--active' : ''}`}>
        <div className="run-card__title">
          {running ? (
            <>
              <span className="dot dot--running" /> 1장 초안 작성 중
            </>
          ) : (
            <>실행 준비됨</>
          )}
        </div>
        <div className="run-card__sub">
          {running && currentStep ? (
            <>{currentAgent?.name || '시스템'} 에이전트가 <strong>{currentStep.name}</strong> 단계를 수행하고 있습니다.</>
          ) : (
            '입력 자료와 에이전트가 준비되어 있습니다. 실행 버튼을 누르면 단계가 순서대로 진행됩니다.'
          )}
        </div>
        {running && <div className="run-card__meta">진행 시간 3분 12초 · 단계 3 / {task.steps?.length || 6}</div>}
      </div>

      {running && (
        <>
          <div className="rpanel__section">
            <div className="rpanel__section-label">사용 중 자료</div>
            <div className="kref-list">
              {(task.inputs || []).map((n, i) => (
                <div key={i} className="kref">
                  <Icon name="FileText" size={14} className="kref__icon" />
                  <span>{n}</span>
                  <span className="kref__meta">읽음</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rpanel__section">
            <div className="rpanel__section-label">생성 중 산출물</div>
            <div className="kref" style={{ background: 'rgba(0,94,235,0.06)', color: 'var(--color-label-strong)' }}>
              <Icon name="FileText" size={14} style={{ color: 'var(--color-atomic-blue-40)' }} />
              <span>chapter-01 draft</span>
              <span className="pill pill--running pill--animated" style={{ marginLeft: 'auto' }}>작성 중</span>
            </div>
          </div>

          <div className="rpanel__section">
            <div className="rpanel__section-label">완료 후 업데이트될 자료</div>
            <div className="kref-list">
              <div className="kref">
                <Icon name="FileText" size={14} className="kref__icon" />
                <span>챕터/1장</span>
                <span className="kref__meta">덮어쓰기 — 승인 필요</span>
              </div>
              <div className="kref">
                <Icon name="FileText" size={14} className="kref__icon" />
                <span>비평 메모</span>
                <span className="kref__meta">추가</span>
              </div>
              <div className="kref">
                <Icon name="FileText" size={14} className="kref__icon" />
                <span>퇴고 이력</span>
                <span className="kref__meta">추가</span>
              </div>
            </div>
          </div>

          <div className="rpanel__section">
            <div className="rpanel__section-label">남은 질문</div>
            <div style={{ padding: 12, borderRadius: 8, background: 'var(--status-waiting-soft)', color: 'var(--color-atomic-orange-40)' }}>
              <div style={{ fontWeight: 600 }}>이 챕터에서 "회사"라는 단어를 직접 쓸까요, "조직"으로 바꿀까요?</div>
              {answered ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, font: 'var(--typo-label-1-normal)' }}>
                  <Icon name="Check" size={14} /> 기록됨 — {answered}
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  <button className="btn btn--sm" onClick={() => setAnswered('"회사" 유지')}>"회사" 유지</button>
                  <button className="btn btn--sm" onClick={() => setAnswered('"조직"으로')}>"조직"으로</button>
                </div>
              )}
            </div>
          </div>

          <div className="rpanel__section">
            <button className="btn btn--primary" style={{ width: '100%', justifyContent: 'center' }} onClick={onFinish}>
              <Icon name="CheckCircle" size={14} /> 실행 완료 처리 → Result
            </button>
            <div style={{ font: 'var(--typo-caption-1)', color: 'var(--color-label-alternative)', marginTop: 6, textAlign: 'center' }}>
              실행이 끝나면 Result(작업 요약·자료 변경)가 만들어집니다.
            </div>
          </div>
        </>
      )}

      {!running && task.status === 'completed' && (
        <div className="run-card">
          <div className="run-card__title"><Icon name="CheckCircle" size={16} style={{ color: 'var(--color-status-positive)' }} /> 마지막 실행 완료됨</div>
          <div className="run-card__sub">5분 12초 만에 완료. 산출물 3개, 메모리 1개, 승인 대기 1개가 생성되었습니다.</div>
          <div className="run-card__meta">2시간 전 · session #214</div>
        </div>
      )}
    </>
  );
}

// ─────────────────────── S18: Result View ───────────────────────

const OP_META = {
  create: { label: '새 파일' },
  update: { label: '업데이트' },
  append: { label: '내용 추가' },
  delete: { label: '삭제' },
};

function TabResult({ task, updateProject, setTab }) {
  const r = task.result;
  if (!r) return null;
  const pending = r.state === 'pending';

  const confirm = () => updateProject(p => ({
    ...p, tasks: p.tasks.map(t => t.id === task.id ? { ...t, status: 'completed', result: { ...t.result, state: 'confirmed' } } : t),
  }));
  const reject = () => updateProject(p => ({
    ...p, tasks: p.tasks.map(t => t.id === task.id ? { ...t, status: 'ready', result: { ...t.result, state: 'rejected' } } : t),
  }));

  return (
    <>
      <div className={`result-banner result-banner--${r.state}`}>
        <Icon name={r.state === 'confirmed' ? 'CheckCircle' : r.state === 'rejected' ? 'X' : 'Inbox'} size={14} />
        {r.state === 'confirmed' && '확정 완료 — Task 완료됨'}
        {r.state === 'pending' && '확정 대기 — 검토 후 확정하세요'}
        {r.state === 'rejected' && '거부됨 — 재실행할 수 있습니다'}
        <span className="result-banner__exec">{r.execution?.id} · {r.execution?.when}</span>
      </div>

      <div className="rpanel__section">
        <div className="rpanel__section-label">작업 요약</div>
        <div className="result-summary">{r.summary}</div>
      </div>

      <div className="rpanel__section">
        <div className="rpanel__section-label">자료 변경 — {r.changelog?.length || 0}</div>
        <div className="result-changelog">
          {(r.changelog || []).map((c, i) => (
            <div key={i} className="result-change">
              <span className={`op-badge op-badge--${c.op}`}>{OP_META[c.op]?.label || c.op}</span>
              <div className="result-change__body">
                <div className="result-change__target">{c.target}</div>
                <div className="result-change__note">{c.note}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {r.artifacts?.length > 0 && (
        <div className="rpanel__section">
          <div className="rpanel__section-label">신규 산출물 — {r.artifacts.length}</div>
          <div className="kref-list">
            {r.artifacts.map((a, i) => (
              <div key={i} className="kref kref--link">
                <Icon name="FileText" size={14} className="kref__icon" />
                <span style={{ flex: 1 }}>{a.name}</span>
                <Icon name="ChevronRight" size={14} style={{ color: 'var(--color-label-assistive)' }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {r.decision && (
        <div className="rpanel__section">
          <div className="rpanel__section-label">결정</div>
          <div className="result-decision"><Icon name="Check" size={14} /> {r.decision}</div>
        </div>
      )}

      <div className="rpanel__section">
        <div className="rpanel__section-label">Memory 후보</div>
        {(r.memoryCandidates || []).map((m, i) => (
          <div key={i} className="result-memory">
            <span className={`pill ${m.scope === 'user' ? 'pill--waiting' : 'pill--completed'}`}>
              {m.scope === 'user' ? 'User · 승인 필요' : 'Project · 자동'}
            </span>
            <div className="result-memory__text">{m.text}</div>
          </div>
        ))}
      </div>

      <div className="rpanel__section">
        <div className="rpanel__section-label">Source Execution</div>
        <div className="result-exec">
          <div>{r.execution?.id} · {r.execution?.when} · {(r.execution?.agentNames || []).join(', ')}</div>
          <div className="result-exec__inputs">입력 자료 — {(r.execution?.inputs || []).join(' · ') || '없음'}</div>
        </div>
      </div>

      {pending ? (
        <div className="result-actions">
          <button className="btn btn--lg btn--primary" onClick={confirm}><Icon name="Check" size={14} /> 확정 (Task 완료)</button>
          <button className="btn" onClick={confirm}>부분 승인</button>
          <button className="btn btn--danger" onClick={reject}>거부</button>
        </div>
      ) : r.state === 'rejected' ? (
        <div className="result-actions">
          <button className="btn btn--primary" onClick={() => setTab('run')}><Icon name="Play" size={14} /> 다시 실행</button>
        </div>
      ) : null}
    </>
  );
}

function TabHistory({ task }) {
  const sessions = [
    { id: 's3', when: '오늘 12:14', status: 'running',   agent: '글 작성',   result: '진행 중 — 3 / 6 단계' },
    { id: 's2', when: '어제 21:08', status: 'completed', agent: '비평',     result: '비평 메모 v2 생성' },
    { id: 's1', when: '어제 17:42', status: 'completed', agent: '글 작성',   result: '초안 v1 생성 — superseded' },
  ];
  return (
    <div className="rpanel__section">
      <div className="rpanel__section-label">실행 이력</div>
      {sessions.map(s => (
        <div key={s.id} className="run-card" style={{ marginBottom: 8 }}>
          <div className="run-card__title">
            <StatusPill status={s.status} animated={s.status === 'running'} />
            {s.agent} 에이전트
          </div>
          <div className="run-card__sub">{s.result}</div>
          <div className="run-card__meta">{s.when} · {s.id}</div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────── S20: Task 실행 콘솔 (Task Execution Console) ───────────────────────
// 고급 사용자가 Task 실행 내부 동작(도구·파일·허용·에이전트 요청/응답)을 대화형으로 보고
// 실행 진행자에게 자연어로 조율하는 포커스 모드. 정적 프로토타입이라 이벤트 스트림은 스크립트.

const CIRCLED = ['①','②','③','④','⑤','⑥','⑦','⑧','⑨'];

const CEVENT_META = {
  conductor:    { icon: 'Workflow',      label: '실행 진행자', cls: 'conductor' },
  user:         { icon: null,            label: '나',          cls: 'user' },
  step:         { icon: 'ChevronRight',  label: '단계',        cls: 'step' },
  agent_request:{ icon: 'Send',          label: '실행 요청',    cls: 'request' },
  agent_result: { icon: 'CheckCircle',   label: '완료 응답',    cls: 'result' },
  tool:         { icon: 'Sliders',       label: '도구',        cls: 'tool' },
  file:         { icon: 'FileText',      label: '자료',        cls: 'file' },
  reasoning:    { icon: 'Brain',         label: '추론',        cls: 'reasoning' },
  permission:   { icon: 'AlertTriangle', label: '허용 요청',    cls: 'permission' },
  clarification:{ icon: 'Inbox',         label: '질문',        cls: 'clarification' },
  artifact:     { icon: 'FileText',      label: '산출물',      cls: 'artifact' },
  error:        { icon: 'AlertTriangle', label: '오류',        cls: 'error' },
};

// 실행 중 에이전트 목록 + 단계 기반 상태(실행 중 / 완료 / 대기).
function consoleAgents(task) {
  const steps = task.steps || [];
  return (task.agents || []).map(id => {
    const mine = steps.filter(s => s.agent === id);
    let status = 'pending';
    if (mine.some(s => s.status === 'running')) status = 'running';
    else if (mine.length && mine.every(s => s.status === 'completed')) status = 'completed';
    return { id, status };
  });
}

// 스크립트 이벤트 스트림(데모). 실제 AI 실행은 없음 — 정적 프로토타입.
// 각 이벤트는 level('task'|'agent')을 갖는다.
//  - level 'task'(오케스트레이션): State A에 표시. 진행자↔에이전트 의뢰/응답·단계·대화·사용자 개입(허용/질문).
//  - level 'agent'(에이전트 내부): 드릴인(State B)에서만. 도구·파일·추론·진행 중 산출.
//  - 허용/질문/의뢰/응답은 agent도 함께 가져 드릴인에도 표시되고, State A엔 귀속 표시로 bubble up.
function buildConsoleEvents(task) {
  const ev = [];
  const names = (task.agents || []).map(a => getAgent(a)?.name).filter(Boolean);
  ev.push({ id:'c0', level:'task', kind:'conductor', text:`"${task.title}" 실행을 시작합니다.${names.length>1?` ${names.join(' → ')} 순서로 각 에이전트를 조율할게요.`:''}` });

  const steps = task.steps || [];
  const runningStep = steps.find(s => s.status === 'running');
  const firstAgentId = runningStep?.agent || (task.agents || [])[0];
  const firstAgent = getAgent(firstAgentId);
  const aname = firstAgent ? `${firstAgent.name} 에이전트` : '에이전트';
  const idxOf = (s) => CIRCLED[steps.indexOf(s)] || (steps.indexOf(s) + 1);

  const doneSteps = steps.filter(s => s.status === 'completed');
  doneSteps.forEach((s, i) => ev.push({ id:'s'+i, level:'task', kind:'step', agent:s.agent, text:`${idxOf(s)} ${s.name}`, meta:'완료' }));

  if (runningStep && firstAgent) {
    // 의뢰(Task 레벨 + 드릴인)
    ev.push({ id:'req1', level:'task', kind:'agent_request', agent:firstAgentId,
      text:`${aname}에 의뢰 — "${task.objective || runningStep.name}"`,
      meta: task.inputs?.length ? `전달 입력: ${task.inputs.join(', ')}` : null });
    ev.push({ id:'st1', level:'task', kind:'step', agent:firstAgentId, text:`${idxOf(runningStep)} ${runningStep.name} 진행 중`, meta:aname });

    // 에이전트 내부(드릴인 전용)
    ev.push({ id:'f1', level:'agent', kind:'file', agent:firstAgentId, text:`${(task.inputs || []).slice(0,2).join(', ') || '프로젝트 자료'} 읽음`, meta:'읽기 · 버전 기록됨' });
    ev.push({ id:'t1', level:'agent', kind:'tool', agent:firstAgentId, text:`web.search("${task.title} 참고 사례")`, meta:'→ 12건 수집' });
    ev.push({ id:'rs1', level:'agent', kind:'reasoning', agent:firstAgentId, text:`도입부를 사례 중심으로 재구성하는 중 — 본문 4절 구성 검토` });
    ev.push({ id:'art1', level:'agent', kind:'artifact', agent:firstAgentId, text:`${(task.outputs || ['산출물'])[0]} 작성 중 (1,200자)` });

    // 사용자 개입 필요 → Task 레벨로 bubble up(귀속) + 드릴인에도 표시
    ev.push({ id:'p1', level:'task', kind:'permission', agent:firstAgentId, perm:true, text:`외부에서 찾은 자료의 출처 링크를 본문에 삽입할까요?`, meta:'외부 자료 인용 — 위험도 낮음' });
    ev.push({ id:'q1', level:'task', kind:'clarification', agent:firstAgentId, text:`이 글에서 "회사"라는 단어를 그대로 쓸까요, "조직"으로 바꿀까요?`, choices:['"회사" 유지','"조직"으로'] });

    // 완료 응답: Task 레벨엔 rollup 한 줄, 드릴인엔 full result
    ev.push({ id:'ar1', level:'task', kind:'agent_result', agent:firstAgentId,
      text:`${aname} 완료 응답`,
      rollup:`자료 ${task.inputs?.length || 0}건 참조 · 도구 1회 · ${(task.outputs || ['산출물'])[0]} 생성`,
      result:[`${(task.outputs || ['산출물'])[0]} 생성 (1,200자)`, '도입부를 사례 중심으로 재구성, 본문 4절 구성'] });
  }

  const pendingNames = (task.agents || []).filter(id => {
    const mine = steps.filter(s => s.agent === id);
    return mine.length && mine.every(s => s.status === 'pending');
  }).map(id => getAgent(id)?.name).filter(Boolean);
  if (pendingNames.length) ev.push({ id:'c1', level:'task', kind:'conductor', text:`초안이 끝나면 ${pendingNames.join(', ')} 에이전트를 이어서 조율할게요. 각 완료 응답(Result)은 최종 Task Result로 모읍니다.` });

  return ev;
}

function ConsoleEvent({ ev, resolved, onResolve, view }) {
  const m = CEVENT_META[ev.kind] || CEVENT_META.conductor;
  if (ev.kind === 'conductor' || ev.kind === 'user') {
    return (
      <div className={`cmsg cmsg--${m.cls}`}>
        <div className="cmsg__role">{m.label}</div>
        <div className="cmsg__text">{ev.text}</div>
      </div>
    );
  }
  // Task 레벨에서 다른 에이전트로 bubble up된 허용/질문은 어느 에이전트인지 귀속 표시.
  const attrAgent = view === 'task' && ev.agent && (ev.kind === 'permission' || ev.kind === 'clarification') ? getAgent(ev.agent) : null;
  return (
    <div className={`cevent cevent--${m.cls}`}>
      <span className="cevent__icon">{m.icon ? <Icon name={m.icon} size={13} /> : null}</span>
      <div className="cevent__body">
        <div className="cevent__line">
          <span className="cevent__kind">{m.label}</span>
          {attrAgent && <span className="cevent__attr">{attrAgent.name} 에이전트</span>}
          <span className="cevent__text">{ev.text}</span>
          {ev.kind === 'artifact' && <span className="pill pill--running pill--animated cevent__pill">작성 중</span>}
        </div>
        {ev.meta && <div className="cevent__meta">{ev.meta}</div>}
        {ev.kind === 'agent_result' && (
          view === 'task'
            ? (ev.rollup && (
                <div className="cevent__rollup">{ev.rollup} <span className="cevent__result-converge">→ Task Result로 수렴</span></div>
              ))
            : (ev.result && (
                <ul className="cevent__result">
                  {ev.result.map((r, i) => <li key={i}>{r}</li>)}
                  <li className="cevent__result-converge">→ Task Result로 수렴 (확정은 Result 탭 · S18)</li>
                </ul>
              ))
        )}
        {ev.kind === 'permission' && (resolved ? (
          <div className="cevent__resolved">{resolved === 'allow' ? '허용함' : '거부함'}</div>
        ) : (
          <div className="cevent__actions">
            <button className="btn btn--sm btn--primary" onClick={() => onResolve('allow')}>허용</button>
            <button className="btn btn--sm" onClick={() => onResolve('deny')}>거부</button>
          </div>
        ))}
        {ev.kind === 'clarification' && ev.choices && (resolved ? (
          <div className="cevent__resolved">{resolved} 선택</div>
        ) : (
          <div className="cevent__actions">
            {ev.choices.map((c, i) => <button key={i} className={`btn btn--sm${i === 0 ? ' btn--primary' : ''}`} onClick={() => onResolve(c)}>{c}</button>)}
          </div>
        ))}
      </div>
    </div>
  );
}

// 콘솔에서 보여줄 에이전트 1개의 Result(전체). 데모 — 단계 상태로 진행도 추정.
function consoleAgentResult(task, agentId) {
  const a = getAgent(agentId);
  const steps = (task.steps || []).filter(s => s.agent === agentId);
  let status = 'pending';
  if (steps.some(s => s.status === 'running')) status = 'running';
  else if (steps.length && steps.every(s => s.status === 'completed')) status = 'completed';
  const out0 = (task.outputs || ['산출물'])[0];
  if (status === 'pending') return { status, agent: a };
  return {
    status, agent: a,
    summary: status === 'running'
      ? `${a.name} 에이전트가 "${task.objective || task.title}" 작업을 진행 중입니다. 현재까지의 산출을 정리했습니다.`
      : `${a.name} 에이전트가 "${task.objective || task.title}" 작업을 마쳤습니다.`,
    rollup: `자료 ${task.inputs?.length || 0}건 참조 · 도구 1회 · ${out0} ${status === 'running' ? '작성 중' : '생성'}`,
    artifacts: [{ name: out0 + (status === 'running' ? ' (작성 중)' : '') }],
    changelog: [{ target: out0, op: 'update', note: status === 'running' ? '초안 1,200자 작성 중' : '초안 반영' }],
    decision: null,
  };
}

// 콘솔에서 보여줄 Task Result(구성 중). 에이전트 Result들을 모아 구성. 확정은 S18.
function consoleTaskResult(task) {
  const contributors = (task.agents || []).map(id => consoleAgentResult(task, id));
  const out0 = (task.outputs || ['산출물'])[0];
  return {
    summary: `"${task.title}" 실행이 진행 중입니다. 완료된 에이전트의 응답(Result)을 모아 Task Result를 구성하고 있습니다. 확정은 실행 완료 후 Result(S18)에서 합니다.`,
    contributors,
    changelog: [{ target: out0, op: 'update', note: '글 작성 에이전트 초안 반영(진행 중)' }],
    artifacts: (task.outputs || []).map(n => ({ name: n })),
    decision: null,
  };
}

function ResultChangelog({ items }) {
  return (
    <div className="result-changelog">
      {(items || []).map((c, i) => (
        <div key={i} className="result-change">
          <span className={`op-badge op-badge--${c.op}`}>{OP_META[c.op]?.label || c.op}</span>
          <div className="result-change__body">
            <div className="result-change__target">{c.target}</div>
            <div className="result-change__note">{c.note}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// 드릴인 하단: 그 에이전트의 Result 전체
function AgentResultBlock({ task, agentId }) {
  const r = consoleAgentResult(task, agentId);
  if (r.status === 'pending') {
    return <div className="agent-result agent-result--pending">아직 실행 전 — 이 에이전트는 차례를 기다리는 중입니다. 실행되면 완료 응답(Result)이 여기 쌓입니다.</div>;
  }
  return (
    <div className="agent-result">
      <div className="agent-result__head">
        <Icon name="CheckCircle" size={14} /> 이 에이전트의 Result
        <span className={`pill ${r.status === 'running' ? 'pill--running' : 'pill--completed'}`} style={{ marginLeft: 'auto' }}>{r.status === 'running' ? '진행 중' : '완료'}</span>
      </div>
      <div className="result-summary">{r.summary}</div>
      <ResultChangelog items={r.changelog} />
      {r.artifacts?.length > 0 && (
        <div className="kref-list" style={{ marginTop: 8 }}>
          {r.artifacts.map((a, i) => (
            <div key={i} className="kref"><Icon name="FileText" size={14} className="kref__icon" /><span>{a.name}</span></div>
          ))}
        </div>
      )}
      <div className="agent-result__converge">→ 이 응답은 실행 진행자가 <strong>Task Result</strong>로 수렴합니다 (확정은 S18).</div>
    </div>
  );
}

// 중앙 Task Result 뷰(구성 중)
function TaskResultPanel({ task, onOpenAgent }) {
  const r = consoleTaskResult(task);
  return (
    <div className="cresult">
      <div className="result-banner result-banner--pending">
        <Icon name="Inbox" size={14} /> 구성 중 — 에이전트 응답을 모으는 중. 확정은 실행 완료 후 Result(S18)에서.
      </div>
      <div className="rpanel__section">
        <div className="rpanel__section-label">작업 요약 (구성 중)</div>
        <div className="result-summary">{r.summary}</div>
      </div>
      <div className="rpanel__section">
        <div className="rpanel__section-label">기여 에이전트 Result — {r.contributors.length}</div>
        {r.contributors.map(c => (
          <div key={c.agent.id} className="contrib">
            <div className="contrib__row">
              <span className="chip__dot" style={{ background: `var(--accent-${c.agent.color}, var(--color-label-alternative))` }} />
              <span className="contrib__name" style={{ color: `var(--accent-${c.agent.color}, var(--color-label-strong))` }}>{c.agent.name} 에이전트</span>
              <span className={`pill ${c.status === 'running' ? 'pill--running' : c.status === 'completed' ? 'pill--completed' : 'pill--pending'}`}>{c.status === 'running' ? '진행 중' : c.status === 'completed' ? '완료' : '대기'}</span>
              <button className="btn btn--sm" style={{ marginLeft: 'auto' }} onClick={() => onOpenAgent(c.agent.id)}>드릴인 보기</button>
            </div>
            {c.summary && <div className="contrib__summary">{c.rollup || c.summary}</div>}
          </div>
        ))}
      </div>
      <div className="rpanel__section">
        <div className="rpanel__section-label">자료 변경 — 누적</div>
        <ResultChangelog items={r.changelog} />
      </div>
      {r.artifacts?.length > 0 && (
        <div className="rpanel__section">
          <div className="rpanel__section-label">신규 산출물 — {r.artifacts.length}</div>
          <div className="kref-list">
            {r.artifacts.map((a, i) => (
              <div key={i} className="kref kref--link">
                <Icon name="FileText" size={14} className="kref__icon" />
                <span style={{ flex: 1 }}>{a.name}</span>
                <Icon name="ChevronRight" size={14} style={{ color: 'var(--color-label-assistive)' }} />
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="cresult__foot">전체 Task Result는 실행 완료 후 <strong>Result 탭(S18)</strong>에서 확정합니다.</div>
    </div>
  );
}

function ExecutionConsoleView({ project, task, updateProject, onClose, onFinish }) {
  const [agentId, setAgentId] = useSt(null);   // null = Task 레벨(State A), 값 있으면 드릴인(State B)
  const [resultOpen, setResultOpen] = useSt(false); // Task Result(구성 중) 뷰
  const [extra, setExtra] = useSt([]);          // 사용자 지시로 추가된 이벤트
  const [resolved, setResolved] = useSt({});    // 권한/질문 해소 상태
  const [draft, setDraft] = useSt('');
  const streamRef = useR(null);

  // 중앙 컨텍스트는 셋 중 하나(상호 배타): Task 흐름 / 에이전트 드릴인 / Task Result.
  const openAgent = (id) => { setResultOpen(false); setAgentId(cur => cur === id ? null : id); };
  const openResult = () => { setAgentId(null); setResultOpen(true); };
  const backToFlow = () => { setAgentId(null); setResultOpen(false); };

  const base = useMe(() => buildConsoleEvents(task), [task.id, task.status]);
  const events = extra.length ? [...base, ...extra] : base;
  // State A(Task 레벨) = 오케스트레이션(level 'task')만. State B(드릴인) = 그 에이전트 이벤트만.
  const visible = agentId ? events.filter(e => e.agent === agentId) : events.filter(e => e.level === 'task');

  useEf(() => { if (streamRef.current) streamRef.current.scrollTop = streamRef.current.scrollHeight; }, [visible.length]);

  const agents = consoleAgents(task);
  const drillAgent = agentId ? getAgent(agentId) : null;
  const drillMeta = agentId ? task.agentMeta?.[agentId] : null;

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const n = extra.length;
    setExtra(x => [...x,
      { id:'u'+n, level:'task', kind:'user', text },
      { id:'cr'+n, level:'task', kind:'conductor', text:`알겠습니다 — ${drillAgent ? `${drillAgent.name} 에이전트에 ` : ''}반영했어요. "${text.length > 30 ? text.slice(0,30)+'…' : text}" 지침을 실행 흐름에 적용합니다.` },
    ]);
    setDraft('');
  };

  return (
    <>
      <div className="exec-console">
        <div className="exec-console__head">
          {resultOpen ? (
            <button className="console-bread" onClick={backToFlow}>
              <Icon name="ChevronLeft" size={14} /> Task 흐름
              <span className="console-bread__sep">›</span>
              <span className="console-bread__cur">Task Result <span className="console-bread__tag">구성 중</span></span>
            </button>
          ) : agentId ? (
            <button className="console-bread" onClick={backToFlow}>
              <Icon name="ChevronLeft" size={14} /> Task 흐름
              <span className="console-bread__sep">›</span>
              <span className="console-bread__cur" style={{ color:`var(--accent-${drillAgent?.color}, var(--color-label-strong))` }}>{drillAgent?.name} 에이전트</span>
            </button>
          ) : (
            <div className="exec-console__title">
              <span className="exec-console__persona"><Icon name="Workflow" size={14} /> 실행 진행자</span>
              <span className="exec-console__goal">{task.title} 실행 흐름 조율 중</span>
            </div>
          )}
          <div className="exec-console__steps" aria-hidden="true">
            {(task.steps || []).map((s, i) => (
              <span key={i} className={`cstep cstep--${s.status}`} title={s.name}>{CIRCLED[i] || i + 1}</span>
            ))}
          </div>
          <button className="btn btn--sm btn--ghost" style={{ marginLeft:'auto' }} onClick={onClose}>
            <Icon name="X" size={14} /> 콘솔 닫기
          </button>
        </div>

        {agentId && drillAgent && !resultOpen && (
          <div className="agent-card">
            <span className="chip__dot" style={{ background:`var(--accent-${drillAgent.color}, var(--color-label-alternative))` }} />
            <span className="agent-card__name">{drillAgent.name} 에이전트</span>
            <span className="agent-row__base">{drillAgent.catalogId}@{drillAgent.version}</span>
            {hasEdits(drillMeta) && <span className="agent-card__edits">+ {editSummary(drillMeta)}</span>}
          </div>
        )}

        {resultOpen ? (
          <TaskResultPanel task={task} onOpenAgent={openAgent} />
        ) : (
          <>
            <div className="cstream" ref={streamRef}>
              {visible.map(e => (
                <ConsoleEvent key={e.id} ev={e} view={agentId ? 'agent' : 'task'} resolved={resolved[e.id]}
                              onResolve={(v) => setResolved(r => ({ ...r, [e.id]: v }))} />
              ))}
              {visible.length === 0 && <div className="cstream__empty">이 에이전트의 작업 기록이 아직 없습니다.</div>}
              {agentId && <AgentResultBlock task={task} agentId={agentId} />}
            </div>

            <div className="console-compose">
              <input value={draft} onChange={e => setDraft(e.target.value)}
                     onKeyDown={e => { if (e.key === 'Enter') send(); }}
                     placeholder="실행 진행자에게 지시 — 예: 작가는 1장 도입부를 짧게" />
              <button className="btn btn--primary btn--sm" onClick={send}><Icon name="Send" size={13} /> 보내기</button>
            </div>
          </>
        )}
      </div>

      <aside className="console-rail">
        <div className="console-rail__head">산출 (Result)</div>
        <button className={`crail-result${resultOpen ? ' is-active' : ''}`} onClick={openResult}>
          <Icon name="Layers" size={14} />
          <div className="crail-result__body">
            <div className="crail-result__title">Task Result <span className="crail-result__tag">구성 중</span></div>
            <div className="crail-result__sub">에이전트 응답을 모은 전체 결과</div>
          </div>
          <Icon name="ChevronRight" size={14} style={{ marginLeft: 'auto', color: 'var(--color-label-assistive)' }} />
        </button>

        <div className="console-rail__head">실행 중 에이전트 · {agents.length}</div>
        <div className="console-rail__list">
          {agents.map(a => {
            const ag = getAgent(a.id);
            if (!ag) return null;
            const meta = STATUS_META[a.status] || {};
            return (
              <button key={a.id} className={`crail-agent${agentId === a.id ? ' is-active' : ''}`}
                      onClick={() => openAgent(a.id)}>
                <span className={`pill__dot dot--${meta.cls || 'pending'}${a.status === 'running' ? ' dot--running' : ''}`} />
                <span className="crail-agent__name" style={{ color:`var(--accent-${ag.color}, var(--color-label-strong))` }}>{ag.name}</span>
                {hasEdits(task.agentMeta?.[a.id]) && <span className="chip__edit-mark" title="원본에서 수정됨">*</span>}
                <span className="crail-agent__status">{a.status === 'running' ? '실행 중' : a.status === 'completed' ? '완료' : '대기'}</span>
              </button>
            );
          })}
          {agents.length === 0 && <div className="console-rail__empty">배정된 에이전트가 없습니다.</div>}
        </div>
        <div className="console-rail__hint">
          <Icon name="Workflow" size={13} /> 에이전트를 고르면 그 에이전트의 도구·파일·추론·완료 응답(Result)을, 위 Task Result에서 전체 결과를 봅니다. 지시는 실행 진행자를 통해 전달돼요.
        </div>
        <div className="console-rail__foot">
          <button className="btn btn--primary" style={{ width:'100%', justifyContent:'center' }} onClick={onFinish}>
            <Icon name="CheckCircle" size={14} /> 실행 완료 처리 → Result
          </button>
        </div>
      </aside>
    </>
  );
}

// ─────────────────────── S08: Knowledge View ───────────────────────

function KnowledgeView({ project, updateProject }) {
  const k = project.knowledge || { tree: [], detail: {} };
  const selectedId = k.selected || k.tree[0]?.id;
  const detail = k.detail?.[selectedId] || {};
  const selectedItem = findInTree(k.tree, selectedId);

  const setSelected = (id) => updateProject(p => ({ ...p, knowledge: { ...p.knowledge, selected: id } }));
  // S08 외부 변경 충돌 해제 — 선택 자료의 sync 플래그를 해제하고 충돌 배지 카운트를 내린다.
  const resolveConflict = () => updateProject(p => {
    const clearTree = (nodes) => nodes.map(n => ({
      ...n,
      sync: n.id === selectedId ? undefined : n.sync,
      children: n.children ? clearTree(n.children) : n.children,
    }));
    return {
      ...p,
      knowledge: {
        ...p.knowledge,
        detail: { ...p.knowledge.detail, [selectedId]: { ...p.knowledge.detail?.[selectedId], sync: 'synced' } },
        tree: clearTree(p.knowledge.tree),
      },
      syncWarning: Math.max(0, (p.syncWarning || 0) - 1),
    };
  });

  return (
    <div className="kview">
      <div className="kview__tree">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px 12px' }}>
          <Icon name="Boxes" size={14} style={{ color: 'var(--color-label-alternative)' }} />
          <div style={{ font: 'var(--typo-label-1-normal)', fontWeight: 600 }}>프로젝트 자료</div>
          <button className="btn btn--icon" style={{ marginLeft: 'auto', width: 24, height: 24 }} title="자료 추가"><Icon name="Plus" size={14} /></button>
        </div>
        {k.tree.map(item => (
          <KnowledgeTreeRow key={item.id} item={item} selectedId={selectedId} onSelect={setSelected} />
        ))}
      </div>

      <div className="kview__main">
        {detail.sync === 'conflict' && (
          <div className="kview__sync-banner">
            <Icon name="AlertTriangle" size={18} />
            <div className="kview__sync-banner-body">
              <strong>외부에서 변경된 파일</strong> — 오늘 11:50에 외부 도구로 수정되었습니다.
              앱에서도 같은 자료 편집 중이어서 자동 덮어쓰기를 하지 않습니다.
            </div>
            <div className="kview__sync-banner-actions">
              <button className="btn btn--sm" onClick={resolveConflict}>다시 불러오기</button>
              <button className="btn btn--sm" onClick={resolveConflict}>비교 후 반영</button>
              <button className="btn btn--sm" onClick={resolveConflict}>현재 편집 유지</button>
            </div>
          </div>
        )}

        <div className="kview__doc-head">
          <div className={`project-card__icon project-card__icon--${TYPE_META[project.template].accent}`} style={{ width: 36, height: 36 }}>
            <Icon name="FileText" size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="kview__doc-title">{detail.name || selectedItem?.name || '자료를 선택하세요'}</div>
            <div className="kview__doc-meta">{detail.path || '—'} · 최근 인덱싱 {detail.lastIndexed || '—'}</div>
          </div>
          <button className="btn btn--sm"><Icon name="Eye" size={14} /> 미리보기</button>
          <button className="btn btn--sm btn--primary" style={{ marginLeft: 8 }}>편집</button>
        </div>

        <div className="kview__doc-body">
          {detail.summary || selectedItem?.name + ' — 요약이 아직 만들어지지 않았습니다.'}
        </div>

        <div className="kview__related">
          <div className="kview__related-card">
            <h4>관련 태스크</h4>
            {(detail.relatedTasks || []).map((t, i) => (
              <div key={i} className="kview__related-row">
                <Icon name="Workflow" size={14} style={{ color: 'var(--color-label-alternative)' }} />
                <span>{t}</span>
              </div>
            ))}
            {!detail.relatedTasks && <div style={{ color: 'var(--color-label-alternative)', font: 'var(--typo-label-1-normal)' }}>—</div>}
          </div>
          <div className="kview__related-card">
            <h4>관련 산출물</h4>
            {(detail.relatedArtifacts || []).map((t, i) => (
              <div key={i} className="kview__related-row">
                <Icon name="FileText" size={14} style={{ color: 'var(--color-label-alternative)' }} />
                <span>{t}</span>
              </div>
            ))}
            {!detail.relatedArtifacts && <div style={{ color: 'var(--color-label-alternative)', font: 'var(--typo-label-1-normal)' }}>—</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function KnowledgeTreeRow({ item, selectedId, onSelect, depth = 0 }) {
  const [open, setOpen] = useSt(true);
  const isFolder = item.type === 'folder';
  const isSelected = item.id === selectedId;

  return (
    <>
      <div className={`kview__tree-row${isSelected ? ' is-selected' : ''}${depth > 0 ? ' is-child' : ''}`}
           onClick={() => { isFolder ? setOpen(o => !o) : onSelect(item.id); }}>
        <span className="kview__tree-icon">
          {isFolder
            ? <Icon name={open ? 'ChevronDown' : 'ChevronRight'} size={14} />
            : <Icon name="FileText" size={14} />}
        </span>
        <span className="kview__tree-name">{item.name}</span>
        {item.sync === 'conflict' && (
          <span className="kview__tree-warn" title="외부 변경됨"><Icon name="AlertTriangle" size={12} /></span>
        )}
      </div>
      {isFolder && open && (item.children || []).map(c => (
        <KnowledgeTreeRow key={c.id} item={c} selectedId={selectedId} onSelect={onSelect} depth={depth + 1} />
      ))}
    </>
  );
}

function findInTree(tree, id) {
  for (const n of tree) {
    if (n.id === id) return n;
    if (n.children) {
      const found = findInTree(n.children, id);
      if (found) return found;
    }
  }
  return null;
}

// Placeholders for tabs not in scope
function ArtifactsPlaceholder({ project }) {
  const tpl = WS_DATA.TEMPLATES.find(t => t.id === project.template);
  return (
    <div style={{ padding: 32, height: '100%', overflow: 'auto' }}>
      <div style={{ font: 'var(--typo-headline-1)', marginBottom: 16 }}>산출물</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        {tpl.artifacts.map((a, i) => (
          <div key={i} className="card card--padded">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Icon name="FileText" size={16} style={{ color: 'var(--color-label-alternative)' }} />
              <div style={{ font: 'var(--typo-headline-2)' }}>{a}</div>
              <span className="pill pill--running" style={{ marginLeft: 'auto' }}>{i === 0 ? 'draft' : 'applied'}</span>
            </div>
            <div style={{ font: 'var(--typo-label-1-reading)', color: 'var(--color-label-alternative)' }}>v{3 - i || 1} · {i === 0 ? '오늘 14:22' : '어제 18:01'}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MemoryPlaceholder({ project }) {
  return (
    <div style={{ padding: 32, height: '100%', overflow: 'auto' }}>
      <div style={{ font: 'var(--typo-headline-1)', marginBottom: 16 }}>프로젝트 메모리</div>
      <div className="card card--padded" style={{ marginBottom: 12 }}>
        <div style={{ font: 'var(--typo-label-2)', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-label-alternative)', marginBottom: 6 }}>자동 저장됨 — Project Memory</div>
        <div style={{ font: 'var(--typo-body-1-reading)' }}>이 프로젝트는 총 8장 구성. 도입부에 일상 디테일을 먼저 두는 흐름을 선호함.</div>
        <div style={{ font: 'var(--typo-caption-1)', color: 'var(--color-label-alternative)', marginTop: 8 }}>출처 — 전체 구성 설계 · 어제 22:10</div>
      </div>
      <div className="card card--padded">
        <div style={{ font: 'var(--typo-label-2)', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-label-alternative)', marginBottom: 6 }}>승인 대기 — User Memory 후보</div>
        <div style={{ font: 'var(--typo-body-1-reading)' }}>사용자는 챕터 초안을 받을 때 핵심 주장과 독자 기대효과를 먼저 요약받는 것을 선호합니다.</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
          <button className="btn btn--sm btn--primary">승인</button>
          <button className="btn btn--sm">이번 프로젝트에만 저장</button>
          <button className="btn btn--sm btn--ghost">거부</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  ProjectView, ProjectHome, PhaseFlowCanvas, AgentFlowCanvas, TaskWorkspace, Breadcrumb, KnowledgeView,
  ExecutionConsoleView, ConsoleEvent, consoleAgents, buildConsoleEvents,
  AgentResultBlock, TaskResultPanel, consoleAgentResult, consoleTaskResult,
});
