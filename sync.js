// Modul sinkronisasi terisolasi (FR-7): offline-first, aman tanpa hardcoded API key.
// Mendukung Firebase Realtime Database URL (opsional) + PIN Keluarga untuk sync Ayah-Ibu.

(() => {
const SYNC_CFG_KEY = 'naeltrack_sync_cfg_v1';
const MIN_PIN_LENGTH = 8;
const MAX_LOGS = 2000;
const LOG_TYPES = new Set(['nen', 'pipis', 'pup', 'tidur']);

function getSyncConfig() {
  try {
    return JSON.parse(localStorage.getItem(SYNC_CFG_KEY)) || { endpoint: '', pin: '' };
  } catch {
    return { endpoint: '', pin: '' };
  }
}

function saveSyncConfig({ endpoint, pin }) {
  const cleanEndpoint = (endpoint || '').trim().replace(/\/+$/, '');
  const cleanPin = (pin || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
  const cfg = { endpoint: cleanEndpoint, pin: cleanPin };
  localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cfg));
  return cfg;
}

function getRoomUrl(cfg) {
  if (!cfg.endpoint || !cfg.pin) return null;
  if (!/^https:\/\//i.test(cfg.endpoint)) return null;
  if (cfg.pin.length < MIN_PIN_LENGTH) return null;
  // shortcut: REST Firebase RTDB dengan PIN sebagai path; tetap butuh rules aman, upgrade ke Auth jika multi-user ketat
  return `${cfg.endpoint}/naeltrack/${encodeURIComponent(cfg.pin)}.json`;
}

// Data cloud adalah input tidak tepercaya: hanya field yang dikenal, tipe valid, angka benar.
function sanitizeLog(raw) {
  if (!raw || typeof raw !== 'object' || !LOG_TYPES.has(raw.type)) return null;
  const ts = Number(raw.ts);
  if (!Number.isFinite(ts) || ts <= 0) return null;
  const id = String(raw.id || `${ts}-${Math.random().toString(36).slice(2, 6)}`)
    .replace(/[^A-Za-z0-9_-]/g, '')
    .slice(0, 64) || `${ts}-${Math.random().toString(36).slice(2, 6)}`;
  const log = { id, type: raw.type, ts };
  if (raw.type === 'nen') {
    log.side = raw.side === 'Kanan' ? 'Kanan' : 'Kiri';
    log.durationMin = Math.max(1, Math.round(Number(raw.durationMin) || 1));
    log.end = Number.isFinite(Number(raw.end)) ? Number(raw.end) : ts;
    if (raw.instant === true) log.instant = true;
  }
  return log;
}

function sanitizeLogs(list) {
  if (!Array.isArray(list)) return [];
  return list.map(sanitizeLog).filter(Boolean).slice(0, MAX_LOGS);
}

// Gabung log dari beberapa sumber berdasarkan id, terbaru dulu.
function mergeLogs(...lists) {
  const byId = new Map();
  for (const list of lists) {
    for (const log of sanitizeLogs(list)) byId.set(log.id, log);
  }
  return [...byId.values()].sort((a, b) => b.ts - a.ts).slice(0, MAX_LOGS);
}

function sanitizeState(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.logs)) return null;
  const hpl = typeof raw.hpl === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.hpl) ? raw.hpl : '';
  return {
    hpl,
    nextSide: raw.nextSide === 'Kanan' ? 'Kanan' : 'Kiri',
    logs: sanitizeLogs(raw.logs),
  };
}

async function pushCloudState(state) {
  const cfg = getSyncConfig();
  const url = getRoomUrl(cfg);
  if (!url || !navigator.onLine) return { ok: false, mode: 'local' };

  try {
    // Baca dulu agar log dari HP lain tidak tertimpa.
    // shortcut: GET lalu PUT masih bisa balapan dalam detik yang sama; upgrade ke transaksi Firebase bila perlu.
    const current = await fetch(url, { cache: 'no-store' });
    if (!current.ok) return { ok: false, mode: 'error' };
    const remote = await current.json().catch(() => null);
    const merged = {
      hpl: typeof state.hpl === 'string' ? state.hpl : '',
      nextSide: state.nextSide === 'Kanan' ? 'Kanan' : 'Kiri',
      logs: mergeLogs(state.logs, remote && remote.logs),
      updatedAt: Date.now(),
    };
    const res = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(merged),
    });
    return { ok: res.ok, mode: res.ok ? 'synced' : 'error' };
  } catch {
    return { ok: false, mode: 'offline' };
  }
}

async function pullCloudState() {
  const cfg = getSyncConfig();
  const url = getRoomUrl(cfg);
  if (!url || !navigator.onLine) return null;

  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    return sanitizeState(data);
  } catch {
    return null;
  }
}

window.NaelTrack = window.NaelTrack || {};
Object.assign(window.NaelTrack, {
  getSyncConfig,
  saveSyncConfig,
  pushCloudState,
  pullCloudState,
  mergeLogs,
});
})();
