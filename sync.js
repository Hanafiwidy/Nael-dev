// Modul sinkronisasi terisolasi (FR-7): offline-first, aman tanpa hardcoded API key.
// Mendukung Firebase Realtime Database URL (opsional) + PIN Keluarga untuk sync Ayah-Ibu.

(() => {
const SYNC_CFG_KEY = 'naeltrack_sync_cfg_v1';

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
  // shortcut: memakai REST PUT/GET Firebase RTDB dengan PIN path; upgrade ke Auth/SDK jika butuh multi-user ketat
  return `${cfg.endpoint}/naeltrack/${encodeURIComponent(cfg.pin)}.json`;
}

async function pushCloudState(state) {
  const cfg = getSyncConfig();
  const url = getRoomUrl(cfg);
  if (!url || !navigator.onLine) return { ok: false, mode: 'local' };

  try {
    const res = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...state, updatedAt: Date.now() }),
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
    return data && Array.isArray(data.logs) ? data : null;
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
});
})();
