// this screen was the original v1 build everything below except the
// three bits marked "v2" is from that first version. the v2 changes came
// after watching the first few participants use it.

import { useState, useEffect, useRef } from 'react';
import { bumpTrick, addTrick as addTrickLogic } from '../logic.js';

// The live logger =====> -_- :'D ;')
// governing constraint: usable one-handed, between attempts,
// in a loud bright room. 
// logging an attempt or a landing is a single tap on a
// large bottom-anchored target. 
// ething else is secondary.

function useTimer(startedAt) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const secs = Math.floor((now - startedAt) / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export default function Logger({ session, onEnd }) {
  const [tricks, setTricks] = useState(session.tricks);
  const [currentIdx, setCurrentIdx] = useState(null);
  const [adding, setAdding] = useState(session.tricks.length === 0);
  const [draftName, setDraftName] = useState('');
  const inputRef = useRef(null);
  const elapsed = useTimer(session.startedAt);

  useEffect(() => { if (adding && inputRef.current) inputRef.current.focus(); }, [adding]);

  const current = currentIdx !== null ? tricks[currentIdx] : null;
  // added in v2 when I  watched participant 1 cruise for ages without touching a
  // single trick, the v1 logger had genuinely nothing for this

  // introducing ===> cruising mode: a toggle that accumulates time spent cruising (rolling,
  // not attempting tricks). added in v2 after skaters pointed out that much of
  // a session is cruising rather than landing tricks, so a trick-only logger
  // mis-frames the session.
  const [cruising, setCruising] = useState(false);
  const [cruiseSecs, setCruiseSecs] = useState(session.cruiseSecs || 0);
  const cruiseStartRef = useRef(null);

  useEffect(() => {
    if (!cruising) return;
    cruiseStartRef.current = Date.now();
    const t = setInterval(() => {
      setCruiseSecs((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [cruising]);

  function fmtCruise(total) {
    const mm = String(Math.floor(total / 60)).padStart(2, '0');
    const ss = String(total % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function addTrick() {
    const name = draftName.trim();
    if (!name) return;
    const next = [...tricks, { name, attempts: 0, lands: 0 }];
    setTricks(next);
    setCurrentIdx(next.length - 1);
    setDraftName('');
    setAdding(false);
  }

  function bump(field) {
    if (currentIdx === null) return;
    setTricks(tricks.map((t, i) =>
      i === currentIdx ? { ...t, [field]: t[field] + 1 } : t
    ));
  }

  function finish() {
    onEnd({ ...session, tricks, cruiseSecs });
  }

  return (
    <div style={S.wrap}>
      <header style={S.head}>
        <div>
          <div style={S.spot} className="display">{session.spot}</div>
          <div style={S.timer} className="display tnum">{elapsed}</div>
        </div>
    {/* v2: this pill now flips between "rolling" and "cruising" depending on the toggle below*/}
        <div style={{...S.rolling, ...(cruising ? S.cruiseActive : {})}}>
          <span style={{...S.dot, ...(cruising ? S.dotCruise : {})}} />{cruising ? 'cruising' : 'rolling'}
        </div>
      </header>

      {current ? (
        <div style={S.currentCard}>
          <div style={S.currentTop}>
            <span style={S.currentName} className="display">{current.name}</span>
          </div>
          <div style={S.stats}>
            <div><div style={S.statLabel}>tries</div><div style={S.statNum} className="display tnum">{current.attempts}</div></div>
            <div><div style={S.statLabel}>landed</div><div style={{...S.statNum, color: 'var(--land)'}} className="display tnum">{current.lands}</div></div>
          </div>
        </div>
      ) : (
        <div style={S.emptyCard}>Add a trick to start logging.</div>
      )}

      {adding && (
        <div style={S.addRow}>
          <input
            ref={inputRef}
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTrick()}
            placeholder="Trick name"
            style={S.input}
          />
          <button onClick={addTrick} style={S.addBtn} className="display">add</button>
        </div>
      )}

      {tricks.length > 0 && (
        <div style={S.list}>
          {tricks.map((t, i) => (
            <button
              key={i}
              onClick={() => { setCurrentIdx(i); setAdding(false); }}
              style={{ ...S.listItem, ...(i === currentIdx ? S.listItemActive : {}) }}
            >
              <span>{t.name}</span>
              <span style={S.listStat} className="tnum">{t.attempts} · {t.lands} landed</span>
            </button>
          ))}
          
          {!adding && (
            <button onClick={() => setAdding(true)} style={S.addTrickRow} className="display">+ add trick</button>
          )}
        </div>
      )}

      <button
        onClick={() => setCruising((c) => !c)}
        style={{ ...S.cruiseBtn, ...(cruising ? S.cruiseBtnOn : {}) }}
        className="tap-pulse display"
      >
        {/* v2 addition the actual cruise mode control */}

        <span>{cruising ? 'stop cruising' : 'start cruising'}</span>
        <span style={S.cruiseTime} className="tnum">{fmtCruise(cruiseSecs)}</span>
      </button>

      <div style={S.spacer} />

      <div style={S.actions}>
        <button
          onClick={() => bump('attempts')}
          disabled={!current}
          style={{ ...S.bigBtn, ...S.bail, ...(current ? {} : S.disabled) }}
          className="tap-pulse display"
        >not yet</button>
        <button
          onClick={() => bump('lands')}
          disabled={!current}
          style={{ ...S.bigBtn, ...S.land, ...(current ? {} : S.disabled) }}
          className="tap-pulse display"
        >landed</button>
      </div>

      <button onClick={finish} style={S.endBtn} className="display">end session</button>
      <div style={S.gateHint}>card required to save</div>
    </div>
  );
}

const S = {
  wrap: { display: 'flex', flexDirection: 'column', minHeight: '100vh', padding: 'var(--pad)' },
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  spot: { fontSize: 15, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  timer: { fontSize: 34, fontWeight: 600, lineHeight: 1.1 },
  rolling: { display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, color: 'var(--land)', background: 'rgba(111,208,140,0.12)', padding: '6px 12px', borderRadius: 20 },
  dot: { width: 8, height: 8, borderRadius: '50%', background: 'var(--land)', display: 'inline-block' },
  currentCard: { background: 'var(--surface)', borderRadius: 'var(--r)', padding: 20, marginBottom: 12 },
  currentTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 },
  currentName: { fontSize: 26, fontWeight: 600 },
  stats: { display: 'flex', gap: 32 },
  statLabel: { fontSize: 13, color: 'var(--ink-dim)', marginBottom: 2 },
  statNum: { fontSize: 40, fontWeight: 600, lineHeight: 1 },
  emptyCard: { background: 'var(--surface)', borderRadius: 'var(--r)', padding: 28, textAlign: 'center', color: 'var(--ink-dim)', marginBottom: 12 },
  addRow: { display: 'flex', gap: 10, marginBottom: 12 },
  input: { flex: 1, background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', padding: '14px 16px', color: 'var(--ink)', fontSize: 17, fontFamily: 'var(--font-body)' },
  addBtn: { background: 'var(--hazard)', color: 'var(--hazard-ink)', borderRadius: 'var(--r-sm)', padding: '0 22px', fontSize: 18, fontWeight: 600 },
  list: { borderTop: '1px solid var(--line)', paddingTop: 6 },
  listItem: { width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 4px', fontSize: 15, color: 'var(--ink)', textAlign: 'left' },
  listItemActive: { color: 'var(--hazard)' },
  listStat: { color: 'var(--ink-dim)', fontSize: 14 },
  addTrickRow: { padding: '12px 4px', color: 'var(--ink-dim)', fontSize: 16 },
  spacer: { flex: 1, minHeight: 16 },
  cruiseActive: { background: 'rgba(245,208,32,0.15)', color: 'var(--hazard)' },
  dotCruise: { background: 'var(--hazard)' },
  cruiseBtn: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', height: 52, borderRadius: 'var(--r)', border: '1px solid var(--line)', color: 'var(--ink-dim)', fontSize: 16, padding: '0 18px', marginBottom: 12 },
  cruiseBtnOn: { background: 'linear-gradient(135deg, var(--hazard-2), var(--hazard))', color: 'var(--hazard-ink)', border: '1px solid rgba(255,255,255,0.3)', boxShadow: 'var(--glow-hazard)', fontWeight: 700 },
  cruiseTime: { fontSize: 17, fontWeight: 600 },
  actions: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 },
  bigBtn: { height: 108, borderRadius: 'var(--r)', fontSize: 20, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  bail: { background: 'var(--bail)', color: 'var(--ink)' },
  land: { background: 'linear-gradient(135deg, var(--land-2) 0%, var(--land) 60%, #14a866 100%)', color: '#052212', boxShadow: 'var(--glow-land)', border: '1px solid rgba(255,255,255,0.25)', fontWeight: 800 },
  disabled: { opacity: 0.4 },
  endBtn: { height: 52, borderRadius: 'var(--r)', border: '1px solid var(--line)', color: 'var(--ink)', fontSize: 17, fontWeight: 500 },
  gateHint: { textAlign: 'center', fontSize: 13, color: 'var(--ink-faint)', marginTop: 8 },
};
