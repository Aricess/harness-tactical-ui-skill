/* Tactical HUD: one Windows desktop notice for a completed turn or an unanswered
 * human question. The UI animation belongs to the independent Client half. */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(HERE, 'notify.ps1');
const POWERSHELL = join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
const MIN_GAP_MS = 1200;
const WAIT_THRESHOLD_MS = 650;
const STOP_SETTLE_MS = 900;
const NOTICE_HOLD_MS = 5000;
// The WPF window spends ~180 ms fading in and ~320 ms fading out; reserve
// startup time too so a subsequent completion never cuts its full 5 s short.
const REPLY_PROTECTION_MS = NOTICE_HOLD_MS + 1300;
const FAILURE_REASONS = new Set(['error', 'blocked', 'max-tokens', 'interrupted']);
let child = null;
let lastSentAt = 0;
let replyProtectedUntil = 0;

function encode(value) { return Buffer.from(value, 'utf8').toString('base64'); }

function showNotification(durationMs, kind = 'complete') {
  if (process.platform !== 'win32' || !existsSync(SCRIPT)) return false;
  const now = Date.now();
  if (kind === 'complete' && (now < replyProtectedUntil || now - lastSentAt < MIN_GAP_MS)) return false;
  const args = [
    '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', SCRIPT,
    '-TitleB64', encode('任务完成，请注意确认。'),
    '-DetailB64', encode(' '), '-KickerB64', encode('//通知//'),
    '-DurationMs', kind === 'reply' ? '-1' : String(Math.max(0, Math.round(durationMs))),
    '-Kind', kind, '-HoldMs', '5000',
  ];
  try {
    if (child !== null && child.exitCode === null) {
      child.removeAllListeners('exit');
      child.kill();
    }
    child = spawn(POWERSHELL, args, { windowsHide: true, stdio: 'ignore' });
    child.on('error', (error) => { console.error('overdrive notification launch failed:', error); });
    child.on('exit', (code) => {
      if (code !== null && code !== 0) console.error('overdrive notification exited:', code);
    });
    lastSentAt = now;
    if (kind === 'reply') replyProtectedUntil = now + REPLY_PROTECTION_MS;
    return true;
  } catch { return false; }
}

/** One deduplicated pending human request. A timed question remains pending
 * after its tool result says {pending:true}; an answered one is cleared. */
export function createWaitTracker(notify, delay = WAIT_THRESHOLD_MS) {
  const pending = new Map();
  function begin(sessionId, requestId) {
    const key = `${sessionId}\u0000${requestId}`;
    if (pending.has(key)) return;
    const record = { sessionId, requestId, notified: false, timer: null };
    record.timer = setTimeout(() => {
      record.timer = null;
      if (pending.get(key) !== record) return;
      record.notified = notify(sessionId, requestId) === true;
    }, delay);
    pending.set(key, record);
  }
  function end(sessionId, requestId) {
    const key = `${sessionId}\u0000${requestId}`;
    const record = pending.get(key);
    if (record === undefined) return;
    if (record.timer !== null) clearTimeout(record.timer);
    pending.delete(key);
  }
  function has(sessionId, requestId) {
    if (requestId !== undefined) return pending.has(`${sessionId}\u0000${requestId}`);
    for (const record of pending.values()) if (record.sessionId === sessionId) return true;
    return false;
  }
  function clearSession(sessionId) {
    for (const record of pending.values()) {
      if (record.sessionId === sessionId) end(record.sessionId, record.requestId);
    }
  }
  function clear() {
    for (const record of pending.values()) if (record.timer !== null) clearTimeout(record.timer);
    pending.clear();
  }
  return { begin, end, has, clearSession, clear };
}

function pendingResult(content) {
  const text = content?.find?.(part => part.type === 'text')?.text;
  if (typeof text !== 'string') return false;
  try { return JSON.parse(text)?.pending === true; } catch { return false; }
}

