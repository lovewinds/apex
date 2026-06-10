// Conversation-first shell — 중앙 대화(ConversationView). 우측 미니맵은 minimap.jsx.
// view==='project' && !initialState 일 때 app.jsx가 ProjectView 대신 ConversationView + PhaseTaskMinimap을 마운트한다.
//
// 모델: 중앙 대화는 selectedTaskId(여기선 activeTaskId)에 따라 컨텍스트를 전환한다.
//   - activeTaskId == null → 기획 대화(planning): project.conversation + 인라인 제안 카드.
//   - activeTaskId == <taskId> → 그 Task의 에이전트 대화(buildConsoleEvents + 결과 카드).
//   - 미니맵 노드 클릭이 전환을 구동(Phase/제안 노드 클릭 → 기획 대화로).
//
// 전역 스코프 충돌 회피: app.jsx(useState…)·project-view.jsx(useSt…)와 다른 별칭을 쓴다.

const { useState: cvState, useMemo: cvMemo, useRef: cvRef, useEffect: cvEffect } = React;

// ─────────────────────────── 결과 changelog 카드(인라인) ───────────────────────────
const CV_OP_META = {
  create: { label: '생성', cls: 'create' },
  update: { label: '수정', cls: 'update' },
  append: { label: '추가', cls: 'append' },
  delete: { label: '삭제', cls: 'delete' },
};

