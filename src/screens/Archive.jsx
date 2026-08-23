import { clearAll } from '../db';

// original line-art skateboard illustration, drawn for this project as a
// background watermark for the empty archive state. pure inline SVG, no
// external image asset, no licensing concerns. only upside down wheels design
// that nobody will find anywhere haha. 
function SkateboardMark() {
  return (
    <svg
      viewBox="0 0 300 160"
      style={{ position: 'absolute', left: '50%', top: '52%', transform: 'translate(-50%,-50%)', width: '78%', maxWidth: 320, opacity: 0.16, pointerEvents: 'none' }}
      aria-hidden="true"
    >
      {/* deck */}
      <path
        d="M30 80 Q30 55 60 52 L230 42 Q262 40 268 68 Q272 92 244 98 L58 112 Q26 116 22 96 Q20 86 30 80 Z"
        fill="none" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round"
      />
      {/* grip texture lines */}
      <path d="M55 60 L245 52" stroke="var(--ink)" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
      <path d="M50 92 L240 100" stroke="var(--ink)" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
      {/* trucks */}
      <rect x="66" y="108" width="34" height="8" rx="4" fill="var(--ink)" />
      <rect x="196" y="46" width="34" height="8" rx="4" fill="var(--ink)" />
      {/* wheels */}
      <circle cx="72" cy="128" r="14" fill="none" stroke="var(--ink)" strokeWidth="4" />
      <circle cx="112" cy="122" r="14" fill="none" stroke="var(--ink)" strokeWidth="4" />
      <circle cx="188" cy="36" r="14" fill="none" stroke="var(--ink)" strokeWidth="4" />
      <circle cx="228" cy="30" r="14" fill="none" stroke="var(--ink)" strokeWidth="4" />
    </svg>
  );
} // stroke="var(--ink)" everywhere on purpose which means this doesn't need
// touching at all when the theme switches from dark to wheat

// the archive. landing screen and answer to research question 3 (do skaters
// revisit records?): every completed session sits here, and the detail screen
// is one tap away. empty state is an invitation to skate, not a blank.

export default function Archive({ sessions, loading, onStart, onOpen, onCleared }) {
  //  used the browser's native confirm() here instead of building a custom
  // modal it's a destructive one-off action, didn't feel worth the extra
  // component just for this

  async function clearEverything() {
    const ok = window.confirm('Delete all sessions on this device? This cannot be undone.');
    if (!ok) return;
    await clearAll();
    if (onCleared) onCleared();
  }

  return (
    <div style={S.wrap}>
      <header style={S.head}>
        <h1 style={S.brand} className="display">SESSIONS</h1>
        {sessions.length > 0 && (
          <button onClick={clearEverything} style={S.clear} className="display">clear all</button>
        )}
      </header>

      {loading ? (
        <div style={S.empty}>Loading…</div>
      ) : sessions.length === 0 ? (
        <div style={{ ...S.empty, position: 'relative', overflow: 'hidden' }}>
          <SkateboardMark />
          <div style={{ position: 'relative' }}>
            <div style={S.emptyBig} className="display">No sessions yet</div>
            <div style={S.emptySub}>Start one below. Log your tricks, then keep the memory.</div>
          </div>
        </div>
      ) : (
        <div style={S.list}>
          {sessions.map((s) => <Row key={s.id} session={s} onOpen={onOpen} />)}
        </div>
      )}

      <div style={S.spacer} />

      <button onClick={() => onStart('Session')} style={S.startBtn} className="display tap-pulse">
        start session
      </button>
    </div>
  );
}
// one row in the archive list. kept this separate from Archive itself just
// because the map() below was getting hard to read with the JSX inline
function Row({ session, onOpen }) {
  const lands = session.tricks.reduce((n, t) => n + t.lands, 0);
  const tries = session.tricks.reduce((n, t) => n + t.attempts, 0);
  const date = new Date(session.startedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  return (
    <button onClick={() => onOpen(session.id)} style={S.row} className="tap-pulse">
      <div style={S.rowLeft}>
        <div style={S.rowRefl}>{session.card?.reflection || session.spot}</div>
        <div style={S.rowMeta} className="tnum">{date} · {lands}/{tries} landed · {session.card?.who}</div>
      </div>
      <span style={S.chev}>›</span>
    </button>
  );
}
// styles live right next to the screen that uses them easier than hunting
// through a separate stylesheet every time I tweak something
const S = {
  wrap: { display: 'flex', flexDirection: 'column', minHeight: '100vh', padding: 'var(--pad)' },
  head: { marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  clear: { fontSize: 14, color: 'var(--ink-faint)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  brand: { fontSize: 34, fontWeight: 800, letterSpacing: '0.05em', background: 'linear-gradient(90deg, var(--ink) 0%, var(--electric-2) 90%, var(--hazard) 130%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  empty: { textAlign: 'center', padding: '60px 20px', color: 'var(--ink-dim)' },
  emptyBig: { fontSize: 24, fontWeight: 600, color: 'var(--ink)', marginBottom: 10 },
  emptySub: { fontSize: 15, lineHeight: 1.5 },
  list: { display: 'flex', flexDirection: 'column', gap: 10 },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface)', borderRadius: 'var(--r)', padding: 16, textAlign: 'left', width: '100%' },
  rowLeft: { minWidth: 0 },
  rowRefl: { fontSize: 16, color: 'var(--ink)', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  rowMeta: { fontSize: 13, color: 'var(--ink-dim)' },
  chev: { fontSize: 26, color: 'var(--ink-faint)', paddingLeft: 12 },
  spacer: { flex: 1, minHeight: 20 },
  startBtn: { height: 62, borderRadius: 'var(--r)', background: 'linear-gradient(135deg, var(--hazard-2) 0%, var(--hazard) 55%, #e0a800 100%)', color: 'var(--hazard-ink)', fontSize: 20, fontWeight: 800, boxShadow: 'var(--glow-hazard)', letterSpacing: '0.03em', border: '1px solid rgba(255,255,255,0.25)' },
};