export function apply(ctx) {
  console.info('[overdrive-skin] host notification handlers v2026-12-07.1 loaded');
  if (process.platform !== 'win32') return;
  const runningBySession = new Map();
  const startedAt = new Map();
  const latestTurn = new Map();
  const failureTurns = new Map();
  const stopTimers = new Map();
  const recentlyWaiting = new Map();
  const tracker = createWaitTracker((id) => {
    const delivered = showNotification(0, 'reply');
    if (delivered) recentlyWaiting.set(id, Date.now());
    return delivered;
  });
  const activeRequests = new Map();
  const trackRequest = (id, requestId) => {
    if (!activeRequests.has(id)) activeRequests.set(id, new Set());
    activeRequests.get(id).add(requestId);
    tracker.begin(id, requestId);
  };
  const clearWait = (sessionId, requestId) => {
    tracker.end(sessionId, requestId);
    const requests = activeRequests.get(sessionId);
    requests?.delete(requestId);
    if (requests?.size === 0) activeRequests.delete(sessionId);
    if (!tracker.has(sessionId)) {
      const pendingStop = stopTimers.get(sessionId);
      if (pendingStop !== undefined && recentlyWaiting.has(sessionId)) {
        clearTimeout(pendingStop);
        stopTimers.delete(sessionId);
      }
      recentlyWaiting.delete(sessionId);
    }
  };

  // The pre-dispatch event marks a real ask_user_question as soon as it is
  // admitted. The result event clears only an answered/failed request; timed
  // {pending:true} questions remain answerable after the foreground call ends.
  ctx.on('tools/pre-execute', async (exec, next) => {
    if (exec.name !== 'ask_user_question' || exec.agent === undefined) return next();
    const requestId = `question:${exec.callId}`;
    if (!exec.signal?.aborted) trackRequest(exec.agent.id, requestId);
    // Approval gates may return `ask` and keep the same tool pending;
    // the committed tool/result or approval/decided event closes it.
    return next();
  }, { global: true });
  ctx.on('tools/result', (exec, result) => {
    if (exec.name !== 'ask_user_question' || exec.agent === undefined) return;
    const requestId = `question:${exec.callId}`;
    if (tracker.has(exec.agent.id, requestId) && !pendingResult(result.content)) {
      clearWait(exec.agent.id, requestId);
    }
  }, { global: true });

  // The durable event feed also covers timed questions after a foreground
  // timeout, PTC sub-dispatches, approval audits and late user answers.
  ctx.on('session/event', (session, event) => {
    const id = session.id;
    switch (event.type) {
      case 'turn/start':
        latestTurn.set(id, event.data.turn);
        failureTurns.delete(id);
        break;
      case 'turn/end':
        latestTurn.set(id, event.data.turn);
        if (FAILURE_REASONS.has(event.data.reason?.kind)) failureTurns.set(id, event.data.turn);
        else failureTurns.delete(id);
        break;
      case 'tool/call':
        if (event.data.name === 'ask_user_question') trackRequest(id, `question:${event.data.callId}`);
        break;
      case 'tool/result': {
        const requestId = `question:${event.data.message.toolCallId}`;
        if (tracker.has(id, requestId) && !pendingResult(event.data.message.content)) clearWait(id, requestId);
        break;
      }
      case 'tool/ptc-dispatch-start':
        if (event.data.name === 'ask_user_question') trackRequest(id, `question:${event.data.subCallId}`);
        break;
      case 'tool/ptc-dispatch':
        if (event.data.name === 'ask_user_question') {
          const requestId = `question:${event.data.subCallId}`;
          if (pendingResult(event.data.content)) trackRequest(id, requestId);
          else clearWait(id, requestId);
        }
        break;
      case 'user/message':
        if (event.data.source?.kind === 'user-question-reply') {
          clearWait(id, `question:${event.data.source.callId}`);
        }
        break;
      case 'approval/asked':
        trackRequest(id, `approval:${event.data.id}`);
        break;
      case 'approval/decided':
        clearWait(id, `approval:${event.data.id}`);
        break;
      default:
        break;
    }
  }, { global: true });

  ctx.on('agent/error', ({ agent, turn }) => {
    if (agent?.id === undefined) return;
    if (turn !== undefined) failureTurns.set(agent.id, turn);
  }, { global: true });

  ctx.on('session/disposed', (session) => {
    tracker.clearSession(session.id);
    activeRequests.delete(session.id);
    recentlyWaiting.delete(session.id);
    runningBySession.delete(session.id);
    startedAt.delete(session.id);
    latestTurn.delete(session.id);
    failureTurns.delete(session.id);
    const timer = stopTimers.get(session.id);
    if (timer !== undefined) clearTimeout(timer);
    stopTimers.delete(session.id);
  }, { global: true });

  ctx.on('api-session/status', (sessionId, running) => {
    const before = runningBySession.get(sessionId);
    runningBySession.set(sessionId, running);
    if (running === true && before !== true) {
      startedAt.set(sessionId, performance.now());
      if (failureTurns.has(sessionId) && latestTurn.get(sessionId) !== failureTurns.get(sessionId)) {
        failureTurns.delete(sessionId);
      }
      recentlyWaiting.delete(sessionId);
      // A tool/call can commit before this running edge. Keep its pending
      // record; the matching result or human reply owns its cleanup.
      // An old continued question can remain answerable across turns; do not
      // let it silence notices for subsequent independent work.
      const oldTimer = stopTimers.get(sessionId);
      if (oldTimer !== undefined) clearTimeout(oldTimer);
      stopTimers.delete(sessionId);
    }
    if (before === true && running === false) {
      const start = startedAt.get(sessionId);
      startedAt.delete(sessionId);
      const elapsed = start === undefined ? 0 : performance.now() - start;
      // Allow a pending tool/result or approval audit batch to settle before
      // deciding whether this stop is a completion or a human-input pause.
      const oldTimer = stopTimers.get(sessionId);
      if (oldTimer !== undefined) clearTimeout(oldTimer);
      const timer = setTimeout(() => {
        stopTimers.delete(sessionId);
        if (runningBySession.get(sessionId) !== false) return;
        // A question may appear in the same committed batch as this stop.
        if (tracker.has(sessionId) || recentlyWaiting.has(sessionId)) return;
        const kind = failureTurns.has(sessionId)
          && (latestTurn.get(sessionId) === undefined || failureTurns.get(sessionId) === latestTurn.get(sessionId))
          ? 'failed' : 'complete';
        showNotification(elapsed, kind);
        failureTurns.delete(sessionId);
      }, STOP_SETTLE_MS);
      stopTimers.set(sessionId, timer);
    }
  });

  ctx.effect(() => () => {
    for (const timer of stopTimers.values()) clearTimeout(timer);
    stopTimers.clear();
    tracker.clear();
    activeRequests.clear();
    recentlyWaiting.clear();
    runningBySession.clear();
    startedAt.clear();
    latestTurn.clear();
    failureTurns.clear();
  });
}
