// Panduan Busui Bergambar berbasis ABM Clinical Protocol #36
// Dilengkapi 5 diagram SVG & Timer Kompres Dingin 20 Menit bebas memory leak.

(() => {
const COMPRESS_SECONDS = 20 * 60;

const STEPS = [
  {
    num: 1,
    title: 'Pahami Penyebabnya: Edema, Bukan Batu Sumbatan',
    body: 'Payudara keras atau terasa ada "grenjelan" terjadi karena penyempitan saluran ASI akibat pembengkakan jaringan sekitar (edema & peradangan)—BUKAN sumbatan padat yang harus dipencet paksa.',
    svg: `
      <svg viewBox="0 0 220 96" class="busui-svg" aria-hidden="true">
        <rect x="4" y="6" width="98" height="84" rx="10" fill="#141418" stroke="#222228"/>
        <text x="53" y="22" fill="#9ca3af" font-size="9" text-anchor="middle">Normal</text>
        <path d="M22 48 Q53 48 84 48" stroke="#38bdf8" stroke-width="10" fill="none" stroke-linecap="round"/>
        <text x="53" y="76" fill="#38bdf8" font-size="8.5" text-anchor="middle">Aliran ASI lancar</text>

        <rect x="118" y="6" width="98" height="84" rx="10" fill="#141418" stroke="#f59e0b" stroke-opacity="0.5"/>
        <text x="167" y="22" fill="#fbbf24" font-size="9" text-anchor="middle">Edema (Bengkak)</text>
        <ellipse cx="167" cy="48" rx="22" ry="16" fill="#f59e0b" fill-opacity="0.22" stroke="#f59e0b" stroke-dasharray="3 2"/>
        <path d="M134 48 Q167 48 200 48" stroke="#38bdf8" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <text x="167" y="76" fill="#fbbf24" font-size="8.5" text-anchor="middle">Saluran menyempit</text>
      </svg>
    `,
  },
  {
    num: 2,
    title: 'Reverse Pressure Softening (1–3 Menit)',
    body: 'Sebelum menyusui, tekan lembut area pangkal puting ke arah dinding dada selama 1–3 menit dengan ujung jari. Ini membantu cairan edema mundur sejenak agar areola melunak dan Nael mudah melekat.',
    svg: `
      <svg viewBox="0 0 220 96" class="busui-svg" aria-hidden="true">
        <circle cx="110" cy="48" r="34" fill="#141418" stroke="#3f3f46"/>
        <circle cx="110" cy="48" r="14" fill="#f472b6" fill-opacity="0.25" stroke="#f472b6"/>
        <circle cx="110" cy="48" r="5" fill="#f472b6"/>
        <path d="M52 48 L88 48 M82 43 L88 48 L82 53" stroke="#34d399" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M168 48 L132 48 M138 43 L132 48 L138 53" stroke="#34d399" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M110 10 L110 30 M105 24 L110 30 L115 24" stroke="#34d399" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M110 86 L110 66 M105 72 L110 66 L115 72" stroke="#34d399" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <text x="110" y="92" fill="#9ca3af" font-size="8" text-anchor="middle">Tekan lembut melingkar ke dalam</text>
      </svg>
    `,
  },
  {
    num: 3,
    title: 'Susui Sisi Lebih Lunak Dulu & Hindari Over-Pumping',
    body: 'Mulai menyusui sesuai kebutuhan bayi (on demand) dari sisi payudara yang terasa lebih lunak/nyaman agar refleks oksitosin keluar tanpa stres. Hindari memompa berlebihan (over-pumping) karena memicu produksi & bengkak makin parah.',
    svg: `
      <svg viewBox="0 0 220 96" class="busui-svg" aria-hidden="true">
        <rect x="10" y="10" width="92" height="74" rx="10" fill="#141418" stroke="#34d399"/>
        <circle cx="56" cy="42" r="18" fill="#34d399" fill-opacity="0.16" stroke="#34d399"/>
        <text x="56" y="45" fill="#34d399" font-size="9" text-anchor="middle">Lebih Lunak</text>
        <text x="56" y="72" fill="#e5e7eb" font-size="8.5" text-anchor="middle">1. Susui dulu</text>

        <rect x="118" y="10" width="92" height="74" rx="10" fill="#141418" stroke="#222228"/>
        <circle cx="164" cy="42" r="18" fill="#f59e0b" fill-opacity="0.16" stroke="#f59e0b"/>
        <text x="164" y="45" fill="#fbbf24" font-size="9" text-anchor="middle">Bengkak</text>
        <text x="164" y="72" fill="#9ca3af" font-size="8.5" text-anchor="middle">2. Susui normal</text>
      </svg>
    `,
  },
  {
    num: 4,
    title: 'Pijat Limfatik Super Lembut ke Arah Ketiak',
    body: 'Usap kulit sangat ringan seperti mengelus bulu kucing, dari arah puting keluar menuju ketiak dan tulang selangka untuk membantu aliran cairan limfa. DILARANG memijat keras/dalam, menekan paksa benjolan, memakai alat getar, atau kompres/mandi air panas berkepanjangan.',
    svg: `
      <svg viewBox="0 0 220 96" class="busui-svg" aria-hidden="true">
        <circle cx="72" cy="52" r="28" fill="#141418" stroke="#3f3f46"/>
        <circle cx="72" cy="52" r="7" fill="#f472b6" fill-opacity="0.6"/>
        <path d="M84 44 Q118 28 148 22" stroke="#38bdf8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M141 20 L149 22 L144 28" stroke="#38bdf8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M88 54 Q120 48 152 44" stroke="#38bdf8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M145 41 L153 44 L146 49" stroke="#38bdf8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <text x="162" y="25" fill="#38bdf8" font-size="8.5">Ketiak</text>
        <rect x="136" y="60" width="76" height="24" rx="6" fill="#7f1d1d" fill-opacity="0.35" stroke="#ef4444" stroke-opacity="0.6"/>
        <text x="174" y="75" fill="#fca5a5" font-size="8" text-anchor="middle">✕ Pijat keras / Panas</text>
      </svg>
    `,
  },
  {
    num: 5,
    title: 'Kompres Dingin Terbungkus Kain (20 Menit)',
    body: 'Tempelkan kompres dingin yang dibungkus kain bersih di antara sesi menyusui selama maksimal 20 menit untuk meredakan pembengkakan jaringan (edema) dan rasa nyeri.',
    svg: `
      <svg viewBox="0 0 220 96" class="busui-svg" aria-hidden="true">
        <rect x="28" y="18" width="164" height="60" rx="12" fill="#0c4a6e" fill-opacity="0.28" stroke="#38bdf8" stroke-opacity="0.6"/>
        <text x="110" y="44" fill="#7dd3fc" font-size="13" font-weight="700" text-anchor="middle">❄ KOMPRES DINGIN</text>
        <text x="110" y="63" fill="#bae6fd" font-size="9" text-anchor="middle">Bungkus kain • 20 menit • Di antara sesi nen</text>
      </svg>
    `,
  },
];

function initBusuiModal({ modalEl, stepsEl, timerDisplayEl, startBtn, pauseBtn, resetBtn, statusEl }) {
  // Render 5 langkah panduan ABM #36
  stepsEl.innerHTML = STEPS.map(
    (s) => `
      <article class="busui-step">
        <div class="busui-step-head">
          <span class="busui-badge">${s.num}</span>
          <h4>${s.title}</h4>
        </div>
        ${s.svg}
        <p>${s.body}</p>
      </article>
    `,
  ).join('');

  let remaining = COMPRESS_SECONDS;
  let intervalId = null;

  function formatTimer(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function renderTimer() {
    timerDisplayEl.textContent = formatTimer(remaining);
    startBtn.disabled = Boolean(intervalId) || remaining === 0;
    pauseBtn.disabled = !intervalId;
  }

  function stopInterval() {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function start() {
    if (intervalId !== null || remaining <= 0) return;
    statusEl.textContent = 'Kompres dingin berjalan...';
    intervalId = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      if (remaining === 0) {
        stopInterval();
        statusEl.textContent = 'Selesai 20 menit! Lepas kompres dan beri jeda kulit.';
      }
      renderTimer();
    }, 1000);
    renderTimer();
  }

  function pause() {
    stopInterval();
    statusEl.textContent = 'Timer dijeda.';
    renderTimer();
  }

  function reset() {
    stopInterval();
    remaining = COMPRESS_SECONDS;
    statusEl.textContent = 'Siap dipakai di antara sesi menyusui.';
    renderTimer();
  }

  startBtn.addEventListener('click', start);
  pauseBtn.addEventListener('click', pause);
  resetBtn.addEventListener('click', reset);

  // Bersihkan interval jika halaman ditutup agar tidak ada memory leak
  window.addEventListener('pagehide', stopInterval);
  renderTimer();

  return {
    open() {
      modalEl.hidden = false;
      document.body.style.overflow = 'hidden';
    },
    close() {
      modalEl.hidden = true;
      document.body.style.overflow = '';
    },
    destroy: stopInterval,
  };
}

window.NaelTrack = window.NaelTrack || {};
window.NaelTrack.initBusuiModal = initBusuiModal;
})();
