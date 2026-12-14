(() => {
const {
  NAEL_PROFILE,
  MIKHA_PROFILE,
  MILESTONE_RANGES,
  getMikhaAgeInfo,
  getMilestoneData,
  SIMULATIONS,
  getBabyAgeInfo,
  getPhaseData,
  getNewbornDailyTarget,
  analyzeFussiness,
  getSyncConfig,
  saveSyncConfig,
  pushCloudState,
  pullCloudState,
  mergeLogs,
} = window.NaelTrack;

const STORAGE_KEY = 'naeltrack_state_v1';
const BACKUP_KEY = 'naeltrack_state_backup_v1';
const THEME_KEY = 'naeltrack_theme_v1';
const PROFILE_KEY = 'naeltrack_active_profile';
const MAX_LOGS = 2000;
const DAY_MS = 86400000;

const $ = (id) => document.getElementById(id);

function applyTheme(theme) {
  const mode = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', mode);
  localStorage.setItem(THEME_KEY, mode);
  const meta = $('meta-theme-color');
  if (meta) meta.setAttribute('content', mode === 'light' ? '#FAF7F0' : '#000000');
  const sun = $('theme-icon-sun');
  const moon = $('theme-icon-moon');
  if (sun && moon) {
    sun.toggleAttribute('hidden', mode === 'dark');
    moon.toggleAttribute('hidden', mode === 'light');
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  applyTheme(current === 'light' ? 'dark' : 'light');
}

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (raw && Array.isArray(raw.logs)) {
      return {
        hpl: raw.hpl || '',
        nextSide: raw.nextSide === 'Kanan' ? 'Kanan' : 'Kiri',
        activeNen: raw.activeNen || null,
        logs: raw.logs,
      };
    }
  } catch {
    // Abaikan JSON rusak dan pakai state awal
  }
  return { hpl: '', nextSide: 'Kiri', activeNen: null, logs: [] };
}

let state = loadState();
let activeProfile = localStorage.getItem(PROFILE_KEY) === 'mikha' ? 'mikha' : 'nael';
let selectedWeek = getBabyAgeInfo(new Date(), state.hpl).actualWeek;
let selectedMikhaRange = getMikhaAgeInfo(new Date()).rangeId;
let nenTickerId = null;
let toastTimerId = null;

function persist({ sync = true } = {}) {
  state.logs = state.logs.slice(0, MAX_LOGS);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  if (sync) {
    pushCloudState(state);
  }
}

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimerId);
  toastTimerId = setTimeout(() => {
    el.hidden = true;
  }, 2400);
}