function ResultCard({ task, onConfirm }) {
  const r = task.result || buildResultFor(task);
  const confirmed = r.state === 'confirmed';
  return (
    <div className="result-card">
      <div className="result-card__head">
        <Icon name="Layers" size={14} />
        <span className="result-card__title">Task Result</span>
        <StatusPill status={confirmed ? 'completed' : 'waiting_approval'}
                    label={confirmed ? '확정됨' : '확인 대기'} />
      </div>
      <div className="result-card__summary">{r.summary}</div>
      {(r.changelog || []).length > 0 && (
        <div className="result-card__changes">
          {r.changelog.map((c, i) => {
            const m = CV_OP_META[c.op] || { label: c.op, cls: 'update' };
            return (
              <div key={i} className="result-change">
                <span className={`result-change__op result-change__op--${m.cls}`}>{m.label}</span>
                <code className="result-change__target">{c.target}</code>
                {c.note && <span className="result-change__note">{c.note}</span>}
              </div>
            );
          })}
        </div>
      )}
      {r.decision && <div className="result-card__decision">결정 — {r.decision}</div>}
      {!confirmed && (
        <div className="result-card__actions">
          <button className="btn btn--sm btn--primary" onClick={onConfirm}><Icon name="Check" size={13} /> 결과 확정</button>
          <button className="btn btn--sm">거부</button>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────── 인라인 제안 카드 ───────────────────────────

function ProposalInline({ project, onConfirm }) {
  const demo = WS_DATA.PROPOSAL_DEMO;
  const pending = (project.tasks || []).some(t => t.id === demo.containerId);
  return (
    <div className={`proposal-inline${pending ? '' : ' is-confirmed'}`}>
      <div className="proposal-inline__head">
        <Icon name="Sparkles" size={13} />
        제안 — {demo.containerName}
        {!pending && <span className="proposal-inline__done"><Icon name="Check" size={12} /> 확정됨</span>}
      </div>
      <div className="proposal-inline__tasks">
        {demo.tasks.map((t, i) => (
          <div key={t.id} className="proposal-inline__task">
            <span className="proposal-inline__idx">{i + 1}</span>
            <div className="proposal-inline__task-body">
              <div className="proposal-inline__name">{t.name}</div>
              <div className="proposal-inline__obj">{t.objective}</div>
              <div className="proposal-inline__agents">
                {t.agents.map(a => {
                  const ag = getAgent(a.agentId);
                  return ag ? <AgentChip key={a.agentId} agent={ag} edited={hasEdits(a.edits)} /> : null;
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
      {pending && (
        <div className="proposal-inline__actions">
          <button className="btn btn--sm btn--primary" onClick={onConfirm}><Icon name="Check" size={13} /> 제안 확정</button>
          <button className="btn btn--sm">거부</button>
          <button className="btn btn--sm">다시 제안</button>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────── 중앙 대화 ───────────────────────────

function ConversationView({ project, activeTaskId, onSelectTask, onClearTask, onConfirmProposal, onConfirmResult, minimapOpen, onToggleMinimap }) {
  const task = activeTaskId ? (project.tasks || []).find(t => t.id === activeTaskId) : null;
  const streamRef = cvRef(null);
  const [resolved, setResolved] = cvState({});
  const [draft, setDraft] = cvState('');
  const [extra, setExtra] = cvState({});       // key → [{role,text}]
  const ctxKey = activeTaskId || 'plan';

  cvEffect(() => {
    const el = streamRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [ctxKey, extra]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const reply = activeTaskId
      ? '실행 진행자에게 전달했어요. 진행에 반영할게요.'
      : '알겠어요. 반영해서 제안을 갱신할게요.';
    setExtra(e => ({ ...e, [ctxKey]: [...(e[ctxKey] || []), { role: 'user', text }, { role: activeTaskId ? 'conductor' : 'architect', text: reply }] }));
    setDraft('');
  };

  const extraMsgs = extra[ctxKey] || [];

  return (
    <section className="exec-console conv">
      <div className="exec-console__head">
        {task ? (
          <>
            <button className="console-bread" onClick={onClearTask}>
              <Icon name="ChevronLeft" size={15} /> 기획 대화
            </button>
            <div className="exec-console__title">
              <Icon name="Workflow" size={16} />
              <strong style={{ font: 'var(--typo-heading-2)' }}>{task.title}</strong>
              <StatusPill status={task.status} animated={task.status === 'running'} />
            </div>
            <span className="conv__persona conv__persona--conductor"><Icon name="Workflow" size={12} /> 실행 진행자</span>
          </>
        ) : (
          <>
            <div className="exec-console__title">
              <Icon name="Sparkles" size={16} />
              <strong style={{ font: 'var(--typo-heading-2)' }}>{project.name}</strong>
            </div>
            <span className="conv__persona"><Icon name="Sparkles" size={12} /> Project Architect</span>
          </>
        )}
        <div style={{ marginLeft: 'auto' }} />
        {!minimapOpen && (
          <button className="btn btn--icon" title="구조 그래프 열기" onClick={onToggleMinimap}>
            <Icon name="GitBranch" size={16} />
          </button>
        )}
      </div>

      <div className="cstream conv__stream" ref={streamRef}>
        {task ? (
          // ── Task 에이전트 대화 ──
          <>
            {buildConsoleEvents(task).map(ev => (
              <ConsoleEvent key={ev.id} ev={ev} view="task"
                            resolved={resolved[ev.id]}
                            onResolve={(v) => setResolved(r => ({ ...r, [ev.id]: v }))} />
            ))}
            {(task.result || task.status === 'completed' || task.status === 'waiting_approval') && (
              <ResultCard task={task} onConfirm={() => onConfirmResult(task.id)} />
            )}
          </>
        ) : (
          // ── 기획 대화 ──
          <>
            {(project.conversation || []).map(m => (
              <PlanningTurn key={m.id} m={m} project={project}
                            onSelectTask={onSelectTask} onConfirmProposal={onConfirmProposal} />
            ))}
            {(project.conversation || []).length === 0 && (
              <div className="cstream__empty">대화를 시작하면 Phase·Task가 우측 그래프에 나타납니다.</div>
            )}
          </>
        )}

        {extraMsgs.map((m, i) => (
          <div key={'x' + i} className={`cmsg cmsg--${m.role === 'user' ? 'user' : 'conductor'}`}>
            <div className="cmsg__role">{m.role === 'user' ? '나' : (m.role === 'conductor' ? '실행 진행자' : 'Project Architect')}</div>
            <div className="cmsg__text">{m.text}</div>
          </div>
        ))}
      </div>

      <div className="console-compose">
        <input value={draft} onChange={e => setDraft(e.target.value)}
               onKeyDown={e => { if (e.key === 'Enter') send(); }}
               placeholder={task ? '실행 진행자에게 지시 — 예: 도입부를 짧게' : '무엇을 만들까요? — 예: 3장 집필도 준비해줘'} />
        <button className="btn btn--primary btn--sm" onClick={send}><Icon name="Send" size={13} /> 보내기</button>
      </div>
    </section>
  );
}

// 기획 대화의 한 턴(사용자/Architect). 제안 턴이면 인라인 제안 카드를 잇는다.
function PlanningTurn({ m, project, onSelectTask, onConfirmProposal }) {
  const isUser = m.role === 'user';
  const linkTask = (m.taskIds || []).map(id => (project.tasks || []).find(t => t.id === id)).find(Boolean);
  return (
    <>
      <div className={`cmsg cmsg--${isUser ? 'user' : 'conductor'}`}>
        <div className="cmsg__role">{isUser ? '나' : 'Project Architect'} {m.ts && <span className="cmsg__ts">· {m.ts}</span>}</div>
        <div className="cmsg__text">{m.text}</div>
        {!isUser && linkTask && linkTask.status !== 'proposal_pending' && (
          <button className="cmsg__link" onClick={() => onSelectTask(linkTask.id)}>
            <Icon name="Workflow" size={12} /> {linkTask.title} 대화 열기 <Icon name="ArrowRight" size={12} />
          </button>
        )}
      </div>
      {m.kind === 'proposal' && <ProposalInline project={project} onConfirm={onConfirmProposal} />}
    </>
  );
}

Object.assign(window, { ConversationView });
