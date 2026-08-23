import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto'; // provides a real in-memory IndexedDB for tests
import { saveSession, getAllSessions, getSession, deleteSession, clearAll } from '../db.js';

function makeSession(id, startedAt, reflection) {
  return {
    id,
    spot: 'Loading Bay',
    startedAt,
    endedAt: startedAt + 1000,
    tricks: [{ name: 'Kickflip', attempts: 10, lands: 3 }],
    card: { photo: new Blob(['img']), who: 'Jord', reflection },
  };
}

describe('storage layer (IndexedDB)', () => {
  beforeEach(async () => { await clearAll(); });

  it('saves a session and reads it back', async () => {
    await saveSession(makeSession('s1', 1000, 'first'));
    const got = await getSession('s1');
    expect(got.card.reflection).toBe('first');
    expect(got.tricks[0].lands).toBe(3);
  });

  it('preserves the photo Blob through storage', async () => {
    await saveSession(makeSession('s2', 2000, 'has photo'));
    const got = await getSession('s2');
    expect(got.card.photo).toBeInstanceOf(Blob); // photo survives as binary, not string
  });

  it('returns all sessions newest first', async () => {
    await saveSession(makeSession('old', 1000, 'older'));
    await saveSession(makeSession('new', 5000, 'newer'));
    const all = await getAllSessions();
    expect(all.map(s => s.id)).toEqual(['new', 'old']);
  });

  it('deletes a single session', async () => {
    await saveSession(makeSession('s3', 3000, 'to delete'));
    await deleteSession('s3');
    const all = await getAllSessions();
    expect(all.find(s => s.id === 's3')).toBeUndefined();
  });

  it('clears all sessions (the participant data-wipe control)', async () => {
    await saveSession(makeSession('a', 1000, 'a'));
    await saveSession(makeSession('b', 2000, 'b'));
    await clearAll();
    expect(await getAllSessions()).toEqual([]);
  });
});
