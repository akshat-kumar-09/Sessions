import { useState, useEffect } from 'react';
import { getSession, deleteSession } from '../db';

// the detail screen. 
// the two artefacts TOGETHER = the performance log and the memory card 
// this pairing is the whole point: it is where a
// skater sees that the numbers and the memory belong to the same session, and
// it is the screen research question 3 is really about.

export default function SessionDetail({ sessionId, onBack, onDeleted }) {
  const [session, setSession] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);

  useEffect(() => {
    let url;
    getSession(sessionId).then((s) => {
      setSession(s);
      if (s?.card?.photo) {
        url = URL.createObjectURL(s.card.photo);
        setPhotoUrl(url);
      }
    });
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [sessionId]);

  if (!session) return <div style={S.wrap}><div style={{ color: 'var(--ink-dim)' }}>Loading…</div></div>;

  const lands = session.tricks.reduce((n, t) => n + t.lands, 0);
  const tries = session.tricks.reduce((n, t) => n + t.attempts, 0);
  const date = new Date(session.startedAt).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

  async function remove() {
    await deleteSession(sessionId);
    onDeleted();
  }

  return (
    <div style={S.wrap}>
      <button onClick={onBack} style={S.back} className="display">‹ sessions</button>

      {photoUrl && <img src={photoUrl} alt="session" style={S.hero} />}

      <div style={S.card}>
        <div style={S.reflection} className="display">“{session.card.reflection}”</div>
        <div style={S.meta}>{date} · with {session.card.who}</div>
      </div>

      <div style={S.logCard}>
        <div style={S.logHead} className="display">The log</div>
        <div style={S.totals}>
          <div><div style={S.tLabel}>tricks</div><div style={S.tNum} className="display tnum">{session.tricks.length}</div></div>
          <div><div style={S.tLabel}>tries</div><div style={S.tNum} className="display tnum">{tries}</div></div>
          <div><div style={S.tLabel}>landed</div><div style={{...S.tNum, color:'var(--land)'}} className="display tnum">{lands}</div></div>
        </div>
        <div style={S.trickList}>
          {session.tricks.map((t, i) => (
            <div key={i} style={S.trickRow}>
              <span>{t.name}</span>
              <span style={S.trickStat} className="tnum">{t.lands}/{t.attempts}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={S.spacer} />
      <button onClick={remove} style={S.del} className="display">delete session</button>
    </div>
  );
}

const S = {
  wrap: { display: 'flex', flexDirection: 'column', minHeight: '100vh', padding: 'var(--pad)' },
  back: { alignSelf: 'flex-start', color: 'var(--ink-dim)', fontSize: 16, marginBottom: 16 },
  hero: { width: '100%', height: 220, objectFit: 'cover', borderRadius: 'var(--r)', marginBottom: 14 },
  card: { background: 'var(--surface)', borderRadius: 'var(--r)', padding: 20, marginBottom: 12 },
  reflection: { fontSize: 21, fontWeight: 500, lineHeight: 1.3, marginBottom: 10 },
  meta: { fontSize: 14, color: 'var(--ink-dim)' },
  logCard: { background: 'var(--surface)', borderRadius: 'var(--r)', padding: 20 },
  logHead: { fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink-dim)', marginBottom: 14 },
  totals: { display: 'flex', gap: 28, marginBottom: 18 },
  tLabel: { fontSize: 12, color: 'var(--ink-dim)', marginBottom: 2 },
  tNum: { fontSize: 30, fontWeight: 600, lineHeight: 1 },
  trickList: { borderTop: '1px solid var(--line)', paddingTop: 10 },
  trickRow: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 15 },
  trickStat: { color: 'var(--ink-dim)' },
  spacer: { flex: 1, minHeight: 20 },
  del: { height: 48, borderRadius: 'var(--r)', color: 'var(--ink-faint)', fontSize: 15 },
};
