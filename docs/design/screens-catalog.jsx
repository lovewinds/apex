// screens-catalog.jsx — 스크린 카탈로그 렌더러.
// SCREEN_CATALOG(매니페스트)를 design-canvas의 Section/Artboard로 펼치고,
// 각 아트보드 안에 <App initialState={...} embedded/>를 프레임 크기로 라이브 마운트한다.
// 로드 순서: app.jsx · design-canvas.jsx · screen-catalog.js 다음.

const STATUS_META_CAT = {
  live:     { label: 'live',     color: '#1f7a3d', bg: 'rgba(31,122,61,.12)' },
  scripted: { label: 'scripted', color: '#9a6a00', bg: 'rgba(154,106,0,.14)' },
  static:   { label: 'static',   color: '#6b6b6b', bg: 'rgba(60,50,40,.10)' },
};

function StatusDot({ status }) {
  const m = STATUS_META_CAT[status] || STATUS_META_CAT.static;
  return (
    <span style={{
      flexShrink: 0, fontSize: 10, fontWeight: 700, lineHeight: 1, letterSpacing: '.02em',
      padding: '3px 6px', borderRadius: 5, color: m.color, background: m.bg,
      fontFamily: '-apple-system, BlinkMacSystemFont, system-ui, sans-serif',
    }}>{m.label}</span>
  );
}

// 캔버스 캡션 — 핵심 인터랙션 몇 개를 짧게.
function Caption({ screen }) {
  return (
    <div>
      <div className="dc-caption__title">현재 인터랙션</div>
      <ul>
        {(screen.caption || []).map((c, i) => <li key={i}>{c}</li>)}
      </ul>
    </div>
  );
}

// 포커스(확대) 우측 패널 — 전체 인터랙션 목록 + 상태 배지.
function InteractionPanel({ screen }) {
  const F = '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
  return (
    <div style={{ fontFamily: F }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#005EEB', letterSpacing: '.02em' }}>{screen.sid}</span>
        <span style={{ fontSize: 17, fontWeight: 700, color: '#1a1712' }}>{screen.name}</span>
      </div>
      {screen.desc && <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.55, color: '#4a443c' }}>{screen.desc}</p>}
      {screen.note && (
        <p style={{ margin: '10px 0 0', fontSize: 12.5, lineHeight: 1.5, color: '#7a7268',
          padding: '8px 10px', background: 'rgba(60,50,40,.05)', borderRadius: 8 }}>↳ {screen.note}</p>
      )}

      <div style={{ marginTop: 16, fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
        letterSpacing: '.04em', color: '#9a9389' }}>
        구현된 인터랙션 — {(screen.interactions || []).length}
      </div>
      <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {(screen.interactions || []).map((it, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <StatusDot status={it.status} />
            <span style={{ fontSize: 13, lineHeight: 1.5, color: '#33302a' }}>{it.label}</span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 18, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,.08)',
        fontSize: 11.5, lineHeight: 1.6, color: '#8a837a' }}>
        <strong style={{ color: STATUS_META_CAT.live.color }}>live</strong> 실제 동작 ·{' '}
        <strong style={{ color: STATUS_META_CAT.scripted.color }}>scripted</strong> 정적 데모 스크립트 ·{' '}
        <strong style={{ color: STATUS_META_CAT.static.color }}>static</strong> 시각 표현만
      </div>
    </div>
  );
}

// 뷰포트에 들어올 때 자식을 마운트(라이브 App 다수의 초기 부하 완화).
// 캔버스 월드가 transform되어 있어도 IntersectionObserver는 화면 기준 사각형으로 동작.
function LazyMount({ width, height, label, children }) {
  const ref = React.useRef(null);
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    if (shown || !ref.current) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) { setShown(true); io.disconnect(); }
    }, { rootMargin: '600px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [shown]);
  return (
    <div ref={ref} style={{ width: '100%', height: '100%' }}>
      {shown ? children : (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center',
          justifyContent: 'center', color: '#c4bdb2', fontSize: 14,
          fontFamily: '-apple-system, system-ui, sans-serif', background: '#faf8f5' }}>
          {label} 로딩…
        </div>
      )}
    </div>
  );
}

// fixed-positioning containing block + 라이브 앱. transform:translateZ(0)이 있으면
// App 내부의 position:fixed 모달/드로어가 이 프레임 안에 갇혀 정상 배치된다.
function ScreenFrame({ screen }) {
  return (
    <div className="catalog-frame"
      style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
        transform: 'translateZ(0)', background: '#fff' }}>
      <LazyMount label={screen.name}>
        <App initialState={screen.initialState} embedded />
      </LazyMount>
    </div>
  );
}

function CatalogApp() {
  return (
    <DesignCanvas minScale={0.05} maxScale={2}>
      {SCREEN_CATALOG.map(sec => (
        <DCSection key={sec.id} id={sec.id} title={sec.title} subtitle={sec.subtitle} columns={3}>
          {sec.screens.map((s, i) => (
            <DCArtboard key={s.sid + '-' + i} id={s.sid + '-' + i}
              label={`${s.sid} · ${s.name}`}
              width={s.frame.w} height={s.frame.h}
              caption={<Caption screen={s} />}
              info={<InteractionPanel screen={s} />}>
              <ScreenFrame screen={s} />
            </DCArtboard>
          ))}
        </DCSection>
      ))}
    </DesignCanvas>
  );
}

window.CatalogApp = CatalogApp;