function formatClock(ts) {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}.${mm}`;
}

function formatMmSs(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function getLastLogsByType() {
  const latest = { nen: null, pipis: null, pup: null, tidur: null };
  for (const log of state.logs) {
    if (!latest[log.type] || log.ts > latest[log.type].ts) latest[log.type] = log;
  }
  return latest;
}

function renderHeaderAndHandover() {
  if (activeProfile === 'mikha') {
    const mikha = getMikhaAgeInfo(new Date());
    $('brand-sub').textContent = MIKHA_PROFILE.name;
    $('age-pill').textContent = `${mikha.shortLabel} • ${mikha.rangeLabel}`;
    document.title = 'NaelTrack — Mikha';
    return;
  }
  $('brand-sub').textContent = NAEL_PROFILE.name;
  document.title = 'NaelTrack — Co-Pilot Harian Nael';
  const age = getBabyAgeInfo(new Date(), state.hpl);
  $('age-pill').textContent = `Hari ${age.umurHari} • W${age.actualWeek}`;

  const last = getLastLogsByType();
  const parts = [];

  if (state.activeNen) {
    parts.push(`Sedang Nen ${state.activeNen.side} (${formatMmSs(Date.now() - state.activeNen.start)})`);
  } else if (last.nen) {
    parts.push(last.nen.instant
      ? `Nen ${last.nen.side} (${formatClock(last.nen.ts)})`
      : `Nen ${last.nen.side} ${last.nen.durationMin} mnt (${formatClock(last.nen.end || last.nen.ts)})`);
  }

  const lastDiaper = state.logs.find((l) => l.type === 'pipis' || l.type === 'pup');
  if (lastDiaper) {
    const label = lastDiaper.type === 'pipis' ? 'Pipis' : 'Pup';
    parts.push(`Popok ${label} (${formatClock(lastDiaper.ts)})`);
  }

  if (last.tidur) {
    parts.push(`Tidur (${formatClock(last.tidur.ts)})`);
  }

  const dot = $('handover-dot');
  if (dot) dot.hidden = !parts.length;

  $('handover-text').textContent = parts.length
    ? parts.join(' • ')
    : 'Belum ada catatan hari ini. Ketuk tombol di bawah untuk mulai mencatat.';
}

function getHeroMoodSvg(type) {
  if (type === 'stormy') {
    return `
      <svg viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="29" fill="var(--gold-soft)" stroke="var(--gold-border)" stroke-width="2"/>
        <path d="M21 37h22a6.5 6.5 0 0 0 1.2-12.9A9.5 9.5 0 0 0 26 21.5a7.5 7.5 0 0 0-5 15.5z" fill="var(--surface)" stroke="var(--gold)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M26 43l-1.5 4M33 43l-1.5 4M40 43l-1.5 4" stroke="var(--teal)" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`;
  }
  return `
    <svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="29" fill="var(--teal-soft)" stroke="var(--teal-border)" stroke-width="2"/>
      <circle cx="38" cy="24" r="7" fill="var(--gold)" fill-opacity="0.85"/>
      <path d="M20 40h23a6.5 6.5 0 0 0 1-12.9A9 9 0 0 0 26.5 24.5a7.5 7.5 0 0 0-6.5 15.5z" fill="var(--surface)" stroke="var(--teal)" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="28" cy="33" r="1.2" fill="var(--text)"/>
      <circle cx="35" cy="33" r="1.2" fill="var(--text)"/>
      <path d="M29.5 35.8c1.2 1.4 2.8 1.4 4 0" stroke="var(--coral)" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
}

function renderHeroAndDetective() {
  const age = getBabyAgeInfo(new Date(), state.hpl);
  const phase = getPhaseData(selectedWeek, age.hplOffsetWeeks);
  $('hero-date').textContent = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  $('hero-week-heading').textContent = `Minggu ${phase.week} • ${phase.title}`;
  $('hero-card').classList.toggle('is-stormy', phase.type === 'stormy');
  $('hero-mood-art').innerHTML = getHeroMoodSvg(phase.type);
  const badge = $('hero-phase-badge');
  badge.textContent = phase.typeLabel;
  badge.className = `phase-badge ${phase.type}`;

  const previewBar = $('hero-preview-bar');
  if (selectedWeek !== age.actualWeek) {
    previewBar.hidden = false;
    $('hero-preview-label').textContent = `Mode Pratinjau Minggu ${phase.week} (usia Nael: Minggu ${age.actualWeek})`;
  } else {
    previewBar.hidden = true;
  }

  const tagsEl = $('hero-tags');
  tagsEl.innerHTML = phase.tags.length
    ? phase.tags.map((t) => `<span class="phase-tag">${t}</span>`).join('')
    : '<span class="phase-tag is-calm">Fase Stabil</span>';

  $('hero-summary').textContent = phase.summary;
  $('hero-signs').innerHTML = phase.signs.map((s) => `<li>${s}</li>`).join('');
  $('hero-solutions').innerHTML = phase.solutions.map((s) => `<li>${s}</li>`).join('');
  $('hero-next-side').textContent = `Sisi berikutnya: ${state.nextSide}`;
  $('hero-hpl-note').textContent = state.hpl
    ? `HPL: ${state.hpl} (geser Leap ${age.hplOffsetWeeks >= 0 ? '+' : ''}${age.hplOffsetWeeks} mgg)`
    : 'HPL: default tgl lahir (8 Des 2026)';

  // Detektif Rewel
  const analysis = analyzeFussiness(phase, getLastLogsByType(), Date.now());
  $('detective-badge').textContent = analysis.badge;
  $('detective-headline').textContent = analysis.headline;
  $('detective-detail').textContent = analysis.detail;
  $('detective-steps').innerHTML = analysis.steps.map((step) => `<li>${step}</li>`).join('');
}

