// Data fase 52 minggu (Growth Spurt, Wonder Weeks / Mental Leaps, Sleep Regression),
// Detektif Rewel, dan Target Harian Minggu 1-2 untuk Nael Ezra Sagara.

(() => {
const NAEL_PROFILE = {
  name: 'Nael Ezra Sagara',
  dob: '2026-12-08',
};

const MIKHA_PROFILE = {
  name: 'Mikhayla Hanna Eleanor',
  dob: '2024-09-18',
  mode: 'milestone-only',
};

const SIMULATIONS = [
  { id: 'today', label: 'Hari Ini', week: null },
  { id: 'gs-2', label: 'GS W2-3', week: 2 },
  { id: 'leap-1', label: 'Leap 1 (W5)', week: 5 },
  { id: 'gs-6', label: 'GS W6', week: 6 },
  { id: 'reg-4m', label: 'Regresi 4bln (W16)', week: 16 },
  { id: 'reg-8m', label: 'Regresi 8bln (W32)', week: 32 },
  { id: 'reg-12m', label: 'Regresi 12bln (W48)', week: 48 },
];

// Milestone kunci per minggu (berbasis usia koreksi/HPL untuk Leap, kronologis untuk GS/Regresi)
const GROWTH_SPURT_WEEKS = new Set([2, 3, 6, 12, 24, 36]);
const SLEEP_REGRESSION_WEEKS = {
  16: 'Sleep Regression 4 Bulan',
  32: 'Sleep Regression 8 Bulan',
  48: 'Sleep Regression 12 Bulan',
};

// Mental Leaps 1-8 berada di rentang W1-W52 (Leap 9 ~W60 & Leap 10 ~W71 berlanjut setelah 1 tahun)
const MENTAL_LEAPS = [
  { leap: 1, weeks: [5], name: 'Leap 1: Dunia Sensasi', note: 'Indra makin tajam, gampang kaget cahaya/suara.' },
  { leap: 2, weeks: [8, 9], name: 'Leap 2: Mengenal Pola', note: 'Mulai sadar pola gerak tangan, suara, dan wajah.' },
  { leap: 3, weeks: [12], name: 'Leap 3: Transisi Halus', note: 'Gerakan makin mulus, vokal mulai bervariasi.' },
  { leap: 4, weeks: [15, 16, 17, 18, 19], name: 'Leap 4: Memahami Peristiwa', note: 'Fase panjang; mudah bosan dan butuh digendong.' },
  { leap: 5, weeks: [23, 24, 25, 26], name: 'Leap 5: Hubungan & Jarak', note: 'Mulai cemas perpisahan saat Ibu/Ayah menjauh.' },
  { leap: 6, weeks: [34, 35, 36, 37], name: 'Leap 6: Dunia Kategori', note: 'Mengelompokkan benda, rasa, dan ekspresi.' },
  { leap: 7, weeks: [42, 43, 44, 45, 46], name: 'Leap 7: Urutan Sebab-Akibat', note: 'Suka meniru dan mengulang aksi yang sama.' },
  { leap: 8, weeks: [51, 52], name: 'Leap 8: Dunia Program', note: 'Mulai eksplorasi rutinitas menjelang ulang tahun ke-1 (berlanjut ke Leap 9–10 setelah W52).' },
];

const WEEK_OVERRIDES = {
  1: {
    title: 'Adaptasi Dunia Baru & Kolostrum',
    summary: 'Nael baru keluar dari rahim yang hangat dan sempit. Lambungnya masih seukuran kelereng hingga buah ceri, jadi wajar minta nen sangat sering.',
    signs: [
      'Menyusu 8–12+ kali sehari (sering & singkat)',
      'Tidur terpecah 1–3 jam, belum kenal siang-malam',
      'Kaget refleks Moro saat diletakkan',
    ],
  },
  2: {
    title: 'Growth Spurt Pertama (Lonjakan Pertumbuhan)',
    summary: 'Tubuh Nael sedang memacu produksi ASI Ibu lewat menyusu maraton. Ini normal dan bukan tanda ASI kurang.',
    signs: [
      'Cluster feeding terutama sore hingga malam',
      'Lebih rewel saat dilepas dari dekapan',
      'Popok basah makin sering seiring ASI matur masuk',
    ],
  },
  3: {
    title: 'Puncak Growth Spurt Awal',
    summary: 'Masih dalam gelombang lonjakan fisik awal. Nael butuh pelukan ekstra, skin-to-skin, dan susuan sesuai permintaan.',
    signs: [
      'Minta nen hampir tiap 1–1,5 jam',
      'Menggeliat & menguap tapi susah langsung terlelap',
      'Mulai lebih lama menatap wajah dekat',
    ],
  },
  4: {
    title: 'Minggu Tenang Sebelum Leap 1',
    summary: 'Ritme menyusu mulai agak terbaca. Manfaatkan minggu yang relatif hangat ini untuk istirahat bergantian.',
    signs: [
      'Durasi tidur sedikit lebih terpola',
      'Kontak mata lebih fokus saat diajak bicara',
      'Menangis lebih jelas membedakan lapar vs tidak nyaman',
    ],
  },
  5: {
    title: 'Leap 1: Pancaindra Makin Terbuka',
    summary: 'Metabolisme dan saraf sensorik Nael melompat cepat. Dunia terasa terlalu terang dan ramai baginya sehingga ia mencari rasa aman di pelukan.',
    signs: [
      'Menempel terus (clingy) dan maunya digendong',
      'Mudah kaget oleh suara atau lampu terang',
      'Tidur lebih singkat dan sering terbangun mencari Ibu/Ayah',
    ],
  },
  6: {
    title: 'Growth Spurt 6 Minggu & Puncak Tangis',
    summary: 'Banyak bayi mencapai puncak kerewelan sore-malam di sekitar usia 6 minggu sambil memacu suplai ASI baru.',
    signs: [
      'Rewel konsisten di jam sore/magrib (witching hour)',
      'Minta nen berulang untuk kenyamanan dan kalori',
      'Mulai membalas senyum sosial pertamanya',
    ],
  },
  12: {
    title: 'Combo Growth Spurt & Leap 3',
    summary: 'Dua proses berjalan bareng: badan memanjang dan otak memahami transisi gerak halus. Sabar, badai ini biasanya mereda dalam beberapa hari.',
    signs: [
      'Nafsu menyusu naik mendadak',
      'Gerakan tangan-kaki lebih luwes, suka mengoceh',
      'Tidur siang kadang memendek (catnapping)',
    ],
  },
  16: {
    title: 'Sleep Regression 4 Bulan',
    summary: 'Pola tidur Nael berubah permanen menjadi siklus tidur dewasa (ringan-dalam). Ia mudah terbangun penuh di setiap pergantian siklus 45 menit.',
    signs: [
      'Tidur siang singkat 30–45 menit',
      'Terbangun lebih sering di malam hari',
      'Mudah teralihkan saat menyusu karena penasaran sekitar',
    ],
  },
  24: {
    title: 'Growth Spurt 6 Bulan & Siap MPASI',
    summary: 'Kebutuhan energi meningkat pesat menjelang atau memasuki fase makanan pendamping ASI serta kemampuan duduk/berguling.',
    signs: [
      'Bangun malam minta menyusu lebih sering',
      'Tertarik melihat makanan orang tua',
      'Lebih vokal dan aktif berguling saat hendak tidur',
    ],
  },
  32: {
    title: 'Sleep Regression 8 Bulan',
    summary: 'Otak sibuk berlatih merangkak/duduk sambil muncul separation anxiety (takut ditinggal). Malam hari terasa menantang bagi Ayah & Ibu.',
    signs: [
      'Menangis kencang saat Ibu/Ayah keluar dari pandangan',
      'Berdiri atau merangkak di kasur meski mata mengantuk',
      'Tidur gelisah dan butuh tepukan/pelukan ulang',
    ],
  },
  36: {
    title: 'Growth Spurt 9 Bulan & Leap 6',
    summary: 'Kombinasi lonjakan fisik dan kemampuan mengelompokkan objek membuat Nael aktif sepanjang hari namun ekstra manja saat lelah.',
    signs: [
      'Makan/menyusu naik turun tidak terduga',
      'Suka menunjuk dan mengamati benda kecil',
      'Butuh rutinitas tidur yang konsisten dan tenang',
    ],
  },
  48: {
    title: 'Sleep Regression 12 Bulan',
    summary: 'Menjelang usia 1 tahun, latihan berdiri/melangkah dan ledakan kata pertama sering mengganggu jadwal tidur siang maupun malam.',
    signs: [
      'Menolak salah satu tidur siang',
      'Sangat aktif berlatih berdiri sebelum tidur',
      'Emosi lebih ekspresif saat kemauannya tertahan',
    ],
  },
};

// Kotak Solusi di Hero Card: langkah praktis untuk "yang wajar muncul minggu ini"
const SOLUTIONS_BY_WEEK = {
  1: [
    'Susui on demand 8–12× sehari tanpa jadwal ketat; biarkan bayi pegang puting dengan nyaman.',
    'Sendawakan tegak 5–10 menit tiap selesai nen dan usap punggungnya pelan.',
    'Gantian istirahat dengan Ayah/Ibu — tidur saat bayi tidur, fase ini paling butuh simpanan energi.',
  ],
  2: [
    'Cluster feeding sore–malam itu normal saat Growth Spurt; tawarkan menyusu sesering mungkin.',
    'Kurangi stimulasi dan gendong dekat (skin-to-skin) bila melekat terus setelah dilepas.',
    'Cukupi minum & camilan Ibu; ASI terasa sedikit sementara bagian dari lonjakan, bukan tanda kurang.',
  ],
  3: [
    'Biarkan sesi nen panjang di satu sisi untuk menarik payudara yang penuh, lalu tawarkan sisi lain.',
    'Istirahat bergantian dan hindari menambah pompaan berlebih saat bayi sedang maraton menyusu.',
    'Redupkan lampu dan tenangkan kamar — puncak minggu ini biasanya mereda dalam beberapa hari.',
  ],
  4: [
    'Manfaatkan minggu tenang untuk tidur bergantian dan menyiapkan camilan/air minum di sekitar.',
    'Latih kontak mata dan bicara lembut saat menyusu untuk menguatkan ikatan.',
    'Siapkan strategi kenyamanan (gendong, white noise) menjelang Leap 1 di minggu 5.',
  ],
  5: [
    'Gendong dekat dan penuh pelukan; kurangi lampu terang dan suara bising di sekitarnya.',
    'Susui untuk kenyamanan kapan pun dicari — tidak harus selalu karena lapar.',
    'Gantian jaga 15–20 menit agar Ayah & Ibu tetap punya waktu pulih.',
  ],
  6: [
    'Terima witching hour sore–malam: gendong sambil berjalan pelan dan nyalakan white noise.',
    'Tawarkan menyusu berulang sesuai permintaan dan kirimkan sendawa tiap kali selesai.',
    'Sebelum menyimpulkan lapar, cek dulu popok, suhu ruangan, dan pakaiannya.',
  ],
  12: [
    'Saat Growth Spurt, naikkan frekuensi nen sementara dan jaga posisi menyusu yang nyaman.',
    'Untuk Leap 3, ajak latih gerakan halus seperti ayunan pelan dan tekan kaki perlahan.',
    'Hitung mundur 3–6 hari; cukupi istirahat bergantian selama combo ini berjalan.',
  ],
  16: [
    'Terima tidur terpecah 30–45 menit sebagai normal; jangan dipaksakan menyusun ulang jadwal.',
    'Bantu kembali tidur dengan rutinitas konsisten dan lampu redup tanpa mainan berkedip.',
    'Susui atau peluk singkat saat terbangun, lalu biarkan kembali tertidur sendiri.',
  ],
  24: [
    'Tawarkan ASI lebih sering saat lonjakan; kenalkan MPASI halus bertahap sesuai tanda kesiapan.',
    'Dorong duduk dan berguling lewat permainan lantai yang aman dan menyenangkan.',
    'Pertahankan rutinitas tidur; cek apakah rewel datang dari gigi atau adaptasi MPASI.',
  ],
  32: [
    'Jawab separation anxiety dengan hadir dan tenang; ajak main peek-a-boo dan sembunyi-main.',
    'Biarkan berlatih merangkak/berdiri sebelum tidur dengan pengawasan aman.',
    'Tunda perubahan besar (pindah kamar, liburan) selama fase regresi ini berjalan.',
  ],
  36: [
    'Saat Growth Spurt 9 bulan, siapkan camilan bergizi dan tawarkan ASI/susu lebih sering.',
    'Ajak main mengelompokkan benda sederhana (warna, bentuk) sesuai Leap 6.',
    'Jaga rutinitas tidur tetap; fase ini biasanya mereda 3–6 hari.',
  ],
  48: [
    'Tawarkan tidur siang lebih awal dan waktu bermain melangkah sebelum tidur.',
    'Biarkan berlatih berdiri/melangkah dengan pengawasan; beri ruang aman di lantai.',
    'Sabar dengan emosi yang ekspresif — sebutkan perasaannya dengan kata sederhana.',
  ],
};

const STORMY_DEFAULT_SOLUTIONS = [
  'Tawarkan kenyamanan ekstra: gendong dekat, susui bila dicari, skin-to-skin.',
  'Jaga ritme dasar (makan, popok, tidur) dan kurangi lampu/suara berlebih.',
  'Gantian jaga 15–20 menit; fase stormy biasanya mereda dalam 3–6 hari.',
];

const SUNNY_DEFAULT_SOLUTIONS = [
  'Manfaatkan fase tenang untuk melatih keterampilan baru bersama bayi.',
  'Pertahankan pola menyusu dan tidur yang sudah terasa nyaman.',
  'Waktu ideal untuk istirahat bergantian orang tua.',
];

function parseLocalDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// umurHari = selisih tanggal lahir–hari ini (8 Des → 14 Des = 6 hari), sesuai hitungan orang tua
function getBabyAgeInfo(now = new Date(), hplIso = '') {
  const dob = parseLocalDate(NAEL_PROFILE.dob);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.max(0, Math.floor((today - dob) / 86400000));
  const dayOfLife = diffDays + 1;
  const umurHari = diffDays;
  const actualWeek = Math.min(52, Math.max(1, Math.floor(diffDays / 7) + 1));

  let hplOffsetWeeks = 0;
  if (hplIso) {
    const hpl = parseLocalDate(hplIso);
    if (!Number.isNaN(hpl.getTime())) {
      hplOffsetWeeks = Math.round((dob - hpl) / (7 * 86400000));
    }
  }

  return { dayOfLife, diffDays, umurHari, actualWeek, hplOffsetWeeks };
}

function getPhaseData(week, hplOffsetWeeks = 0) {
  const w = Math.min(52, Math.max(1, Number(week) || 1));
  const leapCheckWeek = w + hplOffsetWeeks;

  const isGrowthSpurt = GROWTH_SPURT_WEEKS.has(w);
  const regressionName = SLEEP_REGRESSION_WEEKS[w] || null;
  const leapInfo = MENTAL_LEAPS.find((l) => l.weeks.includes(leapCheckWeek)) || null;

  const tags = [];
  if (isGrowthSpurt) tags.push('Growth Spurt');
  if (leapInfo) tags.push(`Leap ${leapInfo.leap}`);
  if (regressionName) tags.push('Sleep Regression');

  const isStormy = tags.length > 0;
  const override = WEEK_OVERRIDES[w];

  let title = override?.title;
  let summary = override?.summary;
  let signs = override?.signs;

  if (!override) {
    if (isStormy) {
      title = leapInfo
        ? leapInfo.name
        : regressionName || `Fase Transisi Minggu ${w}`;
      summary = leapInfo
        ? `${leapInfo.note} Nael mungkin lebih sensitif dan butuh pelukan ekstra minggu ini.`
        : 'Fase transisi tumbuh kembang sedang aktif. Fokus pada ritme nyaman dan istirahat bergantian.';
      signs = [
        'Lebih manja dan cepat lelah terhadap stimulasi',
        'Pola menyusu dan tidur sedikit berubah dari biasanya',
        'Setelah fase lewat, biasanya muncul keterampilan baru',
      ];
    } else {
      title = `Sunny Week • Minggu ${w}`;
      summary = 'Fase relatif stabil (Sunny Week). Nael cenderung lebih ceria mempraktikkan keterampilan yang baru dikuasainya.';
      signs = [
        'Mood lebih tenang dan responsif saat diajak main',
        'Jadwal menyusu dan tidur terasa lebih mudah ditebak',
        'Waktu ideal untuk stimulasi ringan & istirahat orang tua',
      ];
    }
  }

  return {
    week: w,
    type: isStormy ? 'stormy' : 'sunny',
    typeLabel: isStormy ? 'Stormy Week' : 'Sunny Week',
    solutions: SOLUTIONS_BY_WEEK[w] || (isStormy ? STORMY_DEFAULT_SOLUTIONS : SUNNY_DEFAULT_SOLUTIONS),
    tags,
    isGrowthSpurt,
    leapInfo,
    regressionName,
    title,
    summary,
    signs,
  };
}

// Target minimal output popok 14 hari pertama (indikator kecukupan ASI)
function getNewbornDailyTarget(dayOfLife) {
  if (dayOfLife > 14) return null;
  const pipisTarget = dayOfLife >= 6 ? 6 : Math.max(1, dayOfLife);
  const pupTarget = dayOfLife >= 5 ? 3 : Math.max(1, Math.min(3, dayOfLife));
  return {
    dayOfLife,
    pipisTarget,
    pupTarget,
    note: dayOfLife <= 5
      ? 'Minggu 1 awal: target naik bertahap seiring kolostrum beralih ke ASI matur.'
      : 'Hari 6–14: minimal 6+ popok pipis jernih/kuning pucat & 3+ pup kuning berbiji tanda ASI cukup.',
  };
}

// Detektif Rewel: gabungkan fase mingguan aktif + waktu sejak log terakhir
function analyzeFussiness(phase, lastLogs, nowMs = Date.now()) {
  const minsSince = (ts) => (ts ? Math.max(0, Math.round((nowMs - ts) / 60000)) : null);

  const nenMins = minsSince(lastLogs.nen?.end || lastLogs.nen?.start);
  const diaperTs = Math.max(lastLogs.pipis?.ts || 0, lastLogs.pup?.ts || 0) || null;
  const diaperMins = minsSince(diaperTs);
  const sleepMins = minsSince(lastLogs.tidur?.ts);

  const isYoungNewborn = phase.week <= 4;
  const hungryLimit = isYoungNewborn ? 110 : 165;
  const awakeLimit = isYoungNewborn ? 60 : phase.week <= 12 ? 90 : 120;
  const diaperLimit = 180;

  if (nenMins !== null && nenMins >= hungryLimit) {
    return {
      badge: 'Dugaan Utama: Lapar / Butuh Nen',
      headline: `Terakhir nen ${formatElapsed(nenMins)} lalu`,
      detail: phase.isGrowthSpurt
        ? `Ditambah minggu ke-${phase.week} sedang Growth Spurt, Nael wajar minta menyusu lebih rapat.`
        : 'Durasi sudah melewati rentang nyaman usianya. Tawarkan menyusu sebelum tangis memuncak.',
      steps: [
        'Tawarkan menyusu dari sisi yang direkomendasikan dulu.',
        'Pastikan perlekatan nyaman dan payudara tidak makin nyeri.',
        'Sendawakan tegak 5–10 menit setelah selesai.',
      ],
    };
  }

  if (sleepMins !== null && sleepMins >= awakeLimit) {
    return {
      badge: 'Dugaan Utama: Lelah / Overstimulated',
      headline: `Sudah terjaga sekitar ${formatElapsed(sleepMins)}`,
      detail: `Untuk minggu ke-${phase.week}, jendela bangun nyamannya sekitar ${awakeLimit} menit. Lewat dari ini bayi mudah rewel karena lelah.`,
      steps: [
        'Redupkan lampu kamar dan kurangi suara/stimulasi.',
        'Gendong peluk (skin-to-skin atau bedong longgar nyaman untuk newborn) dengan ayunan pelan.',
        'Nyalakan white noise lembut jika sulit mulai terlelap.',
      ],
    };
  }

  if (diaperMins !== null && diaperMins >= diaperLimit) {
    return {
      badge: 'Dugaan Utama: Cek Popok / Tidak Nyaman',
      headline: `Cek popok terakhir ${formatElapsed(diaperMins)} lalu`,
      detail: 'Popok basah atau penuh sering membuat bayi gelisah meski baru selesai menyusu.',
      steps: [
        'Raba indikator popok atau cek lipatan paha apakah lembap/ruam.',
        'Ganti dengan gerakan tenang dan pencahayaan minim bila malam hari.',
        'Cek suhu ruangan/pakaian agar tidak kegerahan atau kedinginan.',
      ],
    };
  }

  if (phase.type === 'stormy') {
    return {
      badge: `Fase Aktif: ${phase.tags.join(' • ')}`,
      headline: `Kebutuhan dasar aman • Fokus kenyamanan ekstra`,
      detail: `${phase.title}. Log terakhir masih baru, jadi rewel kali ini besar kemungkinan berasal dari lonjakan otak/fisik minggu ke-${phase.week}.`,
      steps: [
        'Skin-to-skin di dada Ayah atau Ibu untuk menstabilkan detak jantung & napasnya.',
        'Susui ulang untuk kenyamanan (non-nutritive sucking) bila Nael mencari ketenangan.',
        'Gantian jaga 15–20 menit jika orang tua mulai lelah.',
      ],
    };
  }

  if (nenMins === null && diaperMins === null && sleepMins === null) {
    return {
      badge: 'Siap Memantau',
      headline: 'Belum ada log hari ini',
      detail: 'Tap tombol Nen, Pipis, Pup, atau Tidur di bawah agar Detektif Rewel bisa membaca pola Nael secara real-time.',
      steps: [
        'Mulai dengan tap Nen saat menyusui atau catat popok terakhir.',
        'Lihat info fase minggu ke-' + phase.week + ' di kartu atas sebagai acuan awal.',
      ],
    };
  }

  return {
    badge: 'Kondisi Dasar Terpenuhi',
    headline: `Baru nen (${nenMins !== null ? formatElapsed(nenMins) : '-'}) & situasi relatif tenang`,
    detail: 'Jika Nael masih merengek padahal baru menyusu dan popok bersih, biasanya ia hanya butuh disendawakan atau digendong dekat.',
    steps: [
      'Posisikan tegak di bahu untuk mengeluarkan udara tertelan (sendawa).',
      'Pijat perut lembut gerakan "I Love U" jika perut terasa agak kembung.',
      'Peluk tenang sambil menepuk punggung dengan ritme lambat.',
    ],
  };
}

function formatElapsed(mins) {
  if (mins < 1) return 'baru saja';
  if (mins < 60) return `${mins} mnt`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}j ${m}m` : `${h} jam`;
}

// Peta Milestone Toddler Mikha (18 Bln – 5 Thn), acuan umum Buku KIA / IDAI / CDC
const MILESTONE_RANGES = [
  {
    id: '18-24',
    label: '18–24 Bln',
    phaseLabel: 'Fase Toddler • 18–24 Bulan',
    pillars: {
      bahasa: ['Mengucapkan beberapa kata bermakna selain “mama/papa”, kosakata bertambah jelas', 'Menunjuk gambar/benda yang disebut orang dewasa', 'Menggeleng/tunjuk untuk menyatakan mau atau tidak'],
      motorikKasar: ['Jalan mandiri makin mantap, mulai lari dengan langkah kaku', 'Naik tangga dengan berpegangan/dibantu', 'Menendang bola ke depan saat bermain'],
      motorikHalusKognitif: ['Mencoret-coret bebas di kertas', 'Menyusun 2–3 balok dan memasukkan benda ke wadah', 'Meniru menggambar garis dan mengelompokkan benda sederhana'],
      sosial: ['Meniru aktivitas orang dewasa di sekitarnya', 'Mulai bermain berdampingan dengan anak lain (paralel)', 'Cemas perpisahan bisa memuncak, menunjuk untuk meminta'],
    },
    stimulasi: ['Baca buku bergambar sambil tunjuk & sebut nama benda bersama-sama', 'Ajak menumpuk balok, memasukkan benda, dan bermain bola bersama', 'Latih naik-turun tangga aman dengan didampingi'],
    redFlags: ['Belum bisa jalan mandiri di usia 18 bulan', 'Kurang dari 6 kata bermakna atau tidak menoleh saat dipanggil nama', 'Tidak menunjuk benda yang diinginkan / kehilangan kata atau keterampilan'],
  },
  {
    id: '24-30',
    label: '24–30 Bln',
    phaseLabel: 'Fase Toddler • 24–30 Bulan',
    pillars: {
      bahasa: ['Menggabungkan 2 kata yang bermakna (“mau minum”)', 'Menunjuk anggota tubuh yang disebut', 'Memahami perintah sederhana 1–2 langkah'],
      motorikKasar: ['Lari mulai mantap, kadang masih jatuh', 'Naik tangga 2 kaki per anak tangga dengan dibantu', 'Menendang bola lebih terarah dan mulai melompat kecil menjelang 30 bulan'],
      motorikHalusKognitif: ['Mencoret garis dan mulai meniru bentuk sederhana', 'Menyusun menara 4–6 balok', 'Makan pakai sendok sendiri walau masih berantakan'],
      sosial: ['Meniru pekerjaan rumah dan permainan peran sederhana', 'Mulai mengenali diri di cermin/foto', 'Menunjukkan sayang lewat peluk/cium dan mulai menunggu giliran dibantu'],
    },
    stimulasi: ['Hitung dan sebut warna benda sehari-hari bersama anak', 'Main pasang-bongkar, sortir bentuk/warna, dan puzzle bongkahan besar', 'Bercerita kegiatan hari ini dengan kalimat pendek berulang'],
    redFlags: ['Belum menggabungkan 2 kata bermakna di usia 24 bulan', 'Kosakata sangat terbatas atau tidak memahami perintah sederhana', 'Tidak menunjuk hal menarik untuk dibagi perhatiannya, atau ada kemunduran keterampilan'],
  },
  {
    id: '30-36',
    label: '30–36 Bln',
    phaseLabel: 'Fase Toddler • 30–36 Bulan',
    pillars: {
      bahasa: ['Menggunakan kalimat 2–3 kata yang makin mudah dipahami', 'Menyebut nama sendiri dan mulai bertanya “apa ini?”', 'Memahami banyak perintah dan kata sifat sederhana'],
      motorikKasar: ['Lari mantap dan mulai lompat dengan dua kaki', 'Naik-turun tangga bergantian kaki dibantu/berpegangan', 'Bisa menendang bola tanpa dibantu pegangan'],
      motorikHalusKognitif: ['Menggambar lingkaran meniru', 'Menyusun menara 6–9 balok', 'Memakai sendok/garpu dan membuka tutup wadah sederhana'],
      sosial: ['Mulai bermain bersama anak lain meski masih sebentar-sebentar', 'Meniru emosi dan mulai berbagi mainan dibantu orang dewasa', 'Menunjukkan tanda kesiapan lepas popok siang (bukan dipaksakan)'],
    },
    stimulasi: ['Gambar bebas & tempel stiker, latih menggenggam pensil dengan nyaman', 'Permainan pura-pura sederhana (masak-masan, dokter-dokteran)', 'Baca cerita pendek dan ajak menjawab pertanyaan isi gambar'],
    redFlags: ['Belum memakai kalimat 2 kata di usia 30 bulan', 'Ucapan sulit dipahami sebagian besar oleh orang terdekat', 'Tidak bisa lompat dua kaki / naik tangga dibantu, atau tidak ada permainan pura-pura sama sekali'],
  },
  {
    id: '3-4th',
    label: '3–4 Thn',
    phaseLabel: 'Fase Prasekolah • 3–4 Tahun',
    pillars: {
      bahasa: ['Membuat kalimat 3–4 kata atau lebih dan bercerita sederhana', 'Sering bertanya “kenapa” dan “di mana”', 'Bercerita tentang kegiatan hari ini dengan kata-kata sendiri'],
      motorikKasar: ['Lari gesit, melompat, dan mulai lempar-tangkap bola besar', 'Naik tangga bergantian kaki tanpa berpegangan', 'Menari/mengikuti irama dan menjaga keseimbangan sederhana'],
      motorikHalusKognitif: ['Menggambar orang dengan 2–4 bagian tubuh', 'Menggunting kertas mengikuti garis dibantu', 'Melepas pakaian sendiri dan mulai bereksperimen dengan kancing besar'],
      sosial: ['Mulai bermain bekerja sama dan menunggu giliran dalam permainan', 'Mengekspresikan emosi dengan kata (“aku sedih/marah”) dibantu', 'Menunjukkan ketertarikan pada teman dan permainan aturan sederhana'],
    },
    stimulasi: ['Puzzle sederhana, balok bertingkat, dan menggunting pola garis lurus', 'Ajak membantu tugas rumah sederhana dan bercerita bergantian', 'Bermain bola lempar-tangkap dan aktivitas gerak di luar ruang'],
    redFlags: ['Tidak bisa membuat kalimat pendek yang dipahami orang lain', 'Tidak meniru atau tidak ada permainan pura-pura', 'Tidak bisa lari/lompat atau kemunduran bicara dan keterampilan'],
  },
  {
    id: '4-5th',
    label: '4–5 Thn',
    phaseLabel: 'Fase Prasekolah • 4–5 Tahun',
    pillars: {
      bahasa: ['Bercerita runtut tentang 2 kejadian yang dialami', 'Menjawab pertanyaan sederhana dan menyebut warna/angka dasar', 'Kosakata luas dan mulai mengenal huruf di sekitarnya'],
      motorikKasar: ['Lari cepat, melompat tali sederhana, dan berlatih sepeda', 'Melempar dan menangkap bola yang lebih kecil', 'Menjaga keseimbangan berjalan di garis lurus'],
      motorikHalusKognitif: ['Menggambar orang lengkap kepala-badan dan benda sederhana', 'Menggunting mengikuti pola garis dan mulai meniru menulis huruf awal namanya', 'Mengenakan pakaian sendiri, menjelang 5 tahun mulai berlatih mengikat tali dibantu'],
      sosial: ['Memilih teman main dan bisa menegosiasikan permainan sederhana', 'Memahami giliran dan aturan main dengan pengingat', 'Menunjukkan empati dan menghibur teman yang sedih'],
    },
    stimulasi: ['Hitung benda di sekitar, tebak-tebakan sederhana, dan baca huruf pada benda sehari-hari', 'Permainan tim bola dan tantangan keseimbangan yang aman', 'Minta anak menceritakan kembali isi buku cerita dengan bahasanya'],
    redFlags: ['Tidak bisa bercerita tentang pengalaman sederhana secara runtut', 'Tidak tertarik bermain dengan teman atau kontak mata sangat kurang', 'Keterampilan motorik kasar/halus jauh tertinggal dari teman seusia, atau ada kemunduran'],
  },
];

function getMikhaAgeInfo(now = new Date()) {
  const dob = parseLocalDate(MIKHA_PROFILE.dob);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let years = today.getFullYear() - dob.getFullYear();
  let months = today.getMonth() - dob.getMonth();
  let days = today.getDate() - dob.getDate();
  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  const totalMonths = years * 12 + months;
  const rangeId = totalMonths < 24 ? '18-24' : totalMonths < 30 ? '24-30' : totalMonths < 36 ? '30-36' : totalMonths < 48 ? '3-4th' : '4-5th';
  const range = MILESTONE_RANGES.find((r) => r.id === rangeId);
  return {
    years,
    months,
    days,
    totalMonths,
    label: `${years} Tahun ${months} Bulan ${days} Hari`,
    shortLabel: `${years} Thn ${months} Bln`,
    rangeId,
    rangeLabel: range.label,
    phaseLabel: range.phaseLabel,
  };
}

function getMilestoneData(rangeId) {
  return MILESTONE_RANGES.find((r) => r.id === rangeId) || MILESTONE_RANGES[1];
}

window.NaelTrack = window.NaelTrack || {};
Object.assign(window.NaelTrack, {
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
  formatElapsed,
});
})();
