import { useState, useRef } from 'react';
import { isCardComplete } from '../logic.js';

// the gate. this is the study's contribution made concrete. 
// no skip button. 
// all three fields are required; the save action stays disabled until
// they are present. 
// the only alternative to completing the card is to discard
// the entire session performance log included.
//
// photo never leaves the device: it is held as a blob, saved into
// IndexedDB, and never uploaded. 
// i never receive it.

export default function MemoryGate({ session, onComplete, onDiscard }) {
  const [photo, setPhoto] = useState(null);       // blob
  const [photoUrl, setPhotoUrl] = useState(null); // object URL for preview
  const [who, setWho] = useState('');
  const [reflection, setReflection] = useState('');
  const fileRef = useRef(null);

  const totalLands = session.tricks.reduce((n, t) => n + t.lands, 0);
  const totalTries = session.tricks.reduce((n, t) => n + t.attempts, 0);

  const ready = isCardComplete({ photo, who, reflection });
// this one line is doing all the work. 
// same function my tests check,
// so the button being disabled isn't a separate rule i could've gotten
// wrong twice, it's just this, read once
  function onPick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhoto(file);
    setPhotoUrl(URL.createObjectURL(file));
  }

  function save() {
    if (!ready) return;
    onComplete({
      photo,                       // blob, stored locally only
      who: who.trim(),
      reflection: reflection.trim(),
    });
  }

  return (
    <div style={S.wrap}>
      <header style={S.head}>
        <div style={S.kicker} className="display">before you save</div>
        <h1 style={S.title} className="display">The memory card</h1>
        <p style={S.sub}>
          {totalLands} landed from {totalTries} — nice. Now the part that makes it
          worth keeping.
        </p>
      </header>

      <label style={S.field}>
        <span style={S.label} className="display">Photo</span>
        <button style={S.photoBtn} onClick={() => fileRef.current?.click()} className="tap-pulse">
          {photoUrl
            ? <img src={photoUrl} alt="session" style={S.photo} />
            : <span style={S.photoPlaceholder}>Tap to add a photo of the session</span>}
        </button>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={onPick} style={{ display: 'none' }} />
        <span style={S.hint}>Shoot the spot, the board, the crew — not faces. It stays on your phone.</span>
      </label>

      <label style={S.field}>
        <span style={S.label} className="display">Who was there</span>
        <input value={who} onChange={(e) => setWho(e.target.value)} placeholder="Names, nicknames, or “solo”" style={S.input} />
      </label>

      <label style={S.field}>
        <span style={S.label} className="display">One line on the session</span>
        <textarea value={reflection} onChange={(e) => setReflection(e.target.value)} placeholder="What happened, how it felt, what you got" rows={2} style={S.textarea} />
      </label>

      <div style={S.spacer} />

      <button onClick={save} disabled={!ready} style={{ ...S.saveBtn, ...(ready ? {} : S.saveDisabled) }} className="display tap-pulse">
        {ready ? 'save session' : 'fill all three to save'}
      </button>
      <button onClick={onDiscard} style={S.discard} className="display">discard session</button>
    </div>
  );
}

const S = {
  wrap: { display: 'flex', flexDirection: 'column', minHeight: '100vh', padding: 'var(--pad)' },
  head: { marginBottom: 18 },
  kicker: { fontSize: 14, color: 'var(--electric-2)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 4, fontWeight: 800, textShadow: '0 0 16px rgba(157,107,255,0.5)' },
  title: { fontSize: 30, fontWeight: 600, marginBottom: 8 },
  sub: { color: 'var(--ink-dim)', fontSize: 15, lineHeight: 1.5 },
  field: { display: 'block', marginBottom: 16 },
  label: { display: 'block', fontSize: 15, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ink-dim)', marginBottom: 8 },
  photoBtn: { width: '100%', minHeight: 160, background: 'var(--surface)', border: '1px dashed var(--line)', borderRadius: 'var(--r)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 },
  photo: { width: '100%', height: 200, objectFit: 'cover' },
  photoPlaceholder: { color: 'var(--ink-faint)', fontSize: 15, padding: 24, textAlign: 'center' },
  hint: { display: 'block', fontSize: 13, color: 'var(--ink-faint)', marginTop: 8, lineHeight: 1.4 },
  input: { width: '100%', background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', padding: '14px 16px', color: 'var(--ink)', fontSize: 17, fontFamily: 'var(--font-body)' },
  textarea: { width: '100%', background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', padding: '14px 16px', color: 'var(--ink)', fontSize: 17, fontFamily: 'var(--font-body)', resize: 'none' },
  spacer: { flex: 1, minHeight: 20 },
  saveBtn: { height: 62, borderRadius: 'var(--r)', background: 'linear-gradient(135deg, var(--hazard-2) 0%, var(--hazard) 55%, #e0a800 100%)', color: 'var(--hazard-ink)', fontSize: 20, fontWeight: 800, marginBottom: 10, boxShadow: 'var(--glow-hazard)', border: '1px solid rgba(255,255,255,0.25)' },
  saveDisabled: { background: 'var(--surface-hi)', color: 'var(--ink-faint)' },
  discard: { height: 48, borderRadius: 'var(--r)', color: 'var(--ink-dim)', fontSize: 15 },
};
