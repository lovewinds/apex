// proposal.jsx — 제안 콘솔 (ProposalConsole). 구 S16 제안 카드 + S19 Architect Assistant 통합.
// 가운데 .exec-console 대화 스트림 + 우측 .console-rail 컨펌 컬럼(S20형 2열 그리드). kind='task'|'phase'.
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
    let nt = { ...t, agents: t.agents.map(a => ({ ...a, edits: { ...a.edits } })) };
    if (apply.rename) nt.name = apply.rename;
    if (apply.addInstruction && apply.agentId) {
      nt.agents = nt.agents.map(a => a.agentId === apply.agentId
        ? { ...a, edits: { ...a.edits, add: [...(a.edits.add || []), apply.addInstruction] } }
        : a);
    }
    if (apply.addAgentId && !nt.agents.some(a => a.agentId === apply.addAgentId)) {
      nt.agents = [...nt.agents, { agentId: apply.addAgentId, edits: { add: [], replace: [], remove: [] } }];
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

// ─────────────────────── S16: 제안 콘솔 (ProposalConsole) ───────────────────────
// 구 ProposalReview(S16) + ArchitectAssistant(S19)를 S20형 포커스 모드로 통합.
// 가운데 .exec-console 대화 스트림(Project Architect) + 우측 .console-rail 컨펌 컬럼.

function ProposalConsole({ proposal, setProposal, onEditAgent, onConfirm, onReject, onRePropose }) {
  const [editingId, setEditingId] = usePr(null);
  const [draft, setDraft] = usePr('');
  const cardRefs = usePrRef({});
  const scrollRef = usePrRef(null);
  const usedScript = proposal.usedScript || [];
  const demo = WS_DATA.PROPOSAL_DEMO;

  usePrEf(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [proposal.messages.length, proposal.archived]);

  usePrEf(() => {
    const el = proposal.highlightId && cardRefs.current[proposal.highlightId];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [proposal.highlightId]);

  const mutateTask = (taskId, fn) =>
    setProposal(p => ({ ...p, tasks: p.tasks.map(t => t.id === taskId ? fn(t) : t) }));

  const pulse = (id) => {
    if (!id) return;
    setProposal(p => ({ ...p, highlightId: id }));
    setTimeout(() => setProposal(p => (p.highlightId === id ? { ...p, highlightId: null } : p)), 1500);
  };

  // 자연어 수정 chip → 제안 task 편집.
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
        { role: 'system', text: '제안 검토에 집중되어 있어요. 위 제안 칩을 누르거나 오른쪽 카드에서 직접 수정해 주세요.' }],
    }));
  };

  const onAnchor = (idx) => pulse(proposal.tasks[idx]?.id);
  const remaining = (demo.script || []).filter(s => !usedScript.includes(s.id));

  return (
    <>
      {/* 가운데 — 대화 스트림 (Project Architect) */}
      <div className="exec-console">
        <div className="exec-console__head">
          <div className="exec-console__title">
            <span className="exec-console__persona"><Icon name="Sparkles" size={14} /> Project Architect</span>
            <span className="exec-console__goal">{proposal.containerName} 하위 Task 제안</span>
          </div>
        </div>

        <div className="cstream" ref={scrollRef}>
          {proposal.messages.map((m, i) => (
            <div key={i} className={`cmsg cmsg--${m.role === 'user' ? 'user' : 'conductor'}`}>
              <div className="cmsg__role">{m.role === 'user' ? 'You' : 'Architect'}</div>
              <div className="cmsg__text">{renderAnchors(m.text, onAnchor)}</div>
              {m.bullets && (
                <ul className="amsg__bullets">{m.bullets.map((b, bi) => <li key={bi}>{b}</li>)}</ul>
              )}
            </div>
          ))}
          {proposal.archived && (
            <div className="cmsg cmsg--conductor">
              <div className="cmsg__role">Architect</div>
              <div className="cmsg__text">확정했어요.</div>
            </div>
          )}
        </div>

        {!proposal.archived && (
          <div className="proposal-foot">
            {remaining.length > 0 && (
              <div className="assistant__chips">
                <div className="assistant__chips-label">제안된 수정</div>
                {remaining.map(s => (
                  <button key={s.id} className="assistant__chip" onClick={() => runScript(s)}>{s.prompt}</button>
                ))}
              </div>
            )}
            <div className="console-compose">
              <input value={draft} onChange={e => setDraft(e.target.value)}
                     onKeyDown={e => { if (e.key === 'Enter') sendFree(); }}
                     placeholder="수정 요청 — 예: ②번 Task에 검증 Agent 추가" />
              <button className="btn btn--primary btn--sm" onClick={sendFree}><Icon name="Send" size={13} /> 보내기</button>
            </div>
          </div>
        )}
      </div>

      {/* 우측 — 컨펌 컬럼 */}
      <aside className="console-rail">
        <div className="console-rail__head">제안된 Task · {proposal.tasks.length} <span className="proposal__draft-tag">초안</span></div>

        <div className="console-rail__list">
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

        <div className="console-rail__hint">
          <Icon name="Sparkles" size={13} /> 확정하면 선택한 Task가 캔버스에 추가됩니다.
        </div>
        <div className="console-rail__foot proposal-rail__foot">
          <button className="btn btn--sm btn--danger" onClick={onReject}>전부 거부</button>
          <button className="btn btn--sm" onClick={onRePropose}><Icon name="RefreshCw" size={13} /> 다시 제안</button>
          <button className="btn btn--sm btn--primary" onClick={onConfirm}><Icon name="Check" size={13} /> 수정 후 확정</button>
        </div>
      </aside>
    </>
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
            {hasEdits(a) && <span className="chip__edit-mark" title="원본에서 수정됨">*</span>}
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
                  {hasEdits(a) && <div className="prop-agent-row__edits">{editSummary(a)}</div>}
                </div>
                <button className="btn btn--sm" onClick={() => onEditAgent(task.id, a)}>
                  <Icon name="Sliders" size={12} /> 수정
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
              : ({ ...x, agents: [...x.agents, { agentId: id, edits: { add: [], replace: [], remove: [] } }] }))} />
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

Object.assign(window, { ProposalConsole, applyProposalEdit, proposalFlow });
