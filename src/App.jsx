import { useState, useEffect } from 'react';
import { saveSession, getAllSessions } from './db';
import Archive from './screens/Archive';
import Logger from './screens/Logger';
import MemoryGate from './screens/MemoryGate';
import SessionDetail from './screens/SessionDetail';
import './styles.css';

// the app is a small state machine over four screens:
//   archive --start--> logger --end--> gate --save--> archive
//   archive --tap a session--> detail --back--> archive
// the research claim lives in the one-way street from logger to gate:
// there is no "save without a memory" transition, by construction.
//
//spent way too long trying to do this with a router library before
// realising 4 screens + one variable is literally all I need

const SCREEN = { ARCHIVE: 'archive', LOGGER: 'logger', GATE: 'gate', DETAIL: 'detail' };

function makeId() {
  return `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [screen, setScreen] = useState(SCREEN.ARCHIVE);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liveSession, setLiveSession] = useState(null);
  const [pendingSession, setPendingSession] = useState(null);
  const [openSessionId, setOpenSessionId] = useState(null);

  async function refresh() {
    setSessions(await getAllSessions());
    setLoading(false);
  }

  useEffect(() => { refresh(); }, []);

  function startSession(spot) {
    setLiveSession({ id: makeId(), spot: spot || 'Session', startedAt: Date.now(), tricks: [] });
    setScreen(SCREEN.LOGGER);
  }

  // doesn't touch the db, just parks the log and sends to the gate

  function endSession(loggedSession) {
    setPendingSession({ ...loggedSession, endedAt: Date.now() });
    setLiveSession(null);
    setScreen(SCREEN.GATE);
  }

  // the gate is the only caller of saveSession. the session reaches the database
  // only once a card exists.
  async function completeWithCard(card) {
    const full = { ...pendingSession, card };
    await saveSession(full);
    setPendingSession(null);
    await refresh();
    setOpenSessionId(full.id);
    setScreen(SCREEN.DETAIL);
  }

  // discarding a sesh throws the whole session away, performance log included. this
  // makes the card the price of keeping the numbers. smartly. 
  function discardPending() {
    setPendingSession(null);
    setScreen(SCREEN.ARCHIVE);
  }

  function openSession(id) {
    setOpenSessionId(id);
    setScreen(SCREEN.DETAIL);
  }

  return (
    <div className="app">
      {screen === SCREEN.ARCHIVE && (
        <Archive sessions={sessions} loading={loading} onStart={startSession} onOpen={openSession} onCleared={refresh} />
      )}
      {screen === SCREEN.LOGGER && liveSession && (
        <Logger session={liveSession} onEnd={endSession} />
      )}
      {screen === SCREEN.GATE && pendingSession && (
        <MemoryGate session={pendingSession} onComplete={completeWithCard} onDiscard={discardPending} />
      )}
      {screen === SCREEN.DETAIL && openSessionId && (
        <SessionDetail
          sessionId={openSessionId}
          onBack={() => setScreen(SCREEN.ARCHIVE)}
          onDeleted={async () => { await refresh(); setScreen(SCREEN.ARCHIVE); }}
        />
      )}
    </div>
  );
}
