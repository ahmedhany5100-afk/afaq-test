(() => {
  'use strict';

  /* ================= Helpers ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app');
  const audio = $('#audio');
  const ar = (n) => Number(n).toLocaleString('ar-EG');
  const pad3 = (n) => String(n).padStart(3, '0');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('afaq:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('afaq:' + k, JSON.stringify(v)); } catch {} }
  };
  const APP_URL = location.origin + location.pathname.replace(/index\.html$/, '');

  const ICON = {
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36z"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3" fill="currentColor" stroke="none" transform="matrix(-1 0 0 1 26 0)"/>',
    pause: '<rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>',
    prev: '<polygon points="5 4 15 12 5 20 5 4" fill="currentColor" stroke="none"/><line x1="19" x2="19" y1="5" y2="19"/>',
    next: '<polygon points="19 20 9 12 19 4 19 20" fill="currentColor" stroke="none"/><line x1="5" x2="5" y1="19" y2="5"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    loader: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>'
  };
  const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function shareWhatsApp(text) {
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); toast('تم النسخ'); } catch { toast('تعذر النسخ'); }
  }
  const signature = () => `\n\n— من تطبيق آفاق السيرة\n${APP_URL}`;

  /* ================= Data ================= */
  const SURAHS = window.SURAHS; // [n, name, ayahs, type]
  const surahName = (n) => SURAHS[n - 1][1];

  const RECITERS = [
    { id: 'basit', n: 'عبد الباسط عبد الصمد', s: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r1/', st: 'مجود' },
    { id: 'basit-m', n: 'عبد الباسط (مرتل)', s: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/', st: 'مرتل' },
    { id: 'husary', n: 'محمود خليل الحصري', s: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/', st: 'مرتل' },
    { id: 'minshawi', n: 'محمد صديق المنشاوي', s: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r2/', st: 'مجود' },
    { id: 'shahat', n: 'محمود الشحات أنور', map: window.SHAHAT_MAP, st: 'تلاوات مختارة' },
    { id: 'sayed', n: 'السيد سعيد', map: window.SAYED_MAP, st: 'تلاوات مختارة' },
    { id: 'hassan', n: 'حسن صالح', s: 'https://cdn.mp3quran.net/audio/hassan-saleh/r1/', st: 'مرتل' },
    { id: 'maher', n: 'ماهر المعيقلي', s: 'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/', st: 'مرتل' },
    { id: 'afasy', n: 'مشاري العفاسي', s: 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/', st: 'مرتل' },
    { id: 'yasser', n: 'ياسر الدوسري', s: 'https://cdn.mp3quran.net/audio/yasser-dosari/r1/', st: 'مرتل' },
    { id: 'qatami', n: 'ناصر القطامي', s: 'https://cdn.mp3quran.net/audio/nasser-qatami/r1/', st: 'مرتل' },
    { id: 'ajmi', n: 'أحمد العجمي', s: 'https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/', st: 'مرتل' },
    { id: 'tablawi', n: 'محمد الطبلاوي', s: 'https://cdn.mp3quran.net/audio/muhammad-tablawi/r2/', st: 'مجود' },
    { id: 'banna', n: 'محمود علي البنا', s: 'https://cdn.mp3quran.net/audio/mahmoud-banna/r2/', st: 'مجود' },
    { id: 'sudais', n: 'عبد الرحمن السديس', s: 'https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/', st: 'مرتل' },
    { id: 'shuraim', n: 'سعود الشريم', s: 'https://cdn.mp3quran.net/audio/saud-shuraim/r1/', st: 'مرتل' },
    { id: 'ghamdi', n: 'سعد الغامدي', s: 'https://cdn.mp3quran.net/audio/saad-ghamdi/r1/', st: 'مرتل' },
    { id: 'fares', n: 'فارس عباد', s: 'https://cdn.mp3quran.net/audio/fares-abbad/r1/', st: 'مرتل' },
    { id: 'shatri', n: 'أبو بكر الشاطري', s: 'https://cdn.mp3quran.net/audio/abubakr-shatri/r1/', st: 'مرتل' }
  ];
  const reciter = (id) => RECITERS.find((r) => r.id === id) || RECITERS[0];
  const hasSurah = (r, n) => (r.map ? !!r.map[n] : true);
  const surahUrl = (r, n) => (r.map ? r.map[n] : r.s + pad3(n) + '.mp3');
  const availableSurahs = (r) => (r.map ? Object.keys(r.map).map(Number).sort((a, b) => a - b) : SURAHS.map((s) => s[0]));
  const initial = (name) => name.replace(/^(عبد ال|ال)/, '').trim()[0];

  const RADIOS = [
    { id: 'eg', n: 'إذاعة القرآن الكريم', sub: 'القاهرة — مصر', urls: ['https://stream.radiojar.com/8s5u5tpdtwzuv', 'https://n0e.radiojar.com/8s5u5tpdtwzuv', 'https://n12.radiojar.com/8s5u5tpdtwzuv'] },
    { id: 'sa', n: 'إذاعة القرآن الكريم', sub: 'الرياض — السعودية', urls: ['https://stream.radiojar.com/0tpy1h0kxtzuv', 'https://n03.radiojar.com/0tpy1h0kxtzuv'] }
  ];

  const VERSES = [
    ['أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ', 'الرعد 28'],
    ['فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ', 'البقرة 152'],
    ['إِنَّ مَعَ الْعُسْرِ يُسْرًا', 'الشرح 6'],
    ['وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ', 'الطلاق 3'],
    ['وَقُل رَّبِّ زِدْنِي عِلْمًا', 'طه 114'],
    ['لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا', 'البقرة 286'],
    ['وَاصْبِرْ فَإِنَّ اللَّهَ لَا يُضِيعُ أَجْرَ الْمُحْسِنِينَ', 'هود 115']
  ];

  /* ================= Tabs & routing ================= */
  const TABS = [
    { r: '', n: 'الرئيسية', i: 'home' },
    { r: 'quran', n: 'المصحف', i: 'book' },
    { r: 'listen', n: 'الاستماع', i: 'headphones' },
    { r: 'prayer', n: 'الصلاة', i: 'clock' },
    { r: 'adhkar', n: 'الأذكار', i: 'heart' }
  ];
  $('#tabs').innerHTML = TABS.map((t) => `<a class="tab" href="#/${t.r}" data-tab="${t.r}">${ic(t.i)}<span>${t.n}</span></a>`).join('');

  let cleanup = null;
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    const [view, arg, arg2] = parts;
    document.querySelectorAll('.tab').forEach((t) => {
      t.toggleAttribute('aria-current', false);
      if (t.dataset.tab === (view || '')) t.setAttribute('aria-current', 'page');
    });
    window.scrollTo(0, 0);
    if (view === 'quran' && arg) renderReader(Number(arg), Number(arg2) || 0);
    else if (view === 'quran') renderIndex();
    else if (view === 'listen') renderListen();
    else if (view === 'prayer') renderPrayer();
    else if (view === 'adhkar') renderAdhkar(arg);
    else renderHome();
  }
  window.addEventListener('hashchange', () => { if (sheet.open) closeSheet(); route(); });

  /* ================= Prayer data ================= */
  const PRAYERS = [
    ['Fajr', 'الفجر', 'moon'], ['Sunrise', 'الشروق', 'sun'], ['Dhuhr', 'الظهر', 'sun'],
    ['Asr', 'العصر', 'sun'], ['Maghrib', 'المغرب', 'moon'], ['Isha', 'العشاء', 'moon']
  ];
  const govById = (id) => window.GOVS.find((g) => g.id === id) || window.GOVS[0];
  const currentGov = () => govById(store.get('gov', 'helwan'));

  async function getTimings(gov) {
    const d = new Date();
    const key = `${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}`;
    const cacheKey = `pt:${gov.id}:${key}`;
    const cached = store.get(cacheKey);
    if (cached) return cached;
    const res = await fetch(`https://api.aladhan.com/v1/timings/${key}?latitude=${gov.lat}&longitude=${gov.lng}&method=5`);
    if (!res.ok) throw new Error('timings');
    const j = await res.json();
    const out = { t: j.data.timings, hijri: `${ar(j.data.date.hijri.day)} ${j.data.date.hijri.month.ar} ${ar(j.data.date.hijri.year)} هـ` };
    store.set(cacheKey, out);
    store.set('pt:last', out);
    return out;
  }
  const toDate = (hhmm, addDay = 0) => {
    const [h, m] = hhmm.split(' ')[0].split(':').map(Number);
    const d = new Date(); d.setHours(h, m, 0, 0); d.setDate(d.getDate() + addDay); return d;
  };
  const fmt12 = (hhmm) => {
    const [h, m] = hhmm.split(' ')[0].split(':').map(Number);
    const suf = h < 12 ? 'ص' : 'م';
    const hh = ((h + 11) % 12) + 1;
    return `${ar(hh)}:${ar(String(m).padStart(2, '0')).replace(/٬/g, '')} ${suf}`;
  };
  function nextPrayer(t) {
    const now = new Date();
    for (const [k, n] of PRAYERS) {
      if (k === 'Sunrise') continue;
      const d = toDate(t[k]);
      if (d > now) return { k, n, d };
    }
    return { k: 'Fajr', n: 'الفجر', d: toDate(t.Fajr, 1) };
  }
  const countdown = (d) => {
    let s = Math.max(0, Math.floor((d - new Date()) / 1000));
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    return [h, m, s].map((x) => String(x).padStart(2, '0')).join(':');
  };
  const gregorian = () => new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });

  /* ================= Home ================= */
  function renderHome() {
    const bm = store.get('bookmark');
    const v = VERSES[Math.floor(Date.now() / 864e5) % VERSES.length];
    const gov = currentGov();
    app.innerHTML = `
      <section class="view stagger" aria-label="الرئيسية">
        <div class="hero">
          <div class="hero-top">
            <div>
              <small>الصلاة القادمة</small>
              <div class="next-name" id="hNext">—</div>
            </div>
            <div class="hero-dates"><div>${gregorian()}</div><div id="hHijri"></div></div>
          </div>
          <div class="countdown" id="hCount" aria-live="off">--:--:--</div>
          <a class="loc" href="#/prayer">${ic('pin')}<span>${esc(gov.n)}</span></a>
        </div>

        ${bm ? `
        <a class="card resume" href="#/quran/${bm.s}/${bm.a}">
          <span class="ic">${ic('bookmark')}</span>
          <div><strong>متابعة القراءة</strong><span>سورة ${surahName(bm.s)} — الآية ${ar(bm.a)}${bm.p ? ` · صفحة ${ar(bm.p)}` : ''}</span></div>
          ${ic('left')}
        </a>` : ''}

        <div class="shortcuts">
          <a class="shortcut" href="#/quran"><span class="ic">${ic('book')}</span><strong>المصحف</strong><span>فهرس السور والتفسير</span></a>
          <a class="shortcut" href="#/listen"><span class="ic">${ic('headphones')}</span><strong>الاستماع</strong><span>القراء والإذاعة</span></a>
          <a class="shortcut" href="#/prayer"><span class="ic">${ic('compass')}</span><strong>القبلة</strong><span>المواقيت والبوصلة</span></a>
          <a class="shortcut" href="#/adhkar"><span class="ic">${ic('heart')}</span><strong>الأذكار</strong><span>الصباح والمساء والأدعية</span></a>
        </div>

        <div class="card verse-of-day">
          <small>آية اليوم</small>
          <p>﴿${v[0]}﴾</p>
          <small>${v[1]}</small>
          <div class="btn-row" style="justify-content:center">
            <button class="btn sm wa-btn" id="vShare" type="button">${ic('chat')} واتساب</button>
          </div>
        </div>
      </section>`;
    $('#vShare').onclick = () => shareWhatsApp(`﴿${v[0]}﴾ [${v[1]}]` + signature());

    let timer;
    const paint = (data) => {
      $('#hHijri') && ($('#hHijri').textContent = data.hijri);
      const tick = () => {
        const np = nextPrayer(data.t);
        const a = $('#hNext'), b = $('#hCount');
        if (!a) return;
        a.textContent = np.n;
        b.textContent = countdown(np.d);
      };
      tick();
      timer = setInterval(tick, 1000);
    };
    getTimings(gov).then(paint).catch(() => { const l = store.get('pt:last'); if (l) paint(l); });
    cleanup = () => clearInterval(timer);
  }

  /* ================= Quran index ================= */
  function renderIndex() {
    const bm = store.get('bookmark');
    app.innerHTML = `
      <section class="view" aria-label="فهرس السور">
        <div class="section-title"><h2>فهرس السور</h2><span>${ar(114)} سورة</span></div>
        ${bm ? `<a class="card resume" href="#/quran/${bm.s}/${bm.a}"><span class="ic">${ic('bookmark')}</span><div><strong>علامة التوقف</strong><span>سورة ${surahName(bm.s)} — الآية ${ar(bm.a)}${bm.p ? ` · صفحة ${ar(bm.p)}` : ''}</span></div>${ic('left')}</a>` : ''}
        <div class="search-wrap">
          ${ic('search')}
          <label class="sr-only" for="sq">ابحث عن سورة</label>
          <input class="input" id="sq" type="search" placeholder="ابحث باسم السورة أو رقمها" autocomplete="off" />
        </div>
        <div class="surah-list" id="sl"></div>
      </section>`;
    const norm = (s) => s.replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652]/g, '');
    const draw = (q = '') => {
      const nq = norm(q.trim());
      const list = SURAHS.filter((s) => !nq || norm(s[1]).includes(nq) || String(s[0]) === q.trim());
      $('#sl').innerHTML = list.length ? list.map((s) => `
        <a class="surah-item" href="#/quran/${s[0]}">
          <span class="num">${ar(s[0])}</span>
          <span class="meta"><span class="name">سورة ${s[1]}</span><br><span class="sub">${s[3]} · ${ar(s[2])} آية</span></span>
          ${bm && bm.s === s[0] ? `<span class="mark" aria-label="علامة التوقف هنا">${ic('bookmark')}</span>` : ''}
        </a>`).join('') : '<p class="loading">لا توجد نتائج</p>';
    };
    draw();
    $('#sq').addEventListener('input', (e) => draw(e.target.value));
  }

  /* ================= Reader ================= */
  const surahCache = new Map();
  const BISM = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  async function loadSurah(n) {
    if (surahCache.has(n)) return surahCache.get(n);
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,ar.muyassar`);
    if (!res.ok) throw new Error('surah');
    const j = await res.json();
    const [q, t] = j.data;
    const ayahs = q.ayahs.map((a, i) => {
      let text = a.text.replace(/^\uFEFF/, '');
      if (n !== 1 && i === 0 && text.startsWith(BISM)) text = text.slice(BISM.length).trim();
      return { n: a.numberInSurah, text, page: a.page, juz: a.juz, tafsir: t.ayahs[i].text };
    });
    surahCache.set(n, ayahs);
    return ayahs;
  }

  async function renderReader(n, focusAyah) {
    if (!(n >= 1 && n <= 114)) { location.hash = '#/quran'; return; }
    const s = SURAHS[n - 1];
    store.set('lastSurah', n);
    app.innerHTML = `
      <section class="view" aria-label="سورة ${s[1]}">
        <div class="reader-head">
          <a class="btn ghost sm" href="#/quran">${ic('right')} الفهرس</a>
          <div class="size-ctrl" role="group" aria-label="حجم الخط">
            <button type="button" id="fMinus" aria-label="تصغير الخط">−</button>
            <button type="button" id="fPlus" aria-label="تكبير الخط">+</button>
          </div>
          <button class="btn sm" type="button" id="listenSurah">${ic('headphones')} استمع</button>
        </div>
        <div class="surah-banner">سورة ${s[1]}<small>${s[3]} · ${ar(s[2])} آية</small></div>
        ${n !== 1 && n !== 9 ? `<p class="bismillah">${BISM}</p>` : ''}
        <div class="mushaf" id="mushaf"><div class="loading"><div class="spinner"></div>جارٍ تحميل السورة…</div></div>
        <p class="ref" style="text-align:center">اضغط على أي آية لعرض تفسيرها ومشاركتها</p>
        <div class="reader-nav">
          ${n > 1 ? `<a class="btn ghost sm" href="#/quran/${n - 1}">${ic('right')} سورة ${surahName(n - 1)}</a>` : '<span></span>'}
          ${n < 114 ? `<a class="btn ghost sm" href="#/quran/${n + 1}">سورة ${surahName(n + 1)} ${ic('left')}</a>` : '<span></span>'}
        </div>
      </section>`;

    const mushaf = $('#mushaf');
    let size = store.get('qsize', 25);
    const applySize = () => mushaf.style.setProperty('--qsize', size + 'px');
    applySize();
    $('#fMinus').onclick = () => { size = Math.max(18, size - 2); store.set('qsize', size); applySize(); };
    $('#fPlus').onclick = () => { size = Math.min(40, size + 2); store.set('qsize', size); applySize(); };
    $('#listenSurah').onclick = () => playSurah(n);

    let ayahs;
    try { ayahs = await loadSurah(n); }
    catch {
      mushaf.innerHTML = `<div class="loading">تعذر تحميل السورة. تأكد من الاتصال بالإنترنت.<br><br><button class="btn sm" type="button" id="retry">إعادة المحاولة</button></div>`;
      $('#retry').onclick = () => renderReader(n, focusAyah);
      return;
    }
    if (!document.body.contains(mushaf)) return;
    const bm = store.get('bookmark');
    mushaf.innerHTML = ayahs.map((a) => `<span class="ayah${bm && bm.s === n && bm.a === a.n ? ' bookmarked' : ''}" role="button" tabindex="0" data-a="${a.n}" aria-label="الآية ${ar(a.n)}">${esc(a.text)} <span class="ayah-end">﴿${ar(a.n)}﴾</span></span> `).join('');

    const open = (el) => {
      const a = ayahs[Number(el.dataset.a) - 1];
      mushaf.querySelectorAll('.ayah.active').forEach((x) => x.classList.remove('active'));
      el.classList.add('active');
      openAyahSheet(n, a, () => {
        mushaf.querySelectorAll('.ayah.bookmarked').forEach((x) => x.classList.remove('bookmarked'));
        el.classList.add('bookmarked');
      });
    };
    mushaf.addEventListener('click', (e) => { const el = e.target.closest('.ayah'); if (el) open(el); });
    mushaf.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ayah')) { e.preventDefault(); open(e.target); }
    });

    if (focusAyah) {
      const el = mushaf.querySelector(`[data-a="${focusAyah}"]`);
      if (el) setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
    }
  }

  /* ================= Sheet ================= */
  const sheet = $('#sheet');
  const sheetBody = $('#sheetBody');
  function openSheet(html) {
    sheetBody.innerHTML = `<div class="grabber" aria-hidden="true"></div>${html}`;
    sheetBody.scrollTop = 0;
    if (!sheet.open) sheet.showModal();
    sheetBody.querySelector('[data-close]')?.addEventListener('click', closeSheet);
  }
  function closeSheet() { sheet.close(); }
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
  sheet.addEventListener('close', () => document.querySelectorAll('.ayah.active').forEach((x) => x.classList.remove('active')));

  function openAyahSheet(n, a, onBookmark) {
    const title = `سورة ${surahName(n)} — الآية ${ar(a.n)}`;
    openSheet(`
      <div class="sheet-head">
        <h2 id="sheetTitle">${title}</h2>
        <button class="close-btn" type="button" data-close aria-label="إغلاق">${ic('x')}</button>
      </div>
      <div class="sheet-ayah">${esc(a.text)} ﴿${ar(a.n)}﴾</div>
      <div>
        <div class="tafsir-label">التفسير الميسر</div>
        <p class="tafsir">${esc(a.tafsir)}</p>
      </div>
      <p class="ref">صفحة ${ar(a.page)} · الجزء ${ar(a.juz)}</p>
      <div class="btn-row">
        <button class="btn wa-btn" type="button" id="aWa">${ic('chat')} مشاركة عبر واتساب</button>
        <button class="btn gold" type="button" id="aBm">${ic('bookmark')} حفظ علامة التوقف</button>
        <button class="btn ghost" type="button" id="aCopy">${ic('copy')} نسخ</button>
      </div>`);
    const text = `﴿${a.text}﴾\n[سورة ${surahName(n)} - الآية ${a.n}]\n\nالتفسير الميسر:\n${a.tafsir}` + signature();
    $('#aWa').onclick = () => shareWhatsApp(text);
    $('#aCopy').onclick = () => copyText(text);
    $('#aBm').onclick = () => {
      store.set('bookmark', { s: n, a: a.n, p: a.page });
      onBookmark();
      toast('تم حفظ علامة التوقف');
      closeSheet();
    };
  }

  /* ================= Player ================= */
  const P = {
    kind: null, // 'quran' | 'radio'
    reciterId: store.get('reciter', 'basit'),
    surah: store.get('playSurah', 1),
    radio: null,
    radioUrlIdx: 0,
    loading: false
  };
  const pEl = { title: $('#pTitle'), sub: $('#pSub'), play: $('#pPlay'), prev: $('#pPrev'), next: $('#pNext'), rec: $('#pReciter'), art: $('#pArt'), prog: $('#pProgress') };
  pEl.prev.innerHTML = ic('prev');
  pEl.next.innerHTML = ic('next');
  pEl.rec.innerHTML = ic('users');

  function paintPlayer() {
    const playing = !audio.paused && !audio.ended;
    pEl.play.classList.toggle('loading', P.loading);
    pEl.play.innerHTML = P.loading ? ic('loader') : ic(playing ? 'pause' : 'play');
    pEl.play.setAttribute('aria-label', playing ? 'إيقاف مؤقت' : 'تشغيل');
    const isRadio = P.kind === 'radio';
    pEl.art.innerHTML = ic(isRadio ? 'radio' : 'book');
    pEl.prev.disabled = isRadio || P.surah <= 1;
    pEl.next.disabled = isRadio || P.surah >= 114;
    pEl.rec.hidden = isRadio;
    if (P.kind === 'radio') {
      const r = RADIOS.find((x) => x.id === P.radio);
      pEl.title.textContent = `${r.n} — بث مباشر`;
      pEl.sub.textContent = r.sub;
      pEl.prog.style.width = '100%';
    } else if (P.kind === 'quran') {
      pEl.title.textContent = `سورة ${surahName(P.surah)}`;
      pEl.sub.textContent = `بصوت الشيخ ${reciter(P.reciterId).n}`;
    } else {
      pEl.title.textContent = 'اختر سورة أو إذاعة';
      pEl.sub.textContent = `الشيخ ${reciter(P.reciterId).n}`;
    }
    document.querySelectorAll('[data-radio]').forEach((b) => {
      const on = P.kind === 'radio' && P.radio === b.dataset.radio && playing;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
      const pi = b.querySelector('.play'); if (pi) pi.innerHTML = ic(on ? 'pause' : 'play');
    });
    document.querySelectorAll('[data-track]').forEach((b) => {
      const on = P.kind === 'quran' && Number(b.dataset.track) === P.surah && b.dataset.rec === P.reciterId;
      b.classList.toggle('playing', on);
      const pi = b.querySelector('.pi'); if (pi) pi.innerHTML = ic(on && playing ? 'pause' : 'play');
    });
  }

  function setMedia() {
    if (!('mediaSession' in navigator)) return;
    const title = P.kind === 'radio' ? 'إذاعة القرآن الكريم' : `سورة ${surahName(P.surah)}`;
    const artist = P.kind === 'radio' ? RADIOS.find((x) => x.id === P.radio).sub : reciter(P.reciterId).n;
    navigator.mediaSession.metadata = new MediaMetadata({
      title, artist, album: 'آفاق السيرة',
      artwork: [{ src: './icons/icon-512.png', sizes: '512x512', type: 'image/png' }]
    });
  }

  function load(src) {
    audio.pause();
    audio.src = src;
    P.loading = true;
    paintPlayer();
    audio.play().catch((err) => {
      if (err && err.name === 'AbortError') return;
      P.loading = false; paintPlayer();
    });
    setMedia();
  }

  function playSurah(n, recId = P.reciterId) {
    const r = reciter(recId);
    if (!hasSurah(r, n)) {
      const avail = availableSurahs(r);
      toast(`سورة ${surahName(n)} غير متوفرة بصوت الشيخ ${r.n}`);
      if (P.kind !== 'quran') return false;
      n = avail.find((x) => x >= n) || avail[0];
    }
    P.kind = 'quran'; P.surah = n; P.reciterId = r.id;
    store.set('reciter', r.id); store.set('playSurah', n);
    load(surahUrl(r, n));
    return true;
  }

  function playRadio(id) {
    if (P.kind === 'radio' && P.radio === id && !audio.paused) { audio.pause(); return; }
    P.kind = 'radio'; P.radio = id; P.radioUrlIdx = 0;
    const r = RADIOS.find((x) => x.id === id);
    load(r.urls[0] + '?t=' + Date.now());
  }

  function switchReciter(id) {
    const r = reciter(id);
    if (P.kind === 'quran') {
      if (!hasSurah(r, P.surah)) { toast(`سورة ${surahName(P.surah)} غير متوفرة بصوت الشيخ ${r.n}`); return false; }
      playSurah(P.surah, id);
      toast(`الآن بصوت الشيخ ${r.n}`);
    } else {
      P.reciterId = id; store.set('reciter', id); paintPlayer();
    }
    return true;
  }

  function stepSurah(dir) {
    if (P.kind !== 'quran') return;
    const r = reciter(P.reciterId);
    const avail = availableSurahs(r);
    const i = avail.indexOf(P.surah);
    const n = avail[i + dir];
    if (n) playSurah(n);
  }

  pEl.play.onclick = () => {
    if (!P.kind) { playSurah(P.surah); return; }
    if (audio.paused) {
      if (P.kind === 'radio') playRadio(P.radio);
      else audio.play().catch(() => {});
    } else audio.pause();
  };
  pEl.prev.onclick = () => stepSurah(-1);
  pEl.next.onclick = () => stepSurah(1);
  pEl.rec.onclick = openReciterSheet;

  audio.addEventListener('playing', () => { P.loading = false; paintPlayer(); });
  audio.addEventListener('waiting', () => { P.loading = true; paintPlayer(); });
  audio.addEventListener('pause', paintPlayer);
  audio.addEventListener('ended', () => { if (P.kind === 'quran') stepSurah(1); });
  audio.addEventListener('timeupdate', () => {
    if (P.kind === 'quran' && audio.duration) pEl.prog.style.width = (audio.currentTime / audio.duration) * 100 + '%';
  });
  audio.addEventListener('error', () => {
    if (!audio.src) return;
    if (P.kind === 'radio') {
      const r = RADIOS.find((x) => x.id === P.radio);
      P.radioUrlIdx++;
      if (P.radioUrlIdx < r.urls.length) { load(r.urls[P.radioUrlIdx] + '?t=' + Date.now()); return; }
      toast('تعذر الاتصال بالإذاعة، حاول لاحقاً');
    } else toast('تعذر تشغيل التلاوة، تحقق من الاتصال');
    P.loading = false; paintPlayer();
  });

  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('play', () => audio.play());
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    navigator.mediaSession.setActionHandler('nexttrack', () => stepSurah(1));
    navigator.mediaSession.setActionHandler('previoustrack', () => stepSurah(-1));
  }

  function openReciterSheet() {
    const html = `
      <div class="sheet-head">
        <h2 id="sheetTitle">اختر القارئ</h2>
        <button class="close-btn" type="button" data-close aria-label="إغلاق">${ic('x')}</button>
      </div>
      <p class="ref">${P.kind === 'quran' ? `يتم التبديل فوراً مع الاستمرار في سورة ${surahName(P.surah)}` : 'اختر القارئ ثم اضغط تشغيل'}</p>
      <div class="sheet-list">
        ${RECITERS.map((r) => {
          const avail = P.kind !== 'quran' || hasSurah(r, P.surah);
          return `<button class="reciter-row" type="button" data-rid="${r.id}" aria-pressed="${r.id === P.reciterId}" ${avail ? '' : 'disabled style="opacity:.45"'}>
            <span class="av" aria-hidden="true">${initial(r.n)}</span><span>${r.n}</span><small>${avail ? r.st : 'غير متوفرة'}</small>
          </button>`;
        }).join('')}
      </div>`;
    openSheet(html);
    sheetBody.querySelectorAll('[data-rid]').forEach((b) => b.addEventListener('click', () => {
      if (switchReciter(b.dataset.rid)) closeSheet();
    }));
  }

  /* ================= Listen ================= */
  function renderListen() {
    let sel = P.reciterId;
    app.innerHTML = `
      <section class="view" aria-label="الاستماع">
        <div class="section-title"><h2>البث المباشر</h2><span class="live">مباشر</span></div>
        <div class="radio-grid">
          ${RADIOS.map((r) => `
            <button class="radio-card" type="button" data-radio="${r.id}" aria-pressed="false">
              <div class="row"><span class="live">${r.id === 'eg' ? 'مصر' : 'السعودية'}</span><span class="play">${ic('play')}</span></div>
              <strong>${r.n}</strong><span>${r.sub}</span>
            </button>`).join('')}
        </div>

        <div class="section-title"><h2>القراء</h2><span>اضغط لاختيار القارئ</span></div>
        <div class="reciters" id="recs"></div>

        <div class="section-title"><h2 id="tracksTitle"></h2><span id="tracksCount"></span></div>
        <div class="search-wrap">
          ${ic('search')}
          <label class="sr-only" for="tq">ابحث عن سورة</label>
          <input class="input" id="tq" type="search" placeholder="ابحث عن سورة" autocomplete="off" />
        </div>
        <div class="surah-list" id="tracks"></div>
      </section>`;

    document.querySelectorAll('[data-radio]').forEach((b) => b.addEventListener('click', () => playRadio(b.dataset.radio)));

    const drawRecs = () => {
      $('#recs').innerHTML = RECITERS.map((r) => `
        <button class="reciter" type="button" data-rec="${r.id}" aria-pressed="${r.id === sel}">
          <span class="av" aria-hidden="true">${initial(r.n)}</span>
          <span>${r.n}</span><small>${r.st}</small>
        </button>`).join('');
      $('#recs').querySelectorAll('[data-rec]').forEach((b) => b.addEventListener('click', () => {
        sel = b.dataset.rec;
        if (P.kind === 'quran' && hasSurah(reciter(sel), P.surah)) switchReciter(sel);
        else if (P.kind !== 'quran') { P.reciterId = sel; store.set('reciter', sel); }
        drawRecs(); drawTracks($('#tq').value);
        paintPlayer();
      }));
    };
    const norm = (s) => s.replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    const drawTracks = (q = '') => {
      const r = reciter(sel);
      const list = availableSurahs(r).filter((n) => !q.trim() || norm(surahName(n)).includes(norm(q.trim())));
      $('#tracksTitle').textContent = `تلاوات الشيخ ${r.n}`;
      $('#tracksCount').textContent = `${ar(availableSurahs(r).length)} سورة`;
      $('#tracks').innerHTML = list.map((n) => `
        <button class="track" type="button" data-track="${n}" data-rec="${r.id}">
          <span class="num">${ar(n)}</span>
          <span class="meta"><span class="name">سورة ${surahName(n)}</span></span>
          <span class="pi">${ic('play')}</span>
        </button>`).join('') || '<p class="loading">لا توجد نتائج</p>';
      $('#tracks').querySelectorAll('[data-track]').forEach((b) => b.addEventListener('click', () => {
        const n = Number(b.dataset.track);
        if (P.kind === 'quran' && P.surah === n && P.reciterId === r.id) {
          audio.paused ? audio.play() : audio.pause();
        } else playSurah(n, r.id);
      }));
      paintPlayer();
    };
    drawRecs(); drawTracks();
    $('#tq').addEventListener('input', (e) => drawTracks(e.target.value));
  }

  /* ================= Prayer & Qibla ================= */
  const KAABA = { lat: 21.4225, lng: 39.8262 };
  function qiblaBearing(lat, lng) {
    const r = Math.PI / 180;
    const p1 = lat * r, p2 = KAABA.lat * r, dl = (KAABA.lng - lng) * r;
    const y = Math.sin(dl) * Math.cos(p2);
    const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    return (Math.atan2(y, x) / r + 360) % 360;
  }

  function renderPrayer() {
    const gov = currentGov();
    const ticks = Array.from({ length: 72 }, (_, i) => `<i class="tick${i % 9 === 0 ? ' major' : ''}" style="transform:rotate(${i * 5}deg)"></i>`).join('');
    app.innerHTML = `
      <section class="view" aria-label="مواقيت الصلاة والقبلة">
        <div class="section-title"><h2>مواقيت الصلاة</h2><span id="pHijri"></span></div>
        <div>
          <label class="sr-only" for="govSel">اختر المحافظة</label>
          <select class="input gov-select" id="govSel">
            ${window.GOVS.map((g) => `<option value="${g.id}" ${g.id === gov.id ? 'selected' : ''}>${g.n}</option>`).join('')}
          </select>
        </div>
        <div class="card times" id="times"><div class="loading"><div class="spinner"></div>جارٍ تحميل المواقيت…</div></div>

        <div class="section-title"><h2>بوصلة القبلة</h2><span>${esc(gov.n)}</span></div>
        <div class="card compass-wrap">
          <div class="compass" id="compass" aria-hidden="true">
            <span class="phone-mark"></span>
            <div class="compass-dial" id="dial">
              ${ticks}
              <span class="dir n">ش</span><span class="dir e">شر</span><span class="dir s">ج</span><span class="dir w">غ</span>
            </div>
            <div class="qibla-needle" id="needle"><span class="kaaba"></span></div>
            <span class="compass-center"></span>
          </div>
          <div class="qibla-deg" id="qDeg"></div>
          <span class="status-pill" id="qStatus">اتجاه القبلة من الشمال</span>
          <p class="qibla-hint" id="qHint">ضع الهاتف أفقياً بعيداً عن المعادن، ثم فعّل البوصلة ولف حتى يشير السهم الذهبي للأعلى.</p>
          <button class="btn" type="button" id="qStart">${ic('compass')} تفعيل البوصلة</button>
        </div>
      </section>`;

    const sel = $('#govSel');
    sel.addEventListener('change', () => { store.set('gov', sel.value); renderPrayer(); });

    let timer;
    const drawTimes = (data) => {
      $('#pHijri').textContent = data.hijri;
      const paint = () => {
        const np = nextPrayer(data.t);
        const box = $('#times'); if (!box) return;
        box.innerHTML = PRAYERS.map(([k, n, i]) => `
          <div class="time-row${np.k === k ? ' next' : ''}">
            <span class="n">${ic(i)} ${n}${np.k === k ? ` <small style="font-weight:400;opacity:.8">· بعد ${countdown(np.d)}</small>` : ''}</span>
            <span class="t">${fmt12(data.t[k])}</span>
          </div>`).join('');
      };
      paint();
      timer = setInterval(paint, 1000);
    };
    getTimings(gov).then(drawTimes).catch(() => {
      const box = $('#times');
      if (box) box.innerHTML = '<p class="loading">تعذر تحميل المواقيت. تحقق من الاتصال بالإنترنت.</p>';
    });

    // Qibla
    const qibla = qiblaBearing(gov.lat, gov.lng);
    $('#qDeg').textContent = `${ar(Math.round(qibla))}°`;
    const dial = $('#dial'), needle = $('#needle'), compass = $('#compass');
    let dialRot = 0, needleRot = qibla;
    needle.style.transform = `rotate(${qibla}deg)`;
    const shortest = (from, to) => { let d = ((to - from) % 360 + 540) % 360 - 180; return from + d; };

    const onHeading = (heading) => {
      const screenAngle = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      const h = (heading + screenAngle + 360) % 360;
      dialRot = shortest(dialRot, -h);
      needleRot = shortest(needleRot, qibla - h);
      dial.style.transform = `rotate(${dialRot}deg)`;
      needle.style.transform = `rotate(${needleRot}deg)`;
      const diff = Math.abs(((qibla - h) % 360 + 540) % 360 - 180);
      const ok = diff < 6;
      compass.classList.toggle('aligned', ok);
      const st = $('#qStatus');
      st.classList.toggle('ok', ok);
      st.textContent = ok ? 'أنت الآن باتجاه القبلة' : `لف ${((qibla - h + 360) % 360) < 180 ? 'يميناً' : 'يساراً'} — ${ar(Math.round(diff))}°`;
    };
    const handler = (e) => {
      if (typeof e.webkitCompassHeading === 'number') onHeading(e.webkitCompassHeading);
      else if (e.absolute && e.alpha != null) onHeading(360 - e.alpha);
    };
    let evt = null;
    const start = async () => {
      try {
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          const res = await DeviceOrientationEvent.requestPermission();
          if (res !== 'granted') { toast('لم يتم السماح باستخدام البوصلة'); return; }
        }
      } catch { /* not supported */ }
      evt = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
      window.addEventListener(evt, handler, true);
      $('#qStart').hidden = true;
      $('#qHint').textContent = 'حرّك الهاتف على شكل رقم 8 لمعايرة البوصلة إن لزم.';
      setTimeout(() => {
        if ($('#qStatus') && $('#qStatus').textContent === 'اتجاه القبلة من الشمال') {
          $('#qHint').textContent = 'جهازك لا يدعم مستشعر البوصلة. اتجاه القبلة هو الزاوية الموضحة مع اتجاه عقارب الساعة من الشمال.';
        }
      }, 2500);
    };
    $('#qStart').onclick = start;
    cleanup = () => { clearInterval(timer); if (evt) window.removeEventListener(evt, handler, true); };
  }

  /* ================= Adhkar ================= */
  function renderAdhkar(tab) {
    const keys = Object.keys(window.ADHKAR);
    const h = new Date().getHours();
    const active = keys.includes(tab) ? tab : (h >= 4 && h < 15 ? 'morning' : 'evening');
    const sec = window.ADHKAR[active];
    const counts = {};
    app.innerHTML = `
      <section class="view" aria-label="الأذكار والأدعية">
        <div class="chips" role="tablist" aria-label="الأقسام">
          ${keys.map((k) => `<a class="chip" role="tab" href="#/adhkar/${k}" aria-selected="${k === active}" style="display:inline-flex;align-items:center">${window.ADHKAR[k].title}</a>`).join('')}
        </div>
        <div class="section-title"><h2>${sec.title}</h2><span>${ar(sec.items.length)}</span></div>
        <div class="stagger" style="display:flex;flex-direction:column;gap:12px">
          ${sec.items.map((d, i) => `
            <article class="card dhikr">
              ${d.h ? `<h3>${d.h}</h3>` : ''}
              <p>${d.t}</p>
              <div class="dhikr-foot">
                <span class="ref">${d.r}</span>
                <div class="btn-row">
                  ${d.c ? `<button class="counter" type="button" data-count="${i}" aria-label="عداد التكرار">${ar(0)} / ${ar(d.c)}</button>` : ''}
                  <button class="btn sm wa-btn" type="button" data-wa="${i}">${ic('chat')} واتساب</button>
                  <button class="btn sm ghost" type="button" data-copy="${i}" aria-label="نسخ">${ic('copy')}</button>
                </div>
              </div>
            </article>`).join('')}
        </div>
      </section>`;
    const textOf = (d) => `${d.h ? d.h + '\n\n' : ''}${d.t}${d.c && d.c > 1 ? `\n(${d.c} مرات)` : ''}\n[${d.r}]` + signature();
    app.querySelectorAll('[data-wa]').forEach((b) => b.addEventListener('click', () => shareWhatsApp(textOf(sec.items[b.dataset.wa]))));
    app.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copyText(textOf(sec.items[b.dataset.copy]))));
    app.querySelectorAll('[data-count]').forEach((b) => b.addEventListener('click', () => {
      const i = b.dataset.count, max = sec.items[i].c;
      counts[i] = Math.min(max, (counts[i] || 0) + 1);
      b.textContent = `${ar(counts[i])} / ${ar(max)}`;
      if (counts[i] === max) { b.classList.add('done'); navigator.vibrate?.(30); }
    }));
  }

  /* ================= Install & share ================= */
  const installBtn = $('#installBtn');
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (!isStandalone()) installBtn.hidden = false;
  });
  window.addEventListener('appinstalled', () => { installBtn.hidden = true; deferredPrompt = null; toast('تم تثبيت التطبيق'); });
  if (isIOS && !isStandalone()) installBtn.hidden = false;
  installBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') installBtn.hidden = true;
      deferredPrompt = null;
    } else if (isIOS) {
      openSheet(`
        <div class="sheet-head"><h2 id="sheetTitle">تثبيت التطبيق على الآيفون</h2><button class="close-btn" type="button" data-close aria-label="إغلاق">${ic('x')}</button></div>
        <p class="tafsir">١. اضغط زر المشاركة في متصفح Safari أسفل الشاشة.<br>٢. اختر «إضافة إلى الشاشة الرئيسية».<br>٣. اضغط «إضافة».</p>`);
    }
  });

  $('#shareAppBtn').addEventListener('click', async () => {
    const data = { title: 'آفاق السيرة', text: 'تطبيق آفاق السيرة: المصحف والتفسير، تلاوات كبار القراء، الإذاعة، مواقيت الصلاة والقبلة، والأذكار.', url: APP_URL };
    if (navigator.share) {
      try { await navigator.share(data); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    shareWhatsApp(`${data.text}\n${data.url}`);
  });

  /* ================= Boot ================= */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
  paintPlayer();
  route();
})();