function renderPhaseMap() {
  const age = getBabyAgeInfo(new Date(), state.hpl);

  // Simulasi cepat
  $('sim-buttons').innerHTML = SIMULATIONS.map((sim) => {
    const targetWeek = sim.week ?? age.actualWeek;
    const isActive = selectedWeek === targetWeek;
    return `<button class="sim-btn ${isActive ? 'active' : ''}" type="button" data-sim-week="${targetWeek}">${sim.label}</button>`;
  }).join('');

  // Timeline W1-W52
  const timelineEl = $('phase-timeline');
  const nodes = [];
  for (let w = 1; w <= 52; w++) {
    const p = getPhaseData(w, age.hplOffsetWeeks);
    const classes = ['week-node', p.type];
    if (w === age.actualWeek) classes.push('is-actual');
    if (w === selectedWeek) classes.push('selected');

    const dots = [`<i class="dot ${p.type === 'stormy' ? 'dot-stormy' : 'dot-sunny'}"></i>`];
    if (p.isGrowthSpurt) dots.push('<i class="dot dot-gs"></i>');
    if (p.regressionName) dots.push('<i class="dot dot-reg"></i>');

    nodes.push(`
      <button class="${classes.join(' ')}" type="button" role="option" aria-selected="${w === selectedWeek}" data-week="${w}">
        <span class="week-node-label">W${w}</span>
        <span class="week-node-dots">${dots.join('')}</span>
      </button>
    `);
  }
  timelineEl.innerHTML = nodes.join('');

  const selectedEl = timelineEl.querySelector('.week-node.selected');
  if (selectedEl) {
    selectedEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }
}

function getLast24hLogs() {
  const cutoff = Date.now() - DAY_MS;
  return state.logs.filter((l) => l.ts >= cutoff);
}

