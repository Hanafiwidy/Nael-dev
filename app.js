(() => {
const {
  NAEL_PROFILE,
  SIMULATIONS,
  getBabyAgeInfo,
  getPhaseData,
  getNewbornDailyTarget,
  analyzeFussiness,
  initBusuiModal,
  getSyncConfig,
  saveSyncConfig,
  pushCloudState,
  pullCloudState,
} = window.NaelTrack;

const STORAGE_KEY = 'naeltrack_state_v1';
const THEME_KEY = 'naeltrack_theme_v1';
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
let selectedWeek = getBabyAgeInfo(new Date(), state.hpl).actualWeek;
let nenTickerId = null;
let toastTimerId = null;

function persist({ sync = true } = {}) {
  state.logs = state.logs.slice(0, 250);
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
    if (!latest[log.type]) latest[log.type] = log;
    if (latest.nen && latest.pipis && latest.pup && latest.tidur) break;
  }
  return latest;
}

function renderHeaderAndHandover() {
  const age = getBabyAgeInfo(new Date(), state.hpl);
  $('age-pill').textContent = `Hari ${age.dayOfLife} • W${age.actualWeek}`;

  const last = getLastLogsByType();
  const parts = [];

  if (state.activeNen) {
    parts.push(`Sedang Nen ${state.activeNen.side} (${formatMmSs(Date.now() - state.activeNen.start)})`);
  } else if (last.nen) {
    parts.push(`Nen ${last.nen.side} ${last.nen.durationMin} mnt (${formatClock(last.nen.end || last.nen.ts)})`);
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

  const target = getNewbornDailyTarget(age.dayOfLife);
  const pipisGoal = target ? target.pipisTarget : 6;
  const pupGoal = target ? target.pupTarget : 2;

  $('target-subtitle').textContent = target
    ? `Hari ke-${age.dayOfLife} • Pantau kecukupan ASI`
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
    nen: (l) => `Nen ${l.side} • ${l.durationMin} menit`,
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

function renderNenButton() {
  const btn = $('btn-nen');
  const label = $('nen-btn-label');
  const sideBtn = $('nen-side-toggle');

  if (state.activeNen) {
    btn.classList.add('is-running');
    label.textContent = formatMmSs(Date.now() - state.activeNen.start);
    sideBtn.textContent = state.activeNen.side;
    if (!nenTickerId) {
      nenTickerId = setInterval(() => {
        if (!state.activeNen) return;
        label.textContent = formatMmSs(Date.now() - state.activeNen.start);
        renderHeaderAndHandover();
      }, 1000);
    }
  } else {
    btn.classList.remove('is-running');
    label.textContent = 'Nen';
    sideBtn.textContent = state.nextSide;
    if (nenTickerId) {
      clearInterval(nenTickerId);
      nenTickerId = null;
    }
  }
}

function renderAll() {
  renderHeaderAndHandover();
  renderHeroAndDetective();
  renderPhaseMap();
  renderTargetsAndHistory();
  renderNenButton();
}

function toggleNen() {
  if (!state.activeNen) {
    state.activeNen = { start: Date.now(), side: state.nextSide };
    persist();
    renderAll();
    showToast(`Timer Nen ${state.activeNen.side} dimulai`);
  } else {
    const end = Date.now();
    const durationMin = Math.max(1, Math.round((end - state.activeNen.start) / 60000));
    const finishedSide = state.activeNen.side;

    state.logs.unshift({
      id: `${end}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'nen',
      ts: state.activeNen.start,
      end,
      durationMin,
      side: finishedSide,
    });

    state.activeNen = null;
    state.nextSide = finishedSide === 'Kiri' ? 'Kanan' : 'Kiri';
    persist();
    renderAll();
    showToast(`Tersimpan: Nen ${finishedSide} (${durationMin} mnt). Berikutnya: ${state.nextSide}`);
  }
}

function toggleNenSide() {
  const flipped = (state.activeNen ? state.activeNen.side : state.nextSide) === 'Kiri' ? 'Kanan' : 'Kiri';
  if (state.activeNen) {
    state.activeNen.side = flipped;
  } else {
    state.nextSide = flipped;
  }
  persist();
  renderNenButton();
  renderHeroAndDetective();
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

function buildDsaReportText() {
  const age = getBabyAgeInfo(new Date(), state.hpl);
  const phase = getPhaseData(age.actualWeek, age.hplOffsetWeeks);
  const recent = getLast24hLogs();

  const nenLogs = recent.filter((l) => l.type === 'nen');
  const totalNenMin = nenLogs.reduce((sum, l) => sum + (l.durationMin || 0), 0);
  const pipisCount = recent.filter((l) => l.type === 'pipis').length;
  const pupCount = recent.filter((l) => l.type === 'pup').length;
  const tidurCount = recent.filter((l) => l.type === 'tidur').length;
  const lastNen = nenLogs[0];

  const target = getNewbornDailyTarget(age.dayOfLife);
  const targetLine = target
    ? `Target Harian (Hari ke-${age.dayOfLife}): Pipis ${pipisCount}/${target.pipisTarget}, Pup ${pupCount}/${target.pupTarget}`
    : `Output 24 jam: Pipis ${pipisCount}x, Pup ${pupCount}x`;

  return [
    `*Laporan Harian 24 Jam — ${NAEL_PROFILE.name}*`,
    `Tgl Lahir: 8 Des 2026 (Usia: Hari ke-${age.dayOfLife} / Minggu ${age.actualWeek})`,
    `Fase Saat Ini: ${phase.typeLabel}${phase.tags.length ? ` (${phase.tags.join(', ')})` : ''}`,
    ``,
    `• *Menyusui (Nen):* ${nenLogs.length}x (total ~${totalNenMin} menit)${lastNen ? ` | terakhir ${lastNen.side} pukul ${formatClock(lastNen.end || lastNen.ts)}` : ''}`,
    `• *Popok Pipis:* ${pipisCount}x`,
    `• *Popok Pup:* ${pupCount}x`,
    `• *Sesi Tidur tercatat:* ${tidurCount}x`,
    `• ${targetLine}`,
  ].join('\n');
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

  // Bottom bar tracking
  $('btn-nen').addEventListener('click', toggleNen);
  $('nen-side-toggle').addEventListener('click', toggleNenSide);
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

  // Modal Panduan Busui
  const busui = initBusuiModal({
    modalEl: $('busui-modal'),
    stepsEl: $('busui-steps'),
    timerDisplayEl: $('compress-display'),
    startBtn: $('compress-start'),
    pauseBtn: $('compress-pause'),
    resetBtn: $('compress-reset'),
    statusEl: $('compress-status'),
  });

  $('open-busui-header').addEventListener('click', busui.open);
  $('open-busui-card').addEventListener('click', busui.open);
  $('open-busui-bar').addEventListener('click', busui.open);
  $('close-busui-btn').addEventListener('click', busui.close);
  $('busui-modal').addEventListener('click', (e) => {
    if (e.target.id === 'busui-modal') busui.close();
  });

  // Modal Laporan DSA
  $('open-dsa-btn').addEventListener('click', () => {
    $('dsa-preview').value = buildDsaReportText();
    $('copy-dsa-status').textContent = '';
    $('dsa-modal').hidden = false;
  });
  $('close-dsa-btn').addEventListener('click', () => {
    $('dsa-modal').hidden = true;
  });
  $('dsa-modal').addEventListener('click', (e) => {
    if (e.target.id === 'dsa-modal') $('dsa-modal').hidden = true;
  });

  $('copy-dsa-btn').addEventListener('click', async () => {
    const text = $('dsa-preview').value;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      $('dsa-preview').select();
      document.execCommand('copy');
    }
    $('copy-dsa-status').textContent = 'Laporan tersalin! Siap ditempel ke WhatsApp DSA.';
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
    saveSyncConfig({
      pin: $('sync-pin-input').value,
      endpoint: $('sync-endpoint-input').value,
    });
    selectedWeek = getBabyAgeInfo(new Date(), state.hpl).actualWeek;
    persist();
    renderAll();
    $('settings-status').textContent = 'Pengaturan tersimpan.';
  });

  $('pull-sync-btn').addEventListener('click', async () => {
    const remote = await pullCloudState();
    if (!remote) {
      $('settings-status').textContent = 'Tidak ada data cloud (pastikan PIN & URL valid serta online).';
      return;
    }
    state = {
      hpl: remote.hpl || state.hpl,
      nextSide: remote.nextSide === 'Kanan' ? 'Kanan' : 'Kiri',
      activeNen: remote.activeNen || null,
      logs: remote.logs || [],
    };
    persist({ sync: false });
    renderAll();
    $('settings-status').textContent = 'Data terbaru berhasil ditarik dari cloud.';
  });

  $('theme-toggle-btn').addEventListener('click', toggleTheme);

  // Tutup modal dengan tombol Escape (aksesibilitas keyboard)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('busui-modal').hidden) busui.close();
    if (!$('dsa-modal').hidden) $('dsa-modal').hidden = true;
    if (!$('settings-modal').hidden) $('settings-modal').hidden = true;
  });

  // Refresh Detektif Rewel tiap 1 menit
  setInterval(() => {
    renderHeaderAndHandover();
    renderHeroAndDetective();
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
