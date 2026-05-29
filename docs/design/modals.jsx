// Add-Task and Add-Agent modals. Centered overlay with form.
// Loaded after icons + screens, before app.

const { useState: useMS, useEffect: useMEf } = React;

function Modal({ open, onClose, children, size }) {
  useMEf(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal is-open"
         onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
         role="dialog" aria-modal="true">
      <div className={`modal__panel${size === 'lg' ? ' modal__panel--lg' : ''}`}>
        {children}
      </div>
    </div>
  );
}

// ─────────────────────── Add Task Modal ───────────────────────

function AddTaskModal({ open, onClose, project, onCreate, prefillPhaseId }) {
  const tpl = WS_DATA.TEMPLATES.find(t => t.id === project.template);
  const defaultAgentIds = (tpl?.agents || [])
    .map(n => Object.values(WS_DATA.AGENTS).find(a => a.name === n)?.id)
    .filter(Boolean);
  const phases = [...(project.phases || [])].sort((a, b) => a.order - b.order);
  const firstPhaseId = prefillPhaseId || phases[0]?.id || '';

  const [name, setName] = useMS('');
  const [objective, setObjective] = useMS('');
  const [phaseId, setPhaseId] = useMS(firstPhaseId);
  const [agentIds, setAgentIds] = useMS(defaultAgentIds.slice(0, 2));

  // Reset when opened
  useMEf(() => {
    if (open) {
      setName(''); setObjective('');
      setPhaseId(prefillPhaseId || phases[0]?.id || '');
      setAgentIds(defaultAgentIds.slice(0, 2));
    }
  }, [open]);

  const toggleAgent = (id) => setAgentIds(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  );

  const canCreate = name.trim().length > 0;

  const handleCreate = () => {
    onCreate({
      name: name.trim() || '새 태스크',
      objective: objective.trim(),
      phaseId,
      agentIds,
    });
    onClose();
  };

  const tplMeta = TYPE_META[project.template];
  // Suggestions = template flow steps not yet present
  const presentTitles = new Set(project.tasks.map(t => t.title));
  const suggestions = (tpl?.flow || []).filter(s => !presentTitles.has(s));
  const availableAgents = (tpl?.agents || [])
    .map(n => Object.values(WS_DATA.AGENTS).find(a => a.name === n))
    .filter(Boolean);
  // Add a couple of cross-template agents as alternatives
  const moreAgents = Object.values(WS_DATA.AGENTS).filter(a => !availableAgents.includes(a)).slice(0, 3);
  const selectedPhase = phases.find(p => p.id === phaseId);

  return (
    <Modal open={open} onClose={onClose} size="lg">
      <div className="modal__head">
        <div className={`modal__head-icon project-card__icon--${tplMeta.accent}`}>
          <Icon name="PlusCircle" size={18} />
        </div>
        <div style={{ flex: 1 }}>
          <div className="modal__title">직접 Task 추가</div>
          <div className="modal__sub">{project.name} · {tplMeta.label} · 이름·설명·에이전트를 직접 정합니다</div>
        </div>
        <button className="btn btn--icon" onClick={onClose} aria-label="닫기"><Icon name="X" size={18} /></button>
      </div>

      <div className="modal__body modal__body--grid">
        <div>
          <div className="field">
            <label className="field__label">Task 이름</label>
            <input className="field__input"
                   value={name} onChange={(e) => setName(e.target.value)}
                   placeholder="예: 2장 초안 작성" autoFocus />
          </div>

          <div className="field">
            <label className="field__label">목표 <span style={{ color: 'var(--color-label-alternative)', fontWeight: 400 }}>(선택)</span></label>
            <textarea className="field__input field__input--textarea"
                      value={objective} onChange={(e) => setObjective(e.target.value)}
                      placeholder="에이전트가 이해할 한두 문장. 예: 전체 구성과 2장 세부 내용을 바탕으로 초안을 만든다." />
            <div className="field__hint">목표는 에이전트가 처음 작업을 받을 때 컨텍스트로 사용됩니다.</div>
          </div>

          <div className="field">
            <label className="field__label">소속 Phase</label>
            <div style={{ maxHeight: 200, overflowY: 'auto' }}>
              {phases.map(ph => (
                <div key={ph.id}
                     className={`pickrow${phaseId === ph.id ? ' is-selected' : ''}`}
                     onClick={() => setPhaseId(ph.id)}>
                  <span className="pickrow__check pickrow__check--radio">
                    {phaseId === ph.id ? <span style={{ width: 8, height: 8, background: '#fff', borderRadius: 999 }} /> : null}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="pickrow__title">{ph.name}</div>
                    <div className="pickrow__sub">{STATUS_META[ph.status]?.label}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="field__hint">선택한 Phase의 마지막에 추가됩니다.</div>
          </div>
        </div>

        <div>
          <div className="modal-preview" style={{ marginBottom: 16 }}>
            <div className="modal-preview__label">추가 위치</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <div style={{ padding: '6px 10px', borderRadius: 999, background: 'var(--color-background-section)', font: 'var(--typo-caption-1)', fontWeight: 600 }}>
                {selectedPhase?.name || '—'}
              </div>
              <Icon name="ChevronRight" size={14} style={{ color: 'var(--color-label-alternative)' }} />
              <div style={{ flex: 1, padding: '8px 10px', border: '2px dashed var(--color-primary-normal)', borderRadius: 8, background: 'rgba(0,94,235,0.04)', color: 'var(--color-primary-normal)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {name || '새 Task'}
              </div>
            </div>
          </div>

          <div className="field">
            <label className="field__label">참여 에이전트 — {agentIds.length}명</label>
            <div className="field__hint">실행 순서대로 작업합니다. 캔버스에서도 수정할 수 있습니다.</div>
          </div>
          {availableAgents.map(a => {
            const on = agentIds.includes(a.id);
            return (
              <div key={a.id} className={`pickrow${on ? ' is-selected' : ''}`} onClick={() => toggleAgent(a.id)}>
                <span className="pickrow__check">{on && <Icon name="Check" size={12} />}</span>
                <div className="agent-row__avatar" style={{ background: `color-mix(in oklab, var(--accent-${a.color}, var(--color-label-alternative)) 14%, white)`, color: `var(--accent-${a.color}, var(--color-label-alternative))`, width: 28, height: 28, fontWeight: 700 }}>
                  {a.name[0]}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="pickrow__title">{a.name} 에이전트</div>
                  <div className="pickrow__sub">{a.role}</div>
                </div>
                {on && <span className="agent-row__badge">실행 #{agentIds.indexOf(a.id) + 1}</span>}
              </div>
            );
          })}
          {moreAgents.map(a => {
            const on = agentIds.includes(a.id);
            return (
              <div key={a.id} className={`pickrow${on ? ' is-selected' : ''}`} onClick={() => toggleAgent(a.id)}>
                <span className="pickrow__check">{on && <Icon name="Check" size={12} />}</span>
                <div className="agent-row__avatar" style={{ background: `color-mix(in oklab, var(--accent-${a.color}, var(--color-label-alternative)) 14%, white)`, color: `var(--accent-${a.color}, var(--color-label-alternative))`, width: 28, height: 28, fontWeight: 700 }}>
                  {a.name[0]}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="pickrow__title">{a.name} 에이전트</div>
                  <div className="pickrow__sub">{a.role}</div>
                </div>
                {on && <span className="agent-row__badge">실행 #{agentIds.indexOf(a.id) + 1}</span>}
              </div>
            );
          })}

          {suggestions.length > 0 && (
            <div className="modal-preview" style={{ marginTop: 16 }}>
              <div className="modal-preview__label">템플릿 흐름에서 빠진 단계</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {suggestions.slice(0, 3).map(s => (
                  <button key={s} className="btn btn--sm" style={{ justifyContent: 'flex-start' }} onClick={() => { setName(s); }}>
                    <Icon name="Plus" size={12} /> {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="modal__foot">
        <div className="modal__foot-hint">{agentIds.length === 0 ? '에이전트 없이도 만들 수 있어요 — 나중에 배정하면 됩니다.' : `${agentIds.length}명의 에이전트가 실행 순서대로 참여합니다.`}</div>
        <button className="btn" onClick={onClose}>취소</button>
        <button className="btn btn--primary" onClick={handleCreate} disabled={!canCreate} style={!canCreate ? { opacity: 0.5, cursor: 'not-allowed' } : {}}>
          <Icon name="Plus" size={14} /> Task 만들기
        </button>
      </div>
    </Modal>
  );
}

// ─────────────────────── Add Phase Modal ───────────────────────

function AddPhaseModal({ open, onClose, project, onCreate }) {
  const tplMeta = TYPE_META[project.template];
  const [name, setName] = useMS('');
  const [description, setDescription] = useMS('');
  const [position, setPosition] = useMS('end'); // 'start' | 'end'

  useMEf(() => {
    if (open) { setName(''); setDescription(''); setPosition('end'); }
  }, [open]);

  const canCreate = name.trim().length > 0;
  const phaseCount = (project.phases || []).length;

  return (
    <Modal open={open} onClose={onClose}>
      <div className="modal__head">
        <div className={`modal__head-icon project-card__icon--${tplMeta.accent}`}>
          <Icon name="Layers" size={18} />
        </div>
        <div style={{ flex: 1 }}>
          <div className="modal__title">새 Phase 추가</div>
          <div className="modal__sub">{project.name} · 현재 {phaseCount}개 Phase</div>
        </div>
        <button className="btn btn--icon" onClick={onClose} aria-label="닫기"><Icon name="X" size={18} /></button>
      </div>

      <div className="modal__body">
        <div className="field">
          <label className="field__label">Phase 이름</label>
          <input className="field__input"
                 value={name} onChange={(e) => setName(e.target.value)}
                 placeholder="예: 2장 집필" autoFocus />
        </div>
        <div className="field">
          <label className="field__label">설명 <span style={{ color: 'var(--color-label-alternative)', fontWeight: 400 }}>(선택)</span></label>
          <textarea className="field__input field__input--textarea"
                    value={description} onChange={(e) => setDescription(e.target.value)}
                    placeholder="이 Phase에서 다루는 작업을 한 줄로." />
        </div>
        <div className="field">
          <label className="field__label">삽입 위치</label>
          <div className="seg">
            <button className={`seg__btn${position === 'end' ? ' is-on' : ''}`} onClick={() => setPosition('end')}>맨 뒤</button>
            <button className={`seg__btn${position === 'start' ? ' is-on' : ''}`} onClick={() => setPosition('start')}>맨 앞</button>
          </div>
          <div className="field__hint">Phase는 위→아래 순서로 진행됩니다. 추가 후 순서는 캔버스에서 조정할 수 있습니다.</div>
        </div>
      </div>

      <div className="modal__foot">
        <div className="modal__foot-hint">Phase는 Task 제안을 쓰지 않고 단순 생성됩니다.</div>
        <button className="btn" onClick={onClose}>취소</button>
        <button className="btn btn--primary"
                onClick={() => { onCreate({ name: name.trim(), description: description.trim(), position }); onClose(); }}
                disabled={!canCreate} style={!canCreate ? { opacity: 0.5, cursor: 'not-allowed' } : {}}>
          <Icon name="Plus" size={14} /> Phase 추가
        </button>
      </div>
    </Modal>
  );
}

// ─────────────────────── Task Proposal (stub) ───────────────────────

function TaskProposalModal({ open, onClose, project, phaseId, onCreateDraft }) {
  const tplMeta = TYPE_META[project.template];
  const phase = (project.phases || []).find(p => p.id === phaseId);
  const [intent, setIntent] = useMS('');

  useMEf(() => { if (open) setIntent(''); }, [open]);

  return (
    <Modal open={open} onClose={onClose}>
      <div className="modal__head">
        <div className={`modal__head-icon project-card__icon--${tplMeta.accent}`}>
          <Icon name="Sparkles" size={18} />
        </div>
        <div style={{ flex: 1 }}>
          <div className="modal__title">Task 제안 받기</div>
          <div className="modal__sub">{phase ? `${phase.name} · ` : ''}의도를 입력하면 시스템이 자식 Task를 제안합니다</div>
        </div>
        <button className="btn btn--icon" onClick={onClose} aria-label="닫기"><Icon name="X" size={18} /></button>
      </div>

      <div className="modal__body">
        <div className="field">
          <label className="field__label">무엇을 하고 싶나요?</label>
          <textarea className="field__input field__input--textarea"
                    value={intent} onChange={(e) => setIntent(e.target.value)}
                    placeholder="예: 2장 초안을 위해 자료 조사 → 초안 작성 → 비평까지 묶어줘." autoFocus />
        </div>
        <div style={{ padding: 14, borderRadius: 12, background: 'var(--color-background-section)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Icon name="Sparkles" size={16} style={{ marginTop: 2, color: 'var(--color-label-alternative)', flexShrink: 0 }} />
          <div style={{ font: 'var(--typo-label-2)', color: 'var(--color-label-neutral)' }}>
            대화형 제안 검토(Project Architect Assistant·제안 검토 화면)는 다음 단계에서 제공됩니다.
            지금은 캔버스에 <strong style={{ color: 'var(--color-label-strong)' }}>제안 검토 대기</strong> 초안 카드를 만들어 흐름만 미리 볼 수 있습니다.
          </div>
        </div>
      </div>

      <div className="modal__foot">
        <div className="modal__foot-hint">초안 카드는 확정 전까지 점선(초안) 톤으로 표시됩니다.</div>
        <button className="btn" onClick={onClose}>취소</button>
        <button className="btn btn--primary"
                onClick={() => { onCreateDraft({ phaseId, name: intent.trim() ? intent.trim().slice(0, 20) : '제안 받는 중인 Task' }); onClose(); }}>
          <Icon name="Sparkles" size={14} /> 초안 카드 만들기
        </button>
      </div>
    </Modal>
  );
}

// ─────────────────────── Add Agent Modal ───────────────────────

const TONE_PRESETS = [
  { id: 'concise',  label: '간결',     desc: '결론과 핵심만 먼저, 보조 설명은 짧게.' },
  { id: 'detailed', label: '꼼꼼',     desc: '맥락과 근거를 설명, 결정 이유를 남김.' },
  { id: 'critical', label: '비판적',   desc: '약점과 대안을 먼저 제시.' },
  { id: 'warm',     label: '부드러움', desc: '제안형 표현, 사용자 의도를 먼저 묻는다.' },
];

const CAPABILITY_PRESETS = [
  { id: 'read',     label: '프로젝트 자료 읽기',  required: true,  desc: '입력 자료를 참고해 작업합니다.' },
  { id: 'write',    label: '자료 갱신 제안',     required: false, desc: '결과를 자료에 반영할 때 사용자 승인을 받습니다.' },
  { id: 'memory',   label: '메모리 저장 제안',   required: false, desc: '반복 패턴을 발견하면 메모리 저장을 제안합니다.' },
  { id: 'external', label: '외부 파일 쓰기',     required: false, desc: '위험 작업으로 분류 — 매번 승인 필요.' },
];

const ROLE_PRESETS = {
  publishing: [
    { name: '리서치',   role: '주제 관련 사실과 자료를 모아 요약한다.' },
    { name: '독자 시뮬',  role: '특정 독자 페르소나로 초안을 읽어보고 반응을 기록한다.' },
    { name: '편집',     role: '문법, 일관성, 어휘 선택을 정리한다.' },
  ],
  novel: [
    { name: '대사 점검', role: '인물별 말투와 대사의 일관성을 점검한다.' },
    { name: '복선 추적', role: '뿌린 복선과 회수 상태를 추적해 정리한다.' },
    { name: '세계관 가이드', role: '세계관 규칙에 어긋난 묘사가 있는지 확인한다.' },
  ],
  coding: [
    { name: '테스트',     role: '구현 결과에 대한 단위 테스트 시나리오를 만든다.' },
    { name: '성능 점검',  role: '병목 가능성과 측정 지점을 정리한다.' },
    { name: '문서화',     role: '구현 결정과 사용법을 짧은 노트로 정리한다.' },
  ],
};

function AddAgentModal({ open, onClose, project, onCreate }) {
  const tpl = WS_DATA.TEMPLATES.find(t => t.id === project.template);
  const tplMeta = TYPE_META[project.template];
  const presets = ROLE_PRESETS[project.template] || [];

  const [name, setName] = useMS('');
  const [role, setRole] = useMS('');
  const [tone, setTone] = useMS('concise');
  const [caps, setCaps] = useMS(['read', 'write']);
  const [colorChoice, setColorChoice] = useMS(tplMeta.accent);

  useMEf(() => {
    if (open) {
      setName(''); setRole(''); setTone('concise');
      setCaps(['read', 'write']);
      setColorChoice(tplMeta.accent);
    }
  }, [open]);

  const toggleCap = (id) => {
    const cap = CAPABILITY_PRESETS.find(c => c.id === id);
    if (cap.required) return;
    setCaps(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const canCreate = name.trim().length > 0 && role.trim().length > 0;

  const applyPreset = (p) => { setName(p.name); setRole(p.role); };

  const colorOptions = ['publishing', 'novel', 'coding', 'amber', 'violet', 'pink', 'cyan', 'lightBlue'];

  return (
    <Modal open={open} onClose={onClose} size="lg">
      <div className="modal__head">
        <div className={`modal__head-icon project-card__icon--${tplMeta.accent}`}>
          <Icon name="Bot" size={18} />
        </div>
        <div style={{ flex: 1 }}>
          <div className="modal__title">새 에이전트 만들기</div>
          <div className="modal__sub">이 프로젝트의 에이전트 집합에 추가됩니다. 다른 프로젝트에서는 사용되지 않습니다.</div>
        </div>
        <button className="btn btn--icon" onClick={onClose} aria-label="닫기"><Icon name="X" size={18} /></button>
      </div>

      <div className="modal__body modal__body--grid">
        <div>
          <div className="field">
            <label className="field__label">에이전트 이름</label>
            <input className="field__input"
                   value={name} onChange={(e) => setName(e.target.value)}
                   placeholder="예: 리서치 / 편집 / 테스트" autoFocus />
            <div className="field__hint">사용자가 부르기 좋은 이름. 뒤에 "에이전트"가 자동 붙습니다.</div>
          </div>

          <div className="field">
            <label className="field__label">역할 설명</label>
            <textarea className="field__input field__input--textarea"
                      value={role} onChange={(e) => setRole(e.target.value)}
                      placeholder="이 에이전트가 하는 일을 한 문장으로 적어주세요." />
            <div className="field__hint">
              에이전트의 내부 prompt는 시스템이 만듭니다. 여기서는 "무엇을 하는지"만 적으면 됩니다.
            </div>
          </div>

          <div className="field">
            <label className="field__label">기본 톤</label>
            <div className="seg" role="radiogroup" aria-label="톤">
              {TONE_PRESETS.map(t => (
                <button key={t.id} role="radio" aria-checked={tone === t.id}
                        className={`seg__btn${tone === t.id ? ' is-on' : ''}`}
                        onClick={() => setTone(t.id)}>{t.label}</button>
              ))}
            </div>
            <div className="field__hint">
              {TONE_PRESETS.find(t => t.id === tone)?.desc}
            </div>
          </div>

          <div className="field">
            <label className="field__label">접근 권한</label>
            {CAPABILITY_PRESETS.map(c => {
              const on = caps.includes(c.id);
              return (
                <div key={c.id}
                     className={`pickrow${on ? ' is-selected' : ''}`}
                     onClick={() => toggleCap(c.id)}
                     style={c.required ? { opacity: 0.85, cursor: 'default' } : {}}>
                  <span className="pickrow__check">{on && <Icon name="Check" size={12} />}</span>
                  <div style={{ flex: 1 }}>
                    <div className="pickrow__title">
                      {c.label}
                      {c.required && <span style={{ color: 'var(--color-label-alternative)', fontWeight: 400, marginLeft: 6, fontSize: 12 }}>필수</span>}
                      {c.id === 'external' && <span className="pill pill--conflict" style={{ marginLeft: 6 }}>위험 작업</span>}
                    </div>
                    <div className="pickrow__sub">{c.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="field">
            <label className="field__label">대표 색상</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {colorOptions.map(c => {
                const cssVar = `var(--accent-${c}, var(--color-atomic-${c}-50, var(--color-label-alternative)))`;
                const selected = colorChoice === c;
                return (
                  <button key={c} aria-label={c} onClick={() => setColorChoice(c)}
                          style={{
                            width: 28, height: 28, borderRadius: 999, border: selected ? '2px solid var(--color-label-strong)' : '1px solid var(--color-line-normal-normal)',
                            padding: 0, background: cssVar, cursor: 'pointer'
                          }} />
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <div className="modal-preview" style={{ marginBottom: 16 }}>
            <div className="modal-preview__label">미리보기</div>
            <div className="agent-row is-assigned" style={{ margin: 0 }}>
              <div className="agent-row__avatar"
                   style={{
                     background: `color-mix(in oklab, var(--accent-${colorChoice}, var(--color-atomic-blue-50)) 14%, white)`,
                     color: `var(--accent-${colorChoice}, var(--color-atomic-blue-50))`,
                     fontWeight: 700,
                   }}>
                {(name || '?').trim()[0] || '?'}
              </div>
              <div>
                <div className="agent-row__name">{name || '에이전트 이름'} 에이전트</div>
                <div className="agent-row__role">{role || '여기에 역할이 한 줄로 표시됩니다.'}</div>
              </div>
              <span className="agent-row__badge">프로젝트 추가</span>
            </div>
            <div style={{ marginTop: 10, font: 'var(--typo-caption-1)', color: 'var(--color-label-alternative)', letterSpacing: 'var(--track-caption-1)' }}>
              <strong style={{ color: 'var(--color-label-normal)', fontWeight: 600 }}>{TONE_PRESETS.find(t => t.id === tone)?.label}</strong>한 톤 ·{' '}
              {caps.length}개 권한
            </div>
          </div>

          {presets.length > 0 && (
            <div className="modal-preview">
              <div className="modal-preview__label">{tplMeta.label} — 자주 추가되는 에이전트</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {presets.map(p => (
                  <button key={p.name} className="pickrow" style={{ marginBottom: 0 }}
                          onClick={() => applyPreset(p)}>
                    <div className="agent-row__avatar" style={{
                      background: `color-mix(in oklab, var(--accent-${tplMeta.accent}) 14%, white)`,
                      color: `var(--accent-${tplMeta.accent})`,
                      width: 28, height: 28, fontWeight: 700
                    }}>{p.name[0]}</div>
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <div className="pickrow__title">{p.name} 에이전트</div>
                      <div className="pickrow__sub">{p.role}</div>
                    </div>
                    <Icon name="Plus" size={14} style={{ color: 'var(--color-label-alternative)' }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: 16, padding: 12, borderRadius: 10, background: 'var(--color-background-section)', font: 'var(--typo-caption-1)', color: 'var(--color-label-neutral)', letterSpacing: 'var(--track-caption-1)' }}>
            <strong style={{ color: 'var(--color-label-strong)' }}>이 프로젝트에 추가</strong> — 다른 프로젝트에서는 보이지 않습니다.
            나중에 사용자 라이브러리로 옮기면 다른 프로젝트에서도 사용할 수 있습니다.
          </div>
        </div>
      </div>

      <div className="modal__foot">
        <div className="modal__foot-hint">
          내부 prompt와 도구 설정은 시스템이 자동으로 만듭니다. 필요하면 나중에 고급 모드에서 조정할 수 있습니다.
        </div>
        <button className="btn" onClick={onClose}>취소</button>
        <button className="btn btn--primary"
                onClick={() => {
                  onCreate({
                    name: name.trim(),
                    role: role.trim(),
                    tone, capabilities: caps, color: colorChoice,
                  });
                  onClose();
                }}
                disabled={!canCreate}
                style={!canCreate ? { opacity: 0.5, cursor: 'not-allowed' } : {}}>
          <Icon name="Plus" size={14} /> 에이전트 만들기
        </button>
      </div>
    </Modal>
  );
}

Object.assign(window, { Modal, AddTaskModal, AddPhaseModal, TaskProposalModal, AddAgentModal });
