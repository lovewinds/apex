// proposal.jsx — S16 Task 제안 검토 (ProposalReview) + S19 Project Architect Assistant.
// Main = S16 카드 리스트, Right Panel = S19 Assistant. Canvas와 같은 2열 그리드에 마운트된다.
// 로드 순서: project-view.jsx 다음, app.jsx 전.

const { useState: usePr, useRef: usePrRef, useEffect: usePrEf } = React;

const CIRC = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'];

// ─────────────────────── pure helpers ───────────────────────

// 실행 흐름 = agents 실행 순서 + 결과 정리 (R0는 선형).
function proposalFlow(task) {
  const names = (task.agents || []).map(a => getAgent(a.agentId)?.name || '에이전트');
  return [...names, '결과 정리'];
}

// 자연어 수정/스크립트가 제안 tasks 배열에 적용하는 단일 진입점.
function applyProposalEdit(tasks, apply) {
  return tasks.map(t => {
    if (t.id !== apply.taskId) return t;
    let nt = { ...t, agents: t.agents.map(a => ({ ...a, delta: { ...a.delta } })) };
    if (apply.rename) nt.name = apply.rename;
    if (apply.addInstruction && apply.agentId) {
      nt.agents = nt.agents.map(a => a.agentId === apply.agentId
        ? { ...a, delta: { ...a.delta, add: [...(a.delta.add || []), apply.addInstruction] } }
        : a);
    }
    if (apply.addAgentId && !nt.agents.some(a => a.agentId === apply.addAgentId)) {
      nt.agents = [...nt.agents, { agentId: apply.addAgentId, delta: { add: [], replace: [], remove: [] } }];
    }
    return nt;
  });
}

// 메시지 텍스트의 "②번" 패턴을 클릭 가능한 anchor로.
function renderAnchors(text, onAnchor) {
  const parts = String(text).split(/([①②③④⑤⑥⑦⑧⑨])번/);
  return parts.map((seg, i) => {
    const idx = CIRC.indexOf(seg);
    if (idx >= 0 && i % 2 === 1) {
      return <button key={i} className="amsg__anchor" onClick={() => onAnchor && onAnchor(idx)}>{seg}번</button>;
    }
    return <span key={i}>{seg}</span>;
  });
}

// ─────────────────────── S16: Proposal Review ───────────────────────

