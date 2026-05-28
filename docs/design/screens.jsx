// Workspace Home (S01) + Project Create / Template Select (S02)
// Plus the Approval Drawer (S09).

const { useState: useS, useMemo: useM } = React;

// ─────────────────────── S01: Workspace Home ───────────────────────
// (Used as a "fall-back" empty home — main entry is the project view.
//  Reachable via toolbar; not shown by default because we land on a project.)

function WorkspaceHome({ projects, onSelect, onNew, onApprovalClick }) {
  const recent = projects.slice(0, 3);
  return (
    <main className="main">
      <div className="main__header" style={{ paddingBottom: 14 }}>
        <div className="main__title-row">
          <div className="main__title">워크스페이스</div>
          <div className="main__subtitle">진행 중인 개인 프로젝트 {projects.length}개</div>
        </div>
      </div>
      <div className="main__body">
        <div className="home">
          <div className="home__inner">
            <div className="home__row home__row--cards-3">
              {recent.map(p => {
                const meta = TYPE_META[p.template];
                return (
                  <div key={p.id} className="project-card" onClick={() => onSelect(p.id)}>
                    <div className="project-card__top">
                      <div className={`project-card__icon project-card__icon--${meta.accent}`}>
                        <Icon name={meta.icon} size={20} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="project-card__name">{p.name}</div>
                        <div className="project-card__type">{meta.label}</div>
                      </div>
                      {p.favorite && <Icon name="StarFilled" size={14} style={{ color: 'var(--color-atomic-orange-50)' }} />}
                    </div>
                    <div className="project-card__goal">{p.goal}</div>
                    <div className="project-card__foot">
                      <StatusPill status={p.status} animated={p.status === 'active'} />
                      <div className="project-card__stage">{p.stage}</div>
                      {p.waiting > 0 && <span className="sidebar__item-badge">{p.waiting}</span>}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="home__row home__row--two">
              <div className="card card--padded">
                <div className="card__title">
                  진행 중인 태스크
                  <div className="card__title-sub">최근 활동</div>
                </div>
                {projects.flatMap(p =>
                  p.tasks.filter(t => t.status === 'running' || t.status === 'waiting_user').map(t => ({ p, t }))
                ).map(({ p, t }) => {
                  const agents = (t.agents || []).map(getAgent).filter(Boolean);
                  return (
                    <div key={p.id + t.id} className="active-row" onClick={() => onSelect(p.id)} style={{ cursor: 'pointer' }}>
                      <div className="active-row__progress" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="active-row__title">{t.title}</div>
                        <div className="active-row__sub">{p.name} · <TypePill type={p.template} /></div>
                      </div>
                      <div className="active-row__agents">
                        {agents.slice(0,3).map(a => <AgentChip key={a.id} agent={a} />)}
                        {agents.length > 3 && <span className="chip">+{agents.length-3}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="card card--padded">
                <div className="card__title">
                  승인 대기 <span className="tab__badge">{projects.reduce((s,p)=>s+(p.approvals?.length||0),0)}</span>
                  <button className="btn btn--sm btn--ghost" style={{ marginLeft: 'auto' }} onClick={onApprovalClick}>모두 보기</button>
                </div>
                {projects.flatMap(p => (p.approvals || []).slice(0, 1).map(a => ({ p, a }))).slice(0, 2).map(({ p, a }) => (
                  <div key={a.id} className="approval-row" style={{ marginBottom: 8 }}>
                    <div className={`approval-row__icon approval-row__icon--${a.type}`}>
                      <Icon name={a.type === 'memory' ? 'Brain' : a.type === 'conflict' ? 'AlertTriangle' : 'Check'} size={14} />
                    </div>
                    <div className="approval-row__body">
                      <div className="approval-row__title">{a.title}</div>
                      <div className="approval-row__text" style={{ fontSize: 13 }}>{a.body.slice(0, 60)}…</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// ─────────────────────── S02: Project Create ───────────────────────

function ProjectCreate({ onCancel, onCreate }) {
  const [name, setName] = useS('');
  const [goal, setGoal] = useS('');
  const [templateId, setTemplateId] = useS('publishing');
  const [folder, setFolder] = useS('~/Documents/projects/');

  const tpl = WS_DATA.TEMPLATES.find(t => t.id === templateId);

  return (
    <main className="main">
      <div className="main__header" style={{ paddingBottom: 14 }}>
        <div className="main__title-row">
          <div className="main__title">새 프로젝트 만들기</div>
          <div className="main__subtitle">템플릿으로 시작하고, 프로젝트에 맞게 자유롭게 수정합니다.</div>
        </div>
      </div>
      <div className="main__body">
        <div className="create">

          <div className="create__left">
            <div className="field">
              <label className="field__label">프로젝트 이름</label>
              <input className="field__input" value={name} onChange={(e)=>setName(e.target.value)}
                     placeholder={tpl.id === 'publishing' ? '예: 개인 에세이 출판' :
                                  tpl.id === 'novel'      ? '예: 도시 판타지 중편' :
                                                            '예: 로컬 노트 자동 정리 앱'} />
            </div>

            <div className="field">
              <label className="field__label">프로젝트 목표</label>
              <textarea className="field__input field__input--textarea"
                        value={goal} onChange={(e)=>setGoal(e.target.value)}
                        placeholder="이 프로젝트로 무엇을 만들고 싶은지 한두 문장으로 적어주세요." />
              <div className="field__hint">에이전트가 매번 배경 설명 없이도 작업할 수 있도록 사용됩니다.</div>
            </div>

            <div className="field">
              <label className="field__label">프로젝트 유형 템플릿</label>
              <div className="template-grid">
                {WS_DATA.TEMPLATES.map(t => {
                  const m = TYPE_META[t.id];
                  return (
                    <div key={t.id}
                         className={`template-card${templateId === t.id ? ' is-selected' : ''}`}
                         onClick={() => setTemplateId(t.id)}>
                      <div className={`template-card__icon project-card__icon--${m.accent}`}>
                        <Icon name={m.icon} size={20} />
                      </div>
                      <div>
                        <div className="template-card__name">
                          {t.name}<span className="template-card__name-en">{t.en}</span>
                        </div>
                      </div>
                      <div className="template-card__desc">{t.description}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="field">
              <label className="field__label">프로젝트 폴더 위치</label>
              <div className="field__path">
                <Icon name="Folder" size={14} />
                {folder}{(name || '새-프로젝트').replace(/\s+/g, '-')}
                <button className="btn btn--sm btn--ghost" style={{ marginLeft: 'auto' }}>변경</button>
              </div>
            </div>

            <div className="create__local-note">
              <Icon name="Database" size={14} style={{ marginTop: 2, color: 'var(--color-atomic-cyan-40)' }} />
              <div>이 프로젝트의 자료와 실행 이력은 기본적으로 이 기기에 저장됩니다.</div>
            </div>

            <div className="create__foot">
              <button className="btn btn--primary" onClick={() => onCreate({ name, goal, template: templateId, folder })}>프로젝트 만들기</button>
              <button className="btn btn--ghost" onClick={onCancel}>취소</button>
            </div>
          </div>

          <div className="create__right">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
              <div className={`project-card__icon project-card__icon--${tpl.accent}`} style={{ width: 44, height: 44 }}>
                <Icon name={TYPE_META[tpl.id].icon} size={22} />
              </div>
              <div>
                <div style={{ font: 'var(--typo-heading-1)', color: 'var(--color-label-strong)' }}>{tpl.name}</div>
                <div style={{ font: 'var(--typo-caption-1)', color: 'var(--color-label-alternative)' }}>{tpl.en}</div>
              </div>
            </div>
            <p style={{ font: 'var(--typo-body-1-reading)', color: 'var(--color-label-normal)', margin: '12px 0 0' }}>{tpl.description}</p>

            <div className="preview-block">
              <div className="preview-block__title">어떤 작업에 어울리는지</div>
              <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--color-label-normal)' }}>
                {tpl.useCases.map((u, i) => <li key={i} style={{ marginBottom: 4, font: 'var(--typo-label-1-reading)' }}>{u}</li>)}
              </ul>
            </div>

            <div className="preview-block">
              <div className="preview-block__title">기본 태스크 흐름</div>
              <div className="flow-stepper">
                {tpl.flow.map((s, i) => (
                  <React.Fragment key={i}>
                    <span className="flow-stepper__node">{s}</span>
                    {i < tpl.flow.length - 1 && <Icon name="ArrowRight" size={14} className="flow-stepper__arrow" />}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="preview-block">
              <div className="preview-block__title">기본 자료 구조</div>
              <div className="knowledge-tree">
                {tpl.knowledgeSchema.map((k, i) => (
                  <React.Fragment key={i}>
                    <div className="knowledge-tree__row">
                      <span className="knowledge-tree__icon">
                        <Icon name={k.type === 'folder' ? 'Folder' : 'FileText'} size={14} />
                      </span>
                      {k.name}
                    </div>
                    {k.children && k.children.map((c, j) => (
                      <div key={j} className="knowledge-tree__row knowledge-tree__row--child">
                        <span className="knowledge-tree__icon"><Icon name="FileText" size={13} /></span>
                        {c}
                      </div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="preview-block">
              <div className="preview-block__title">기본 에이전트 집합</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {tpl.agents.map((a, i) => (
                  <span key={i} className="chip chip--agent" style={{ color: `var(--accent-${tpl.accent})` }}>
                    <span className="chip__dot" />
                    <span style={{ color: 'var(--color-label-strong)', fontWeight: 500 }}>{a}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="preview-block">
              <div className="preview-block__title">대표 산출물</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {tpl.artifacts.map((a, i) => (
                  <span key={i} className="chip">{a}</span>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 24, padding: '14px 16px', background: 'var(--color-background-section)', borderRadius: 'var(--radius-md)', font: 'var(--typo-label-2)', color: 'var(--color-label-neutral)' }}>
              템플릿은 시작점입니다. 프로젝트 생성 후 캔버스에서 태스크와 에이전트 구성을 자유롭게 수정할 수 있습니다.
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}

// ─────────────────────── S09: Approval Drawer ───────────────────────

function ApprovalDrawer({ open, onClose, projects, onResolve }) {
  const items = projects.flatMap(p => (p.approvals || []).map(a => ({ p, a })));
  return (
    <>
      <div className={`drawer-overlay${open ? ' is-open' : ''}`} onClick={onClose} />
      <aside className={`drawer${open ? ' is-open' : ''}`} role="dialog" aria-label="승인 대기">
        <div className="drawer__head">
          <Icon name="Inbox" size={18} />
          <div className="drawer__title">승인 대기 — {items.length}건</div>
          <button className="btn btn--icon" onClick={onClose} aria-label="닫기"><Icon name="X" size={18} /></button>
        </div>
        <div className="drawer__body">
          {items.length === 0 ? (
            <div className="empty">
              <div className="empty__title">대기 중인 승인이 없습니다</div>
              <div className="empty__sub">태스크 실행 결과로 메모리 저장, 자료 반영, 파일 충돌 처리 요청이 생기면 여기에 표시됩니다.</div>
            </div>
          ) : items.map(({ p, a }) => (
            <div key={p.id + a.id} className="approval-row" style={{ alignItems: 'flex-start' }}>
              <div className={`approval-row__icon approval-row__icon--${a.type}`}>
                <Icon name={a.type === 'memory' ? 'Brain' : a.type === 'conflict' ? 'AlertTriangle' : 'Check'} size={16} />
              </div>
              <div className="approval-row__body">
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                  <span className="pill" style={{ background: 'var(--color-background-section)', color: 'var(--color-label-alternative)' }}>{p.name}</span>
                  {a.impact === 'high' && <span className="pill pill--conflict">영향 큼</span>}
                  {a.impact === 'medium' && <span className="pill pill--waiting">중간 영향</span>}
                  {a.impact === 'low' && <span className="pill pill--completed">낮은 영향</span>}
                </div>
                <div className="approval-row__title">{a.title}</div>
                <div className="approval-row__text" style={{ marginTop: 6, padding: '10px 12px', background: 'var(--color-background-normal-alternative)', borderRadius: 'var(--radius-sm)' }}>
                  {a.type === 'memory' && '"'}{a.body}{a.type === 'memory' && '"'}
                </div>
                <div className="approval-row__reason"><strong>근거 — </strong>{a.reason}</div>
                <div className="approval-row__actions">
                  {a.actions.map((act, i) => (
                    <button key={i}
                            className={`btn btn--sm ${i === 0 ? 'btn--primary' : i === a.actions.length-1 && a.type !== 'apply' ? 'btn--ghost' : ''}`}
                            onClick={() => onResolve(p.id, a.id)}>
                      {act}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}

window.WorkspaceHome = WorkspaceHome;
window.ProjectCreate = ProjectCreate;
window.ApprovalDrawer = ApprovalDrawer;
