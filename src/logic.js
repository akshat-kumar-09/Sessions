// pure session logic, extracted from the screen components so it can be unit
// tested without a browser or a DOM. the screens import these functions; the
// tests import the same functions. this keeps the central rule of the app; 
// a session cannot be saved without a complete memory card. 

// compute totals across a session's tricks.
export function sessionTotals(tricks) {
  return tricks.reduce(
    (acc, t) => ({
      attempts: acc.attempts + (t.attempts || 0),
      lands: acc.lands + (t.lands || 0),
    }),
    { attempts: 0, lands: 0 }
  );
}

// increment an attempt or a landing for the trick at index i.
// a landing also counts as an attempt is a design choice we deliberately do
// NOT make here: not yet and landed are independent taps, matching the interface.
export function bumpTrick(tricks, index, field) {
  if (index == null || index < 0 || index >= tricks.length) return tricks;
  if (field !== 'attempts' && field !== 'lands') return tricks;
  return tricks.map((t, i) =>
    i === index ? { ...t, [field]: (t[field] || 0) + 1 } : t
  );
}

// add a new trick by name. blank or whitespace-only names are rejected.
export function addTrick(tricks, name) {
  const clean = (name || '').trim();
  if (!clean) return tricks;
  return [...tricks, { name: clean, attempts: 0, lands: 0 }];
}

// THE GATE. 
// a memory card is complete only when all three fields are present:
// a photo a non-empty "who" and a non-empty reflection. 
// this is the single predicate the save action depends
// on, and the property the whole study rests on.
export function isCardComplete(card) {
  if (!card) return false;
  const hasPhoto = Boolean(card.photo);
  const hasWho = Boolean((card.who || '').trim());
  const hasReflection = Boolean((card.reflection || '').trim());
  return hasPhoto && hasWho && hasReflection;
}

// session may be saved only if its card is complete. this is the guard the
// storage layer enforces; the interface cannot reach save without it.
export function canSaveSession(session) {
  return Boolean(session) && isCardComplete(session.card);
}