function ProposalReview({ proposal, setProposal, onEditAgent, onConfirm, onReject, onRePropose }) {
  const [editingId, setEditingId] = usePr(null);
  const cardRefs = usePrRef({});

  usePrEf(() => {
    const el = proposal.highlightId && cardRefs.current[proposal.highlightId];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [proposal.highlightId]);

  const mutateTask = (taskId, fn) =>
    setProposal(p => ({ ...p, tasks: p.tasks.map(t => t.id === taskId ? fn(t) : t) }));

  const activeCount = proposal.tasks.filter(t => !t.excluded).length;

  return (
    <div className="proposal">
      <div className="proposal__context">
        <Icon name="Sparkles" size={15} />
        <span><strong>{proposal.containerName}</strong>의 하위 Task 제안</span>
        <span className="proposal__draft-tag">초안</span>
      </div>

      <div className="proposal__list">
        {proposal.tasks.map((t, i) => {
          const cls = ['proposal-card',
            t.excluded ? 'is-excluded' : '',
            proposal.highlightId === t.id ? 'is-pulse' : '',
            editingId === t.id ? 'is-editing' : ''].filter(Boolean).join(' ');
          return (
            <div key={t.id} ref={el => (cardRefs.current[t.id] = el)} className={cls}>
              {editingId === t.id ? (
                <ProposalCardEdit task={t} index={i} mutateTask={mutateTask}
                                  onEditAgent={onEditAgent} onDone={() => setEditingId(null)} />
              ) : (
                <ProposalCardCompact task={t} index={i}
                                     onEdit={() => setEditingId(t.id)}
                                     onToggleExclude={() => mutateTask(t.id, x => ({ ...x, excluded: !x.excluded }))} />
              )}
            </div>
          );
        })}
      </div>

      <div className="proposal__actionbar">
        <div className="proposal__actionbar-hint">{activeCount}개 Task · 확정하면 캔버스에 추가됩니다</div>
        <button className="btn btn--sm btn--danger" onClick={onReject}>전부 거부</button>
        <button className="btn btn--sm" onClick={onRePropose}><Icon name="RefreshCw" size={13} /> 다시 제안 요청</button>
        <button className="btn btn--sm" onClick={onConfirm}>모두 그대로 받기</button>
        <button className="btn btn--sm btn--primary" onClick={onConfirm}><Icon name="Check" size={13} /> 수정 후 확정</button>
      </div>
    </div>
  );
}

function ProposalAgentChips({ task }) {
  return (
    <div className="proposal-card__agents">
      {task.agents.map(a => {
        const ag = getAgent(a.agentId);
        return (
          <span key={a.agentId} className="prop-agent" style={{ color: `var(--accent-${ag?.color}, var(--color-label-alternative))` }}>
            <span className="chip__dot" />
            <span className="prop-agent__name">{ag?.name}</span>
            <span className="prop-agent__base">{ag?.catalogId}@{ag?.version}</span>
            {hasDelta(a) && <span className="chip__delta-mark" title="원본에서 변형됨 (delta)">*</span>}
          </span>
        );
      })}
    </div>
  );
}

function ProposalCardCompact({ task, index, onEdit, onToggleExclude }) {
  return (
    <>
      <div className="proposal-card__head">
        <span className="proposal-card__num">{CIRC[index] || index + 1}</span>
        <div className="proposal-card__title">{task.name}</div>
        <div className="proposal-card__actions">
          {!task.excluded && (
            <button className="btn btn--sm" onClick={onEdit}><Icon name="Pencil" size={12} /> 수정</button>
          )}
          <button className="btn btn--sm btn--ghost" onClick={onToggleExclude}>
            {task.excluded ? '복원' : '제외'}
          </button>
        </div>
      </div>
      {!task.excluded && (
        <>
          <ProposalAgentChips task={task} />
          <div className="proposal-card__flow">
            <Icon name="GitBranch" size={11} /> {proposalFlow(task).join(' → ')}
          </div>
        </>
      )}
    </>
  );
}

function ProposalCardEdit({ task, index, mutateTask, onEditAgent, onDone }) {
  const existing = task.agents.map(a => a.agentId);
  return (
    <>
      <div className="proposal-card__head">
        <span className="proposal-card__num">{CIRC[index] || index + 1}</span>
        <div className="proposal-card__title proposal-card__title--editing">편집 중</div>
        <div className="proposal-card__actions">
          <button className="btn btn--sm btn--ghost" onClick={onDone}>취소</button>
          <button className="btn btn--sm btn--primary" onClick={onDone}>완료</button>
        </div>
      </div>

      <div className="proposal-form">
        <div className="field">
          <label className="field__label">이름</label>
          <input className="field__input" value={task.name}
                 onChange={e => mutateTask(task.id, x => ({ ...x, name: e.target.value }))} />
        </div>
        <div className="field">
          <label className="field__label">목표 <span className="field__optional">(선택)</span></label>
          <textarea className="field__input field__input--textarea" value={task.objective || ''}
                    onChange={e => mutateTask(task.id, x => ({ ...x, objective: e.target.value }))} />
        </div>

        <div className="field">
          <label className="field__label">Agents (실행 순서)</label>
          {task.agents.map((a, ai) => {
            const ag = getAgent(a.agentId);
            return (
              <div key={a.agentId} className="prop-agent-row">
                <span className="prop-agent-row__grip" title="순서 변경"><Icon name="Grip" size={14} /></span>
                <span className="prop-agent-row__num">{ai + 1}</span>
                <div className="prop-agent-row__main">
                  <div className="prop-agent-row__name">
                    {ag?.name} <span className="prop-agent-row__base">{ag?.catalogId}@{ag?.version}</span>
                  </div>
                  {hasDelta(a) && <div className="prop-agent-row__delta">{deltaSummary(a)}</div>}
                </div>
                <button className="btn btn--sm" onClick={() => onEditAgent(task.id, a)}>
                  <Icon name="Sliders" size={12} /> 원본+delta 편집
                </button>
                <button className="btn btn--icon" title="제거"
                        onClick={() => mutateTask(task.id, x => ({ ...x, agents: x.agents.filter(y => y.agentId !== a.agentId) }))}>
                  <Icon name="X" size={14} />
                </button>
              </div>
            );
          })}
          <ProposalAgentPicker existing={existing}
            onAdd={id => mutateTask(task.id, x => x.agents.some(y => y.agentId === id) ? x
              : ({ ...x, agents: [...x.agents, { agentId: id, delta: { add: [], replace: [], remove: [] } }] }))} />
        </div>

        <div className="field">
          <label className="field__label">실행 흐름</label>
          <div className="proposal-card__flow proposal-card__flow--form">
            <Icon name="GitBranch" size={11} /> {proposalFlow(task).join(' → ')}
          </div>
          <button className="btn btn--sm btn--ghost proposal-form__r1" disabled>▸ 병렬/분기로 바꾸기 (R1)</button>
        </div>

        <div className="proposal-form__io">
          <div>입력 자료 <span className="proposal-form__io-empty">(선택, 비어 있음)</span></div>
          <div>출력 자료 <span className="proposal-form__io-empty">(선택, 비어 있음)</span></div>
        </div>
      </div>
    </>
  );
}

function ProposalAgentPicker({ existing, onAdd }) {
  const [open, setOpen] = usePr(false);
  const candidates = Object.values(WS_DATA.AGENTS).filter(a => !existing.includes(a.id));
  return (
    <div className="prop-add-agent">
      <button className={`btn btn--sm${open ? ' is-open' : ''}`} onClick={() => setOpen(o => !o)}>
        <Icon name="Plus" size={12} /> Catalog에서 Agent 추가
      </button>
      {open && (
        <div className="prop-add-agent__menu">
          {candidates.map(a => (
            <button key={a.id} className="prop-add-agent__item" onClick={() => { onAdd(a.id); setOpen(false); }}>
              <span style={{ color: `var(--accent-${a.color}, var(--color-label-alternative))` }}>●</span>
              <span className="prop-add-agent__name">{a.name}</span>
              <span className="prop-add-agent__base">{a.catalogId}@{a.version}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────── S19: Project Architect Assistant ───────────────────────

function ArchitectAssistant({ proposal, setProposal }) {
  const [draft, setDraft] = usePr('');
  const scrollRef = usePrRef(null);
  const usedScript = proposal.usedScript || [];

  usePrEf(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [proposal.messages.length, proposal.archived]);

  const pulse = (taskId) => {
    if (!taskId) return;
    setProposal(p => ({ ...p, highlightId: taskId }));
    setTimeout(() => setProposal(p => (p.highlightId === taskId ? { ...p, highlightId: null } : p)), 1500);
  };

  const runScript = (step) => {
    setProposal(p => ({
      ...p,
      tasks: applyProposalEdit(p.tasks, step.apply),
      messages: [...p.messages, { role: 'user', text: step.prompt }, { role: 'system', text: step.reply }],
      usedScript: [...(p.usedScript || []), step.id],
    }));
    pulse(step.apply.taskId);
  };

  const sendFree = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    setProposal(p => ({
      ...p,
      messages: [...p.messages, { role: 'user', text },
        { role: 'system', text: 'Task 제안 요청 처리에 집중되어 있어요. 위 제안 칩을 누르거나 왼쪽 카드에서 직접 수정해 주세요.' }],
    }));
  };

  const onAnchor = (idx) => pulse(proposal.tasks[idx]?.id);
  const remaining = (WS_DATA.PROPOSAL_DEMO.script || []).filter(s => !usedScript.includes(s.id));

  return (
    <aside className="rpanel assistant">
      <div className="assistant__head">
        <div className="assistant__persona"><Icon name="Sparkles" size={14} /> Project Architect</div>
        <div className="assistant__ctx">Task: {proposal.containerName}</div>
      </div>

      <div className="assistant__msgs" ref={scrollRef}>
        {proposal.messages.map((m, i) => (
          <div key={i} className={`amsg amsg--${m.role}`}>
            <div className="amsg__role">{m.role === 'user' ? 'You' : 'Architect'}</div>
            <div className="amsg__text">{renderAnchors(m.text, onAnchor)}</div>
            {m.bullets && (
              <ul className="amsg__bullets">{m.bullets.map((b, bi) => <li key={bi}>{b}</li>)}</ul>
            )}
          </div>
        ))}
        {proposal.archived && (
          <div className="amsg amsg--system">
            <div className="amsg__role">Architect</div>
            <div className="amsg__text">확정했어요. 캔버스에서 확인하세요.</div>
          </div>
        )}
      </div>

      {!proposal.archived && (
        <div className="assistant__input">
          {remaining.length > 0 && (
            <div className="assistant__chips">
              <div className="assistant__chips-label">제안된 수정</div>
              {remaining.map(s => (
                <button key={s.id} className="assistant__chip" onClick={() => runScript(s)}>{s.prompt}</button>
              ))}
            </div>
          )}
          <div className="assistant__compose">
            <textarea value={draft} rows={2}
                      placeholder="수정 요청 입력 (예: ②번 Task에 검증 Agent 추가)"
                      onChange={e => setDraft(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendFree(); } }} />
            <button className="btn btn--primary btn--icon" onClick={sendFree} title="전송"><Icon name="Send" size={16} /></button>
          </div>
        </div>
      )}
    </aside>
  );
}

Object.assign(window, { ProposalReview, ArchitectAssistant, applyProposalEdit, proposalFlow });