function renderTargetsAndHistory() {
  const age = getBabyAgeInfo(new Date(), state.hpl);
  const recent = getLast24hLogs();
  const pipisCount = recent.filter((l) => l.type === 'pipis').length;
  const pupCount = recent.filter((l) => l.type === 'pup').length;

  const target = getNewbornDailyTarget(age.umurHari);
  const pipisGoal = target ? target.pipisTarget : 6;
  const pupGoal = target ? target.pupTarget : 2;

  $('target-subtitle').textContent = target
    ? `Hari ke-${age.umurHari} • Pantau kecukupan ASI`
    : `Minggu ${age.actualWeek} • Output popok 24 jam`;
  $('pipis-count-label').textContent = `${pipisCount} / ${pipisGoal}`;
  $('pup-count-label').textContent = `${pupCount} / ${pupGoal}`;
  $('pipis-bar').style.width = `${Math.min(100, (pipisCount / pipisGoal) * 100)}%`;
  $('pup-bar').style.width = `${Math.min(100, (pupCount / pupGoal) * 100)}%`;
  $('target-note').textContent = target
    ? target.note
    : 'Nael sudah lewat 14 hari awal; tetap pantau minimal 6+ popok basah per hari.';

  // Riwayat 24 jam
  $('history-count').textContent = `${recent.length} catatan`;
  const listEl = $('history-list');
  if (!recent.length) {
    listEl.innerHTML = '<li class="history-empty">Belum ada catatan dalam 24 jam terakhir.</li>';
    return;
  }

  const iconMap = {
    nen: '<svg class="history-ico is-nen" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6v2.5l2 2.5v9.5a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 7 18.5V9l2-2.5V4z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2"/></svg>',
    pipis: '<svg class="history-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5C8.5 8.2 6.5 11.4 6.5 14.5a5.5 5.5 0 0 0 11 0c0-3.1-2-6.3-5.5-11z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/></svg>',
    pup: '<svg class="history-ico is-pup" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 9.5h15l-1 6.5a5.5 5.5 0 0 1-5.4 4.5h-2.2a5.5 5.5 0 0 1-5.4-4.5l-1-6.5z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/></svg>',
    tidur: '<svg class="history-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.5 14.2A6.8 6.8 0 0 1 9.8 5.5a6.8 6.8 0 1 0 8.7 8.7z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/></svg>',
  };

  const labelMap = {
    nen: (l) => (l.instant ? `Nen ${l.side}` : `Nen ${l.side} • ${l.durationMin} menit`),
    pipis: () => 'Popok Pipis',
    pup: () => 'Popok Pup',
    tidur: () => 'Mulai Tidur',
  };

  listEl.innerHTML = recent
    .slice(0, 20)
    .map(
      (log) => `
      <li class="history-item">
        <span class="history-main">${iconMap[log.type]}<span>${labelMap[log.type](log)} <span class="history-time">(${formatClock(log.ts)})</span></span></span>
        <button class="del-log-btn" type="button" data-del-id="${log.id}" aria-label="Hapus catatan">Hapus</button>
      </li>
    `,
    )
    .join('');
}

function renderNenButtons() {
  const kiri = $('btn-nen-kiri');
  const kanan = $('btn-nen-kanan');
  const activeSide = state.activeNen?.side;
  kiri.classList.toggle('is-running', activeSide === 'Kiri');
  kanan.classList.toggle('is-running', activeSide === 'Kanan');
  kiri.classList.toggle('is-next', !state.activeNen && state.nextSide === 'Kiri');
  kanan.classList.toggle('is-next', !state.activeNen && state.nextSide === 'Kanan');
  $('nen-kiri-label').textContent = activeSide === 'Kiri' ? formatMmSs(Date.now() - state.activeNen.start) : 'Nen Kiri';
  $('nen-kanan-label').textContent = activeSide === 'Kanan' ? formatMmSs(Date.now() - state.activeNen.start) : 'Nen Kanan';
  if (state.activeNen && !nenTickerId) {
    nenTickerId = setInterval(() => {
      if (!state.activeNen) return;
      renderNenButtons();
      renderHeaderAndHandover();
    }, 1000);
  } else if (!state.activeNen && nenTickerId) {
    clearInterval(nenTickerId);
    nenTickerId = null;
  }
}

function applyProfileVisibility() {
  const isMikha = activeProfile === 'mikha';
  $('profile-nael-btn').classList.toggle('active', !isMikha);
  $('profile-mikha-btn').classList.toggle('active', isMikha);
  $('profile-nael-btn').setAttribute('aria-pressed', String(!isMikha));
  $('profile-mikha-btn').setAttribute('aria-pressed', String(isMikha));
  for (const id of ['handover-banner', 'hero-card', 'phase-map-card', 'detective-target-grid', 'history-card', 'thumb-bar']) {
    $(id).hidden = isMikha;
  }
  $('mikha-hero-card').hidden = !isMikha;
  $('mikha-milestone-card').hidden = !isMikha;
  document.querySelector('.app-shell').classList.toggle('is-mikha', isMikha);
  if (isMikha && nenTickerId) {
    clearInterval(nenTickerId);
    nenTickerId = null;
  }
}

