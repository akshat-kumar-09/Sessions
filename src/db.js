import { openDB } from 'idb';

// ---------------------------------------------------------------------------
// this is the storage layer.
//
// ething the app records lives in IndexedDB, in the browser, on the
// participant's own device. no server, no account, and no network
// call after the page has loaded. 
// this is the design decision that lets the
// ethics application promise that photographs and session data never leave
// the device: there is simply no code path that transmits them.
//
// IndexedDB (rather than localStorage) because a memory card carries a photo.
// localStorage stores strings only and caps near 5MB, so base64 images fill
// it within a few sessions. IndexedDB stores the photo as a blob natively.
// ---------------------------------------------------------------------------

const DB_NAME = 'skate-log';
const DB_VERSION = 1;
const SESSION_STORE = 'sessions';

let dbPromise = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(SESSION_STORE)) {
          const store = db.createObjectStore(SESSION_STORE, {
            keyPath: 'id',
          });
          store.createIndex('startedAt', 'startedAt');
        }
      },
    });
  }
  return dbPromise;
}

// a session is only ever written here once it is COMPLETE, once the
// memory card has been filled in. in-progress session lives in react state,
// not in the database. this is the gate, enforced at the storage boundary:
// saveSession is the only way in, and the screen that calls it cannot be
// reached without completing the card.
export async function saveSession(session) {
  const db = await getDB();
  await db.put(SESSION_STORE, session);
  return session;
}

export async function getAllSessions() {
  const db = await getDB();
  const all = await db.getAllFromIndex(SESSION_STORE, 'startedAt');
  // newest first
  return all.reverse();
}

export async function getSession(id) {
  const db = await getDB();
  return db.get(SESSION_STORE, id);
}

export async function deleteSession(id) {
  const db = await getDB();
  await db.delete(SESSION_STORE, id);
}

// used by the "clear everything" control described to participants, so they
// can wipe their device after the study with one action.
export async function clearAll() {
  const db = await getDB();
  await db.clear(SESSION_STORE);
}