function renderMikha() {
  const age = getMikhaAgeInfo(new Date());
  $('mikha-phase-badge').textContent = age.phaseLabel;
  $('mikha-age-heading').textContent = age.label;
  $('mikha-age-detail').textContent = `${MIKHA_PROFILE.name} • Lahir 18 Sep 2024 • ${age.totalMonths} bulan penuh`;
  $('milestone-active-label').textContent = `${getMilestoneData(selectedMikhaRange).label}${selectedMikhaRange === age.rangeId ? ' (Usia Sekarang)' : ''}`;
  $('milestone-range-row').innerHTML = MILESTONE_RANGES.map(
    (r) => `<button class="sim-btn ${r.id === selectedMikhaRange ? 'active' : ''}" type="button" data-mikha-range="${r.id}">${r.label}${r.id === age.rangeId ? ' • Sekarang' : ''}</button>`,
  ).join('');
  const data = getMilestoneData(selectedMikhaRange);
  const fill = (id, items) => {
    $(id).innerHTML = items.map((i) => `<li>${i}</li>`).join('');
  };
  fill('milestone-bahasa', data.pillars.bahasa);
  fill('milestone-motorik-kasar', data.pillars.motorikKasar);
  fill('milestone-motorik-halus', data.pillars.motorikHalusKognitif);
  fill('milestone-sosial', data.pillars.sosial);
  fill('milestone-stimulasi', data.stimulasi);
  fill('milestone-redflags', data.redFlags);
}

function renderAll() {
  applyProfileVisibility();
  renderHeaderAndHandover();
  if (activeProfile === 'mikha') {
    renderMikha();
    return;
  }
  renderHeroAndDetective();
  renderPhaseMap();
  renderTargetsAndHistory();
  renderNenButtons();
}

function logNen(side) {
  const now = Date.now();
  if (state.activeNen) {
    // Sesi timer versi lama yang masih berjalan: tutup dulu dengan sisi aslinya.
    const finishedSide = state.activeNen.side;
    state.logs.unshift({
      id: `${now}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'nen',
      ts: state.activeNen.start,
      end: now,
      durationMin: Math.max(1, Math.round((now - state.activeNen.start) / 60000)),
      side: finishedSide,
    });
    state.activeNen = null;
    state.nextSide = finishedSide === 'Kiri' ? 'Kanan' : 'Kiri';
  }
  state.logs.unshift({
    id: `${now}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'nen',
    ts: now,
    end: now,
    durationMin: 1,
    side,
    instant: true,
  });
  state.nextSide = side === 'Kiri' ? 'Kanan' : 'Kiri';
  persist();
  renderAll();
  showToast(`Tersimpan: Nen ${side}. Berikutnya: ${state.nextSide}`);
}

function logInstant(type, label) {
  const now = Date.now();
  state.logs.unshift({
    id: `${now}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    ts: now,
  });
  persist();
  renderAll();
  showToast(`${label} dicatat (${formatClock(now)})`);
}

function wireEvents() {
  // Peta Fase interaksi (delegation)
  $('phase-timeline').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-week]');
    if (!btn) return;
    selectedWeek = Number(btn.dataset.week);
    renderHeroAndDetective();
    renderPhaseMap();
  });

  $('sim-buttons').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sim-week]');
    if (!btn) return;
    selectedWeek = Number(btn.dataset.simWeek);
    renderHeroAndDetective();
    renderPhaseMap();
  });

  $('back-to-today-btn').addEventListener('click', () => {
    selectedWeek = getBabyAgeInfo(new Date(), state.hpl).actualWeek;
    renderHeroAndDetective();
    renderPhaseMap();
  });

  // Bottom bar tracking (1-tap Nen Kiri / Nen Kanan)
  $('btn-nen-kiri').addEventListener('click', () => logNen('Kiri'));
  $('btn-nen-kanan').addEventListener('click', () => logNen('Kanan'));
  $('btn-pipis').addEventListener('click', () => logInstant('pipis', 'Popok Pipis'));
  $('btn-pup').addEventListener('click', () => logInstant('pup', 'Popok Pup'));
  $('btn-tidur').addEventListener('click', () => logInstant('tidur', 'Tidur'));

  // Hapus log
  $('history-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del-id]');
    if (!btn) return;
    state.logs = state.logs.filter((l) => l.id !== btn.dataset.delId);
    persist();
    renderAll();
    showToast('Catatan dihapus');
  });

  // Profile Switcher Nael | Mikha (log Nael di STORAGE_KEY tidak disentuh)
  const setProfile = (profile) => {
    activeProfile = profile;
    localStorage.setItem(PROFILE_KEY, profile);
    if (profile === 'mikha') selectedMikhaRange = getMikhaAgeInfo(new Date()).rangeId;
    renderAll();
  };
  $('profile-nael-btn').addEventListener('click', () => setProfile('nael'));
  $('profile-mikha-btn').addEventListener('click', () => setProfile('mikha'));

  // Peta Milestone Mikha interaksi (delegation)
  $('milestone-range-row').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mikha-range]');
    if (!btn) return;
    selectedMikhaRange = btn.dataset.mikhaRange;
    renderMikha();
  });

  // Modal Pengaturan HPL & Sync
  $('open-settings-btn').addEventListener('click', () => {
    const cfg = getSyncConfig();
    $('hpl-input').value = state.hpl || '';
    $('sync-pin-input').value = cfg.pin || '';
    $('sync-endpoint-input').value = cfg.endpoint || '';
    $('settings-status').textContent = '';
    $('settings-modal').hidden = false;
  });
  $('close-settings-btn').addEventListener('click', () => {
    $('settings-modal').hidden = true;
  });
  $('settings-modal').addEventListener('click', (e) => {
    if (e.target.id === 'settings-modal') $('settings-modal').hidden = true;
  });

  $('save-settings-btn').addEventListener('click', async () => {
    state.hpl = $('hpl-input').value;
    const cfg = saveSyncConfig({
      pin: $('sync-pin-input').value,
      endpoint: $('sync-endpoint-input').value,
    });
    selectedWeek = getBabyAgeInfo(new Date(), state.hpl).actualWeek;
    persist();
    renderAll();
    $('settings-status').textContent = cfg.pin && cfg.pin.length < 8
      ? 'Tersimpan lokal. Sync nonaktif: PIN minimal 8 karakter.'
      : 'Pengaturan tersimpan.';
  });

  $('pull-sync-btn').addEventListener('click', async () => {
    if (!window.confirm('Tarik data dari cloud? Log lokal akan digabung, bukan dihapus.')) return;
    const remote = await pullCloudState();
    if (!remote) {
      $('settings-status').textContent = 'Tidak ada data cloud (pastikan PIN & URL valid serta online).';
      return;
    }
    localStorage.setItem(BACKUP_KEY, localStorage.getItem(STORAGE_KEY) || '');
    state = {
      hpl: remote.hpl || state.hpl,
      nextSide: remote.nextSide,
      activeNen: state.activeNen,
      logs: mergeLogs(state.logs, remote.logs),
    };
    persist({ sync: false });
    renderAll();
    $('settings-status').textContent = 'Data cloud digabung. Salinan sebelumnya disimpan sebagai backup lokal.';
  });

  $('theme-toggle-btn').addEventListener('click', toggleTheme);

  // Tutup modal dengan tombol Escape (aksesibilitas keyboard)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('settings-modal').hidden) $('settings-modal').hidden = true;
  });

  // Refresh relatif tiap 1 menit (Detektif Rewel mode Nael / umur Mikha mode Mikha)
  setInterval(() => {
    if (activeProfile === 'mikha') {
      renderHeaderAndHandover();
      renderMikha();
    } else {
      renderHeaderAndHandover();
      renderHeroAndDetective();
    }
  }, 60000);
}

applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
wireEvents();
renderAll();

if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
})();
