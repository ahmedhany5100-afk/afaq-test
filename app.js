(() => {
  'use strict';

  /* ================= Central Config ================= */
  const APP_URL = 'https://afaq-alsirah.vercel.app';
  const APP_HOST = APP_URL.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const DEV_NAME = 'Ahmed Abohany';
  const DEV_WA_PHONE = '201017197034';
  const DEV_WA_MSG = 'السلام عليكم ورحمة الله وبركاته، جزاك الله خيراً على تطبيق آفاق السيرة (صدقة جارية)، عندي ملاحظة أو اقتراح بسيط:';

  /* ================= Helpers (English 0-9 Digits Everywhere) ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app');
  const audio = $('#audio');
  const sfxAudio = $('#sfxAudio');
  const en = (n) => Number(n).toLocaleString('en-US');
  const pad2 = (n) => String(n).padStart(2, '0');
  const pad3 = (n) => String(n).padStart(3, '0');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('afaq:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('afaq:' + k, JSON.stringify(v)); } catch {} }
  };
  const fmtMMSS = (sec) => {
    const s = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return h ? `${h}:${pad2(m)}:${pad2(r)}` : `${m}:${pad2(r)}`;
  };

  /* ================= Subtle Web Audio Sounds (Tasbih Bead Click + Qibla Chime) ================= */
  let audioCtx = null;
  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  function playBeadClick() {
    const ctx = getCtx(); if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.045);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.055);
  }
  function playQiblaChime() {
    const ctx = getCtx(); if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.45);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now + i * 0.09); osc.stop(now + i * 0.09 + 0.48);
    });
  }

  /* ================= Theme Toggle (Cream Default <-> Emerald) ================= */
  const ICON = {
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36z"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    tasbih: '<circle cx="12" cy="5" r="2.2"/><circle cx="17.5" cy="8" r="2.2"/><circle cx="17.5" cy="14" r="2.2"/><circle cx="12" cy="17" r="2.2"/><circle cx="6.5" cy="14" r="2.2"/><circle cx="6.5" cy="8" r="2.2"/><path d="M12 19.2V22"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3" fill="currentColor" stroke="none" transform="matrix(-1 0 0 1 26 0)"/>',
    pause: '<rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>',
    prev: '<polygon points="5 4 15 12 5 20 5 4" fill="currentColor" stroke="none"/><line x1="19" x2="19" y1="5" y2="19"/>',
    next: '<polygon points="19 20 9 12 19 4 19 20" fill="currentColor" stroke="none"/><line x1="5" x2="5" y1="19" y2="5"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    loader: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    wa: '<path d="M20.5 3.5A11.8 11.8 0 0 0 12 0C5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6A12 12 0 0 0 12 24c6.6 0 12-5.4 12-12 0-3.2-1.2-6.2-3.5-8.5zM12 22c-1.8 0-3.6-.5-5.1-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A10 10 0 1 1 12 22zm5.5-7.4c-.3-.2-1.8-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-1 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" fill="currentColor" stroke="none"/>'
  };
  const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

  const themeBtn = $('#themeBtn');
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    store.set('theme', t);
    themeBtn.innerHTML = `${ic(t === 'emerald' ? 'sun' : 'moon')}<span>${t === 'emerald' ? 'كريمي' : 'زمردي'}</span>`;
  }
  applyTheme(store.get('theme', 'cream'));
  themeBtn.onclick = () => applyTheme(document.documentElement.getAttribute('data-theme') === 'emerald' ? 'cream' : 'emerald');

  /* ================= In-App Notifications Only ================= */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
  }
  const inappAlert = $('#inappAlert');
  function showInAppAlert(title, text, audioFile) {
    $('#inappTitle').textContent = title;
    $('#inappText').textContent = text;
    inappAlert.hidden = false;
    if (audioFile) {
      try {
        if (!audio.paused) audio.pause();
        sfxAudio.pause();
        sfxAudio.src = audioFile;
        sfxAudio.currentTime = 0;
        sfxAudio.play().catch(() => {});
      } catch {}
    }
  }
  function stopInAppAlert() {
    inappAlert.hidden = true;
    try { sfxAudio.pause(); sfxAudio.currentTime = 0; } catch {}
  }
  $('#inappStop').onclick = stopInAppAlert;
  sfxAudio.addEventListener('ended', () => { inappAlert.hidden = true; });

  function shareWhatsAppText(text) {
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }

  /* ================= Canvas Card PNG Share (Matching Cream / Emerald Identity) ================= */
  function loadLogoImg() {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = './icon.png';
    });
  }
  function wrapArabicLines(ctx, text, maxWidth) {
    const words = String(text || '').replace(/\n+/g, ' \n ').split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      if (w === '\n') { if (line.trim()) lines.push(line.trim()); line = ''; continue; }
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line.trim()); line = w; }
      else line = test;
    }
    if (line.trim()) lines.push(line.trim());
    return lines;
  }

  async function renderCardPng({ kind = 'default', badge = '', title = '', body = '', extraLabel = '', extraBody = '', recipient = '', tier = 'gold', filename = 'afaq-card.png' }) {
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch {} }
    const W = 1080, H = kind === 'gift' ? 1350 : 1280;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.direction = 'rtl'; ctx.textAlign = 'center';

    const bg = ctx.createRadialGradient(W / 2, H * 0.28, 60, W / 2, H / 2, H * 0.72);
    bg.addColorStop(0, '#0d5945'); bg.addColorStop(0.62, '#06362a'); bg.addColorStop(1, '#031c15');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#e0b84c'; ctx.lineWidth = 8; ctx.strokeRect(38, 38, W - 76, H - 76);
    ctx.lineWidth = 2.5; ctx.strokeRect(56, 56, W - 112, H - 112);

    const logo = await loadLogoImg();
    ctx.save();
    ctx.beginPath(); ctx.arc(W / 2, 165, 74, 0, Math.PI * 2);
    ctx.fillStyle = '#06362a'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#e0b84c'; ctx.stroke();
    ctx.clip();
    if (logo) ctx.drawImage(logo, W / 2 - 74, 165 - 74, 148, 148);
    ctx.restore();

    if (kind === 'gift') {
      ctx.fillStyle = '#e9c761'; ctx.font = '700 66px Amiri, serif'; ctx.fillText('آفاق السيرة', W / 2, 330);
      ctx.font = '700 40px Cairo, sans-serif'; ctx.fillText('إهداء محبة في الله', W / 2, 405);
      ctx.strokeStyle = 'rgba(224,184,76,0.75)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(220, 455); ctx.lineTo(W - 220, 455); ctx.stroke();

      ctx.fillStyle = '#f9dfa0'; ctx.font = '700 58px Amiri, serif';
      let y = 560;
      for (const ln of wrapArabicLines(ctx, recipient ? `إلى: ${recipient}` : 'إلى من أحببت له الخير', W - 180).slice(0, 3)) {
        ctx.fillText(ln, W / 2, y); y += 84;
      }
      ctx.fillStyle = '#fbf3de'; ctx.font = '600 38px Cairo, sans-serif';
      let my = Math.max(y + 70, 760);
      for (const ln of wrapArabicLines(ctx, '«أحببت لك الخير فشاركتك تطبيق آفاق السيرة — نسألكم الدعاء بظهر الغيب.»', W - 200)) {
        ctx.fillText(ln, W / 2, my); my += 64;
      }
    } else if (kind === 'achievement') {
      const col = tier === 'bronze' ? '#e3a273' : tier === 'emerald' ? '#58e2b2' : '#f4d36e';
      ctx.fillStyle = col; ctx.font = '700 44px Cairo, sans-serif'; ctx.fillText('كارت الإنجاز • آفاق السيرة', W / 2, 330);
      ctx.font = '800 156px Cairo, sans-serif'; ctx.fillText(body, W / 2, 590);
      ctx.fillStyle = '#fbf3de'; ctx.font = '700 46px Cairo, sans-serif'; ctx.fillText(badge, W / 2, 690);
      if (extraBody) { ctx.font = '600 34px Cairo, sans-serif'; ctx.fillText(extraBody, W / 2, 790); }
    } else {
      ctx.fillStyle = '#e9c761'; ctx.font = '700 42px Cairo, sans-serif'; ctx.fillText('تطبيق آفاق السيرة', W / 2, 305);
      if (badge) { ctx.font = '700 32px Cairo, sans-serif'; ctx.fillText(badge, W / 2, 365); }
      let y = badge ? 450 : 410;
      const sz = body.length > 260 ? 36 : body.length > 140 ? 44 : body.length > 70 ? 52 : 62;
      ctx.fillStyle = '#fbf3de'; ctx.font = `700 ${sz}px Amiri Quran, Amiri, serif`;
      for (const ln of wrapArabicLines(ctx, body, W - 180).slice(0, 9)) {
        ctx.fillText(ln, W / 2, y); y += Math.round(sz * 1.62);
      }
      if (extraBody) {
        y += 18; ctx.strokeStyle = 'rgba(224,184,76,0.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(260, y); ctx.lineTo(W - 260, y); ctx.stroke(); y += 46;
        if (extraLabel) { ctx.fillStyle = '#e9c761'; ctx.font = '700 30px Cairo, sans-serif'; ctx.fillText(extraLabel, W / 2, y); y += 46; }
        ctx.fillStyle = '#fbf3de'; ctx.font = '600 30px Cairo, sans-serif';
        for (const ln of wrapArabicLines(ctx, extraBody, W - 180).slice(0, 5)) { ctx.fillText(ln, W / 2, y); y += 46; }
      } else if (title) {
        ctx.fillStyle = '#e9c761'; ctx.font = '600 32px Cairo, sans-serif'; ctx.fillText(title, W / 2, Math.min(y + 40, H - 255));
      }
    }

    const pW = W - 180, pH = 148, pX = 90, pY = H - 216;
    const pl = ctx.createLinearGradient(pX, pY, pX + pW, pY + pH);
    pl.addColorStop(0, '#f3d474'); pl.addColorStop(0.5, '#d5a437'); pl.addColorStop(1, '#ecc860');
    ctx.fillStyle = pl;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(pX, pY, pW, pH, 22); else ctx.rect(pX, pY, pW, pH); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff0b8'; ctx.stroke();
    ctx.fillStyle = '#122820';
    ctx.font = '800 36px Cairo, sans-serif'; ctx.fillText('✦ تطبيق آفاق السيرة ✦', W / 2, pY + 54);
    ctx.font = '700 30px Cairo, sans-serif'; ctx.fillText('صدقة جارية', W / 2, pY + 98);
    ctx.font = '700 24px Cairo, sans-serif'; ctx.fillText(APP_HOST, W / 2, pY + 132);

    return new Promise((resolve) => canvas.toBlob((blob) => resolve({ blob, filename }), 'image/png', 0.95));
  }

  async function shareCardAsImage(opts, shortFallback) {
    toast('جارٍ تجهيز صورة الكارت…');
    try {
      const { blob, filename } = await renderCardPng(opts);
      if (!blob) throw new Error('blob');
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast('تم حفظ صورة الكارت — أرسلها في واتساب');
      shareWhatsAppText(shortFallback || `صدقة جارية • ${APP_URL}`);
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      shareWhatsAppText(shortFallback || `صدقة جارية • ${APP_URL}`);
    }
  }

  /* ================= Data & Reciters (One Card Per Reciter) ================= */
  const SURAHS = window.SURAHS;
  const surahName = (n) => SURAHS[n - 1][1];

  const RECITERS = [
    { id: 'sayed', n: 'السيد سعيد', st: 'تلاوات مختارة', map: window.SAYED_MAP },
    { id: 'hassan', n: 'حسن صالح', st: 'مرتل', s: 'https://cdn.mp3quran.net/audio/hassan-saleh/r1/' },
    { id: 'shahat', n: 'محمود الشحات أنور', st: 'تلاوات مختارة', map: window.SHAHAT_MAP },
    {
      id: 'basit', n: 'عبد الباسط عبد الصمد', st: 'مجود · مرتل',
      styles: [
        { k: 'murattal', label: 'مرتل', s: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/' },
        { k: 'mujawwad', label: 'مجود', s: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r1/' }
      ]
    },
    {
      id: 'husary', n: 'محمود خليل الحصري', st: 'مرتل · مجود',
      styles: [
        { k: 'murattal', label: 'مرتل', s: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/' },
        { k: 'mujawwad', label: 'مجود', s: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r2/' }
      ]
    },
    {
      id: 'minshawi', n: 'محمد صديق المنشاوي', st: 'مجود · مرتل',
      styles: [
        { k: 'mujawwad', label: 'مجود', s: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r2/' },
        { k: 'murattal', label: 'مرتل', s: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/' }
      ]
    },
    { id: 'maher', n: 'ماهر المعيقلي', st: 'مرتل', s: 'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/' },
    { id: 'afasy', n: 'مشاري العفاسي', st: 'مرتل', s: 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/' },
    { id: 'yasser', n: 'ياسر الدوسري', st: 'مرتل', s: 'https://cdn.mp3quran.net/audio/yasser-dosari/r1/' },
    { id: 'qatami', n: 'ناصر القطامي', st: 'مرتل', s: 'https://cdn.mp3quran.net/audio/nasser-qatami/r1/' },
    { id: 'ajmi', n: 'أحمد العجمي', st: 'مرتل', s: 'https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/' },
    { id: 'islam', n: 'إسلام صبحي', st: 'مرتل', s: 'https://cdn.mp3quran.net/audio/islam-sobhi/r1/' },
    { id: 'mustafa', n: 'مصطفى إسماعيل', st: 'مجود', s: 'https://cdn.mp3quran.net/audio/mustafa-ismail/r1/' },
    { id: 'tablawi', n: 'محمد الطبلاوي', st: 'مجود', s: 'https://cdn.mp3quran.net/audio/muhammad-tablawi/r2/' },
    { id: 'banna', n: 'محمود علي البنا', st: 'مجود', s: 'https://cdn.mp3quran.net/audio/mahmoud-banna/r2/' },
    { id: 'sudais', n: 'عبد الرحمن السديس', st: 'مرتل', s: 'https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/' },
    { id: 'shuraim', n: 'سعود الشريم', st: 'مرتل', s: 'https://cdn.mp3quran.net/audio/saud-shuraim/r1/' },
    { id: 'ghamdi', n: 'سعد الغامدي', st: 'مرتل', s: 'https://cdn.mp3quran.net/audio/saad-ghamdi/r1/' },
    { id: 'fares', n: 'فارس عباد', st: 'مرتل', s: 'https://cdn.mp3quran.net/audio/fares-abbad/r1/' },
    { id: 'shatri', n: 'أبو بكر الشاطري', st: 'مرتل', s: 'https://cdn.mp3quran.net/audio/abubakr-shatri/r1/' }
  ];
  const reciter = (id) => RECITERS.find((r) => r.id === id) || RECITERS[0];
  const reciterStyleKey = (r) => (r.styles ? store.get('rstyle:' + r.id, r.styles[0].k) : '');
  const reciterBase = (r) => (!r.styles ? r.s || '' : (r.styles.find((x) => x.k === reciterStyleKey(r)) || r.styles[0]).s);
  const hasSurah = (r, n) => (r.map ? !!r.map[n] : true);
  const surahUrl = (r, n) => (r.map ? r.map[n] : reciterBase(r) + pad3(n) + '.mp3');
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

  /* ================= Tabs & Routing ================= */
  const TABS = [
    { r: '', n: 'الرئيسية', i: 'home' },
    { r: 'quran', n: 'المصحف', i: 'book' },
    { r: 'adhkar', n: 'الأذكار', i: 'heart' },
    { r: 'tasbih', n: 'السبحة', i: 'tasbih' },
    { r: 'gift', n: 'الإهداء', i: 'gift' }
  ];
  $('#tabs').innerHTML = TABS.map((t) => `<a class="tab" href="#/${t.r}" data-tab="${t.r}">${ic(t.i)}<span>${t.n}</span></a>`).join('');

  let cleanup = null;
  function route() {
    document.body.classList.remove('mushaf-focus');
    document.querySelector('.mushaf-drawer-backdrop')?.remove();
    document.querySelector('.mushaf-drawer')?.remove();
    if (cleanup) { cleanup(); cleanup = null; }
    const [view, arg, arg2] = location.hash.replace(/^#\/?/, '').split('/');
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
    else if (view === 'tasbih') renderTasbih();
    else if (view === 'khatmah') renderKhatmah();
    else if (view === 'gift') renderGift();
    else renderHome();
  }
  window.addEventListener('hashchange', () => { if (sheet.open) closeSheet(); route(); });

  /* ================= Prayer Data & Hourly Auto Salawat ================= */
  const PRAYERS_5 = [
    ['Fajr', 'الفجر', '🌙'], ['Dhuhr', 'الظهر', '☀'], ['Asr', 'العصر', '☀'],
    ['Maghrib', 'المغرب', '🌙'], ['Isha', 'العشاء', '🌙']
  ];
  const govById = (id) => window.GOVS.find((g) => g.id === id) || window.GOVS[0];
  const currentGov = () => govById(store.get('gov', 'helwan'));
  let lastTimings = null;

  async function getTimings(gov) {
    const d = new Date();
    const key = `${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}`;
    const cacheKey = `pt:${gov.id}:${key}`;
    const cached = store.get(cacheKey);
    if (cached) { lastTimings = cached; return cached; }
    const res = await fetch(`https://api.aladhan.com/v1/timings/${key}?latitude=${gov.lat}&longitude=${gov.lng}&method=5`);
    if (!res.ok) throw new Error('timings');
    const j = await res.json();
    const out = { t: j.data.timings, hijri: `${en(j.data.date.hijri.day)} ${j.data.date.hijri.month.ar} ${j.data.date.hijri.year} هـ` };
    store.set(cacheKey, out); store.set('pt:last', out);
    lastTimings = out; return out;
  }
  const toDate = (hhmm, addDay = 0) => {
    const [h, m] = hhmm.split(' ')[0].split(':').map(Number);
    const d = new Date(); d.setHours(h, m, 0, 0); d.setDate(d.getDate() + addDay); return d;
  };
  const fmt24 = (hhmm) => hhmm.split(' ')[0];
  function nextPrayer(t) {
    const now = new Date();
    for (const [k, n] of PRAYERS_5) {
      const d = toDate(t[k]);
      if (d > now) return { k, n, d };
    }
    return { k: 'Fajr', n: 'الفجر', d: toDate(t.Fajr, 1) };
  }
  const countdown = (d) => {
    let s = Math.max(0, Math.floor((d - new Date()) / 1000));
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    return [h, m, s].map(pad2).join(':');
  };
  const gregorian = () => {
    const d = new Date();
    const wd = d.toLocaleDateString('ar-EG', { weekday: 'long' });
    const mo = d.toLocaleDateString('ar-EG', { month: 'long' });
    return `${wd} ${d.getDate()} ${mo} ${d.getFullYear()}`;
  };

  let salawatTimer = null;
  let lastAdhanKey = '';
  function scheduleSalawat() {
    if (salawatTimer) { clearInterval(salawatTimer); salawatTimer = null; }
    if (!store.get('salawatOn', false)) return;
    // Fixed automatic every 1 hour (60 minutes)
    salawatTimer = setInterval(() => {
      showInAppAlert('صلِّ على النبي ﷺ', 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', './salawat.mp3');
    }, 60 * 60 * 1000);
  }
  function checkAdhanTick() {
    if (!store.get('adhanOn', false) || !lastTimings) return;
    const now = new Date();
    const hhmm = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    const dkey = `${now.getDate()}-${now.getMonth() + 1}-${hhmm}`;
    if (lastAdhanKey === dkey) return;
    for (const [k, n] of PRAYERS_5) {
      if (lastTimings.t[k] && lastTimings.t[k].slice(0, 5) === hhmm) {
        lastAdhanKey = dkey;
        showInAppAlert(`حان وقت صلاة ${n}`, `${currentGov().n} — حيَّ على الصلاة`, k === 'Fajr' ? './adhan-fajr.mp3' : './adhan.mp3');
        break;
      }
    }
  }
  setInterval(checkAdhanTick, 15000);


  /* ================= v11 Helpers: Avatars, Bookmarks, Juz ================= */
  const AV_PALETTES = [
    ['#06362a', '#0f5c47', '#e6be58'],
    ['#103c32', '#1b6b56', '#d8ad45'],
    ['#0b2e26', '#165242', '#ecc86a'],
    ['#183a30', '#235e4d', '#cfa037'],
    ['#0e352b', '#195848', '#e2b950'],
    ['#15332b', '#205044', '#d4a63c']
  ];
  function reciterInitials(name) {
    const clean = name.replace(/^(الشيخ|د\.|دكتور)\s+/, '').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return parts[0][0] + ' ' + parts[parts.length - 1][0];
    return clean.slice(0, 2);
  }
  function reciterAvatar(r, size = 56) {
    const idx = Math.max(0, RECITERS.findIndex((x) => x.id === r.id));
    const [c1, c2, g] = AV_PALETTES[idx % AV_PALETTES.length];
    const ini = esc(reciterInitials(r.n));
    const svg = `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">
      <defs>
        <linearGradient id="av-${esc(r.id)}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c1}"/>
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#av-${esc(r.id)})" stroke="${g}" stroke-width="2.2"/>
      <circle cx="32" cy="32" r="24" fill="none" stroke="${g}" stroke-width="0.9" stroke-opacity="0.45" stroke-dasharray="2.5 2.5"/>
      <path d="M32 6 L34.2 10 L32 14 L29.8 10 Z M32 50 L34.2 54 L32 58 L29.8 54 Z" fill="${g}" opacity="0.85"/>
      <text x="32" y="38" text-anchor="middle" fill="#fbf3de" font-family="Amiri, Cairo, serif" font-size="18" font-weight="700">${ini}</text>
    </svg>`;
    if (r.img) {
      return `<span class="rec-av" style="width:${size}px;height:${size}px"><img src="${esc(r.img)}" alt="${esc(r.n)}" loading="lazy" onerror="this.remove();this.parentNode.classList.add('fallback')" />${svg}</span>`;
    }
    return `<span class="rec-av" style="width:${size}px;height:${size}px">${svg}</span>`;
  }

  const JUZ_STARTS = [
    [1,1,1],[2,2,142],[3,2,253],[4,3,93],[5,4,24],[6,4,148],[7,5,82],[8,6,111],[9,7,88],[10,8,41],
    [11,9,93],[12,11,6],[13,12,53],[14,15,1],[15,17,1],[16,18,75],[17,21,1],[18,23,1],[19,25,21],[20,27,56],
    [21,29,46],[22,33,31],[23,36,28],[24,39,32],[25,41,47],[26,46,1],[27,51,31],[28,58,1],[29,67,1],[30,78,1]
  ];
  function getBookmarks() {
    const arr = store.get('bookmarks');
    if (Array.isArray(arr)) return arr;
    const old = store.get('bookmark');
    return old && old.s ? [old] : [];
  }
  function saveBookmarkItem(item) {
    const list = getBookmarks().filter((x) => !(x.s === item.s && x.a === item.a));
    list.unshift(item);
    const trimmed = list.slice(0, 15);
    store.set('bookmarks', trimmed);
    store.set('bookmark', item);
    return trimmed;
  }
  function removeBookmarkItem(s, a) {
    const list = getBookmarks().filter((x) => !(x.s === s && x.a === a));
    store.set('bookmarks', list);
    store.set('bookmark', list[0] || null);
    return list;
  }
  function getDailyWird() {
    const plan = store.get('khatmah', { days: 30, doneDays: 0 });
    const perDay = Math.ceil(604 / plan.days);
    const start = Math.min(604, plan.doneDays * perDay + 1);
    const end = Math.min(604, (plan.doneDays + 1) * perDay);
    const pct = Math.min(100, Math.round((plan.doneDays / plan.days) * 100));
    return { plan, perDay, start, end, pct };
  }
  function approxSurahFromPage(page) {
    // Simple approximation for opening surah on daily wird button
    const marks = [[1,1],[2,2],[50,3],[77,4],[106,5],[128,6],[151,7],[177,8],[187,9],[208,10],[221,11],[235,12],[249,13],[255,14],[262,15],[267,16],[282,17],[293,18],[305,19],[312,20],[322,21],[332,22],[342,23],[350,24],[359,25],[367,26],[377,27],[385,28],[396,29],[404,30],[411,31],[415,32],[418,33],[428,34],[434,35],[440,36],[446,37],[453,38],[458,39],[467,40],[477,41],[483,42],[489,43],[496,44],[499,45],[502,46],[507,47],[511,48],[515,49],[518,50],[520,51],[523,52],[526,53],[528,54],[531,55],[534,56],[537,57],[542,58],[545,59],[549,60],[551,61],[553,62],[554,63],[556,64],[558,65],[560,66],[562,67],[564,68],[566,69],[568,70],[570,71],[572,72],[574,73],[575,74],[577,75],[578,76],[580,77],[582,78],[583,79],[585,80],[586,81],[587,82],[587,83],[589,84],[590,85],[591,86],[591,87],[592,88],[593,89],[594,90],[595,91],[595,92],[596,93],[596,94],[597,95],[597,96],[598,97],[598,98],[599,99],[599,100],[600,101],[600,102],[601,103],[601,104],[601,105],[602,106],[602,107],[602,108],[603,109],[603,110],[603,111],[604,112]];
    let s = 1;
    for (const [p, sn] of marks) { if (page >= p) s = sn; else break; }
    return s;
  }

  /* ================= Home ================= */
  function renderHome() {
    const bm = store.get('bookmark');
    const lp = store.get('lastPlay');
    const v = VERSES[Math.floor(Date.now() / 864e5) % VERSES.length];
    const gov = currentGov();
    const isFriday = new Date().getDay() === 5;
    const wird = getDailyWird();
    const wirdSurah = approxSurahFromPage(wird.start);

    app.innerHTML = `
      <section class="view" aria-label="الرئيسية">
        <div class="hero">
          <div class="hero-top">
            <div><small>الصلاة القادمة</small><div class="next-name" id="hNext">—</div></div>
            <div class="hero-dates"><div>${gregorian()}</div><div id="hHijri"></div></div>
          </div>
          <div class="countdown" id="hCount">--:--:--</div>
          <a class="loc" href="#/prayer">${ic('pin')}<span>${esc(gov.n)} · المواقيت والقبلة والأذان</span></a>
        </div>

        <div class="card wird-card">
          <div class="wird-head">
            <div>
              <span class="wird-badge">الورد اليومي</span>
              <h3>من صفحة ${wird.start} إلى صفحة ${wird.end}</h3>
              <p>خطة ${wird.plan.days} يوم · ${wird.perDay} صفحة يومياً</p>
            </div>
            <span class="wird-pct en-num">${wird.pct}%</span>
          </div>
          <div class="wird-bar" aria-hidden="true"><i style="width:${wird.pct}%"></i></div>
          <div class="btn-grid-2" style="margin-top:10px">
            <a class="btn gold sm" href="#/quran/${wirdSurah}">${ic('book')} ابدأ القراءة</a>
            <a class="btn ghost sm" href="#/khatmah">${ic('target')} إدارة الختمة</a>
          </div>
        </div>

        ${isFriday ? `
        <a class="kahf-banner" href="#/quran/18">
          <span class="ic">${ic('book')}</span>
          <div><strong>جمعة مباركة — سورة الكهف</strong><span>نورٌ ما بين الجمعتين · اضغط للقراءة</span></div>
          ${ic('left')}
        </a>` : ''}

        ${bm ? `
        <a class="card resume" href="#/quran/${bm.s}/${bm.a}">
          <span class="ic">${ic('bookmark')}</span>
          <div><strong>أكمل القراءة</strong><span>سورة ${surahName(bm.s)} — الآية ${en(bm.a)}${bm.p ? ` · صفحة ${en(bm.p)}` : ''}</span></div>
          ${ic('left')}
        </a>` : ''}

        ${lp && lp.s ? `
        <button class="card resume" id="resumeListen" type="button" style="width:100%;text-align:right">
          <span class="ic">${ic('headphones')}</span>
          <div><strong>متابعة الاستماع</strong><span>سورة ${surahName(lp.s)} · ${esc(reciter(lp.r).n)}${lp.t > 3 ? ` · ${fmtMMSS(lp.t)}` : ''}</span></div>
          ${ic('play')}
        </button>` : ''}

        <div class="shortcuts">
          <a class="shortcut" href="#/quran"><span class="ic">${ic('book')}</span><strong>المصحف</strong><span>ملئ الصفحة وتفسير</span></a>
          <a class="shortcut" href="#/listen"><span class="ic">${ic('headphones')}</span><strong>القراء</strong><span>صور وتلاوات مختارة</span></a>
          <a class="shortcut" href="#/prayer"><span class="ic">${ic('compass')}</span><strong>الصلاة والقبلة</strong><span>الأذان والصلاة على النبي</span></a>
          <a class="shortcut" href="#/adhkar"><span class="ic">${ic('heart')}</span><strong>الأذكار</strong><span>صباح ومساء ومشاركة</span></a>
        </div>

        <div class="card verse-of-day">
          <img class="emblem" src="./icon.png" alt="آفاق السيرة" />
          <small>آية اليوم</small>
          <p>﴿${v[0]}﴾</p>
          <small>${v[1]}</small>
          <div class="btn-row" style="justify-content:center">
            <button class="btn sm wa-btn" id="vShare" type="button">${ic('wa')} مشاركة كصورة</button>
          </div>
          <div class="card-footer">صدقة جارية • تطبيق آفاق السيرة</div>
        </div>
      </section>`;

    $('#vShare').onclick = () => shareCardAsImage({ badge: 'آية اليوم', body: `﴿${v[0]}﴾`, title: v[1], filename: 'afaq-verse.png' });
    $('#resumeListen')?.addEventListener('click', () => playSurah(lp.s, lp.r, lp.t || 0));

    let timer;
    const paint = (data) => {
      $('#hHijri') && ($('#hHijri').textContent = data.hijri);
      const tick = () => {
        const np = nextPrayer(data.t);
        const a = $('#hNext'), b = $('#hCount');
        if (!a) return;
        a.textContent = np.n; b.textContent = countdown(np.d);
      };
      tick(); timer = setInterval(tick, 1000);
    };
    getTimings(gov).then(paint).catch(() => { const l = store.get('pt:last'); if (l) paint(l); });
    cleanup = () => clearInterval(timer);
  }

  /* ================= Quran Index & Bulletproof Cream Uthmani Mushaf ================= */
  function renderIndex() {
    const bm = store.get('bookmark');
    app.innerHTML = `
      <section class="view" aria-label="فهرس السور">
        <div class="section-title"><h2>فهرس السور</h2><span class="en-num">114 سورة</span></div>
        ${bm ? `<a class="card resume" href="#/quran/${bm.s}/${bm.a}"><span class="ic">${ic('bookmark')}</span><div><strong>علامة التوقف المحفوظة</strong><span>سورة ${surahName(bm.s)} — الآية ${en(bm.a)}${bm.p ? ` · صفحة ${en(bm.p)}` : ''}</span></div>${ic('left')}</a>` : ''}
        <div class="search-wrap">
          ${ic('search')}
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
          <span class="num">${s[0]}</span>
          <span class="meta"><span class="name">سورة ${s[1]}</span><br><span class="sub">${s[3]} · ${s[2]} آية</span></span>
          ${bm && bm.s === s[0] ? `<span class="mark">${ic('bookmark')}</span>` : ''}
        </a>`).join('') : '<p class="loading">لا توجد نتائج</p>';
    };
    draw();
    $('#sq').addEventListener('input', (e) => draw(e.target.value));
  }

  const surahCache = new Map();
  const BISM = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  // Bulletproof Basmalah stripper regardless of Unicode diacritics/alef-wasla
  function stripLeadingBasmalah(text) {
    let clean = text.replace(/^\uFEFF/, '').trim();
    const stripDiac = (s) => s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').replace(/[ٱأإآ]/g, 'ا');
    if (stripDiac(clean).startsWith('بسم الله الرحمن الرحيم')) {
      // Advance index until we pass 4 Arabic words
      const words = clean.split(/\s+/);
      if (words.length > 4) return words.slice(4).join(' ').trim();
      return '';
    }
    return clean;
  }

  async function loadSurah(n) {
    if (surahCache.has(n)) return surahCache.get(n);
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,ar.muyassar`);
    if (!res.ok) throw new Error('surah');
    const j = await res.json();
    const [q, t] = j.data;
    const ayahs = q.ayahs.map((a, i) => {
      let text = a.text.replace(/^\uFEFF/, '').trim();
      if (n !== 1 && i === 0) text = stripLeadingBasmalah(text);
      return { n: a.numberInSurah, text, page: a.page, juz: a.juz, tafsir: t.ayahs[i].text };
    });
    surahCache.set(n, ayahs);
    return ayahs;
  }

  async function renderReader(n, focusAyah) {
    if (!(n >= 1 && n <= 114)) { location.hash = '#/quran'; return; }
    const s = SURAHS[n - 1];
    store.set('lastSurah', n);
    document.body.classList.add('mushaf-focus');
    const isNight = store.get('mushafTheme', 'cream') === 'night';
    const bms = getBookmarks();
    const wird = getDailyWird();

    app.innerHTML = `
      <section class="mushaf-full${isNight ? ' mushaf-night' : ''}" id="mushafFull" aria-label="سورة ${s[1]}">
        <div class="mushaf-topbar">
          <button class="m-top-btn" id="mMenuBtn" type="button" aria-label="القائمة الجانبية">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          </button>
          <div class="m-top-title">
            <strong>سورة ${s[1]}</strong>
            <small id="mPageMeta">${s[3]} · ${s[2]} آية</small>
          </div>
          <a class="m-top-btn" href="#/" aria-label="الرئيسية">${ic('right')}</a>
        </div>

        <div class="mushaf-frame">
          <div class="surah-banner">سورة ${s[1]}<small>${s[3]} · ${s[2]} آية</small></div>
          ${n !== 1 && n !== 9 ? `<p class="bismillah">${BISM}</p>` : ''}
          <div class="mushaf" id="mushaf"><div class="loading"><div class="spinner"></div>جارٍ تحميل السورة…</div></div>
          <p class="mushaf-hint">اضغط على أي آية لعرض التفسير الميسر · حفظ علامة · مشاركة كصورة</p>
          <div class="reader-nav">
            ${n > 1 ? `<a class="btn ghost sm" href="#/quran/${n - 1}">${ic('right')} سورة ${surahName(n - 1)}</a>` : '<span></span>'}
            ${n < 114 ? `<a class="btn ghost sm" href="#/quran/${n + 1}">سورة ${surahName(n + 1)} ${ic('left')}</a>` : '<span></span>'}
          </div>
        </div>
      </section>`;

    // Create slide-out Emerald/Gold Side Drawer on body
    const backdrop = document.createElement('div');
    backdrop.className = 'mushaf-drawer-backdrop';
    backdrop.hidden = true;
    const drawer = document.createElement('aside');
    drawer.className = 'mushaf-drawer';
    drawer.setAttribute('aria-label', 'القائمة الجانبية للمصحف');
    drawer.hidden = true;
    drawer.innerHTML = `
      <div class="drawer-head">
        <div>
          <strong>آفاق السيرة</strong>
          <small>القائمة الجانبية</small>
        </div>
        <button class="drawer-close" id="dClose" type="button" aria-label="إغلاق">${ic('x')}</button>
      </div>
      <div class="drawer-body">
        <button class="drawer-row" type="button" data-dsec="surahs">${ic('book')}<span>فهرس السور</span><small class="en-num">114</small></button>
        <div class="drawer-sublist" id="dSubSurahs" hidden>
          <input class="drawer-search" id="dSurahQ" type="search" placeholder="ابحث عن سورة..." autocomplete="off" />
          <div id="dSurahItems"></div>
        </div>

        <button class="drawer-row" type="button" data-dsec="juz">${ic('target')}<span>الأجزاء</span><small class="en-num">30</small></button>
        <div class="drawer-sublist" id="dSubJuz" hidden>
          <div class="drawer-juz-grid">
            ${JUZ_STARTS.map(([jz, sn, ay]) => `<button type="button" data-juz-s="${sn}" data-juz-a="${ay}">ج ${jz}</button>`).join('')}
          </div>
        </div>

        <button class="drawer-row" type="button" data-dsec="bms">${ic('bookmark')}<span>العلامات المرجعية</span><small class="drawer-badge en-num" id="dBmCount">${bms.length}</small></button>
        <div class="drawer-sublist" id="dSubBms" hidden><div id="dBmItems"></div></div>

        <a class="drawer-row" href="#/khatmah" id="dKhatmah">${ic('star')}<span>الورد اليومي</span><small class="en-num">${wird.start}-${wird.end}</small></a>

        <div class="drawer-row no-hover">
          ${ic('font') || ic('book')}
          <span>حجم الخط</span>
          <div class="d-size-btns">
            <button type="button" id="dfMinus">A-</button>
            <button type="button" id="dfPlus">A+</button>
          </div>
        </div>

        <button class="drawer-row" type="button" id="dListenSurah">${ic('headphones')}<span>الاستماع للسورة</span></button>
        <button class="drawer-row" type="button" id="dTafsirTip">${ic('book')}<span>التفسير الميسر</span></button>
        <button class="drawer-row" type="button" id="dToggleNight">${ic('moon') || ic('star')}<span>لون الصفحة (${isNight ? 'ليلي' : 'كريمي'})</span></button>
        <a class="drawer-row" href="#/quran" id="dAllIndex">${ic('right')}<span>العودة للفهرس الكامل</span></a>
      </div>
      <div class="drawer-foot">آفاق السيرة • صدقة جارية</div>`;
    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    const openDrawer = () => { backdrop.hidden = false; drawer.hidden = false; requestAnimationFrame(() => { backdrop.classList.add('open'); drawer.classList.add('open'); }); };
    const closeDrawer = () => { backdrop.classList.remove('open'); drawer.classList.remove('open'); setTimeout(() => { backdrop.hidden = true; drawer.hidden = true; }, 220); };
    $('#mMenuBtn').onclick = openDrawer;
    drawer.querySelector('#dClose').onclick = closeDrawer;
    backdrop.onclick = closeDrawer;

    // Populate Drawer Surahs & Bookmarks
    const norm = (str) => str.replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    const drawDrawerSurahs = (q = '') => {
      const nq = norm(q.trim());
      const list = SURAHS.filter((x) => !nq || norm(x[1]).includes(nq) || String(x[0]) === q.trim());
      drawer.querySelector('#dSurahItems').innerHTML = list.map((x) => `
        <button type="button" class="d-surah-btn${x[0] === n ? ' cur' : ''}" data-ds="${x[0]}">
          <span class="en-num">${x[0]}</span><strong>سورة ${x[1]}</strong><small class="en-num">${x[2]}</small>
        </button>`).join('');
      drawer.querySelectorAll('[data-ds]').forEach((b) => b.onclick = () => { closeDrawer(); location.hash = `#/quran/${b.dataset.ds}`; });
    };
    const drawDrawerBms = () => {
      const list = getBookmarks();
      drawer.querySelector('#dBmCount').textContent = String(list.length);
      drawer.querySelector('#dBmItems').innerHTML = list.length ? list.map((b) => `
        <div class="d-bm-row">
          <button type="button" data-bm-s="${b.s}" data-bm-a="${b.a}">سورة ${surahName(b.s)} — آية ${b.a}${b.p ? ` · ص ${b.p}` : ''}</button>
          <button type="button" class="d-bm-del" data-del-s="${b.s}" data-del-a="${b.a}" aria-label="حذف العلامة">×</button>
        </div>`).join('') : '<p class="d-empty">لا توجد علامات محفوظة بعد — اضغط على أي آية لحفظ علامة.</p>';
      drawer.querySelectorAll('[data-bm-s]').forEach((b) => b.onclick = () => { closeDrawer(); location.hash = `#/quran/${b.dataset.bmS}/${b.dataset.bmA}`; });
      drawer.querySelectorAll('[data-del-s]').forEach((b) => b.onclick = () => { removeBookmarkItem(Number(b.dataset.delS), Number(b.dataset.delA)); drawDrawerBms(); toast('تم حذف العلامة'); });
    };
    drawDrawerSurahs();
    drawDrawerBms();
    drawer.querySelector('#dSurahQ').addEventListener('input', (e) => drawDrawerSurahs(e.target.value));
    drawer.querySelectorAll('[data-juz-s]').forEach((b) => b.onclick = () => { closeDrawer(); location.hash = `#/quran/${b.dataset.juzS}/${b.dataset.juzA}`; });
    drawer.querySelectorAll('[data-dsec]').forEach((btn) => {
      btn.onclick = () => {
        const key = btn.dataset.dsec;
        const map = { surahs: '#dSubSurahs', juz: '#dSubJuz', bms: '#dSubBms' };
        const panel = drawer.querySelector(map[key]);
        if (panel) panel.hidden = !panel.hidden;
      };
    });

    const mushaf = $('#mushaf');
    const fullSec = $('#mushafFull');
    let size = store.get('qsize', 27);
    const applySize = () => mushaf.style.setProperty('--qsize', size + 'px');
    applySize();
    drawer.querySelector('#dfMinus').onclick = () => { size = Math.max(18, size - 2); store.set('qsize', size); applySize(); };
    drawer.querySelector('#dfPlus').onclick = () => { size = Math.min(40, size + 2); store.set('qsize', size); applySize(); };
    drawer.querySelector('#dListenSurah').onclick = () => { closeDrawer(); playSurah(n); };
    drawer.querySelector('#dKhatmah').onclick = () => closeDrawer();
    drawer.querySelector('#dAllIndex').onclick = () => closeDrawer();
    drawer.querySelector('#dToggleNight').onclick = () => {
      const next = store.get('mushafTheme', 'cream') === 'night' ? 'cream' : 'night';
      store.set('mushafTheme', next);
      fullSec.classList.toggle('mushaf-night', next === 'night');
      drawer.querySelector('#dToggleNight span').textContent = `لون الصفحة (${next === 'night' ? 'ليلي' : 'كريمي'})`;
    };

    let ayahs;
    try { ayahs = await loadSurah(n); }
    catch {
      mushaf.innerHTML = `<div class="loading">تعذر تحميل السورة. تأكد من الاتصال بالإنترنت.<br><br><button class="btn gold sm" type="button" id="retry">إعادة المحاولة</button></div>`;
      $('#retry').onclick = () => renderReader(n, focusAyah);
      return;
    }
    if (!document.body.contains(mushaf)) return;
    if (ayahs[0]?.page) {
      $('#mPageMeta').textContent = `صفحة ${ayahs[0].page} · الجزء ${ayahs[0].juz}`;
    }
    const bm = store.get('bookmark');
    mushaf.innerHTML = ayahs.map((a) => `<span class="ayah${bm && bm.s === n && bm.a === a.n ? ' bookmarked' : ''}" role="button" tabindex="0" data-a="${a.n}">${esc(a.text)} <span class="ayah-end">﴿${a.n}﴾</span></span> `).join('');

    drawer.querySelector('#dTafsirTip').onclick = () => {
      closeDrawer();
      const target = ayahs[(focusAyah ? focusAyah - 1 : 0)] || ayahs[0];
      if (target) openAyahSheet(n, target, () => {});
    };

    const open = (el) => {
      const a = ayahs[Number(el.dataset.a) - 1];
      mushaf.querySelectorAll('.ayah.active').forEach((x) => x.classList.remove('active'));
      el.classList.add('active');
      openAyahSheet(n, a, () => {
        mushaf.querySelectorAll('.ayah.bookmarked').forEach((x) => x.classList.remove('bookmarked'));
        el.classList.add('bookmarked');
        drawDrawerBms();
      });
    };
    mushaf.addEventListener('click', (e) => { const el = e.target.closest('.ayah'); if (el) open(el); });
    if (focusAyah) {
      const el = mushaf.querySelector(`[data-a="${focusAyah}"]`);
      if (el) setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80);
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
    openSheet(`
      <div class="sheet-head">
        <h2 id="sheetTitle">سورة ${surahName(n)} — الآية ${a.n}</h2>
        <button class="close-btn" type="button" data-close aria-label="إغلاق">${ic('x')}</button>
      </div>
      <div class="sheet-ayah">${esc(a.text)} ﴿${a.n}﴾</div>
      <div>
        <div class="tafsir-label">التفسير الميسر</div>
        <p class="tafsir">${esc(a.tafsir)}</p>
      </div>
      <p class="ref">صفحة ${a.page} · الجزء ${a.juz}</p>
      <div class="btn-grid-2">
        <button class="btn wa-btn" type="button" id="aWa">${ic('wa')} مشاركة كصورة</button>
        <button class="btn gold" type="button" id="aBm">${ic('bookmark')} حفظ علامة</button>
      </div>`);
    $('#aWa').onclick = () => shareCardAsImage({
      badge: `سورة ${surahName(n)} — الآية ${a.n}`,
      body: `﴿${a.text}﴾`,
      extraLabel: 'التفسير الميسر',
      extraBody: a.tafsir,
      filename: `afaq-ayah-${n}-${a.n}.png`
    });
    $('#aBm').onclick = () => {
      saveBookmarkItem({ s: n, a: a.n, p: a.page });
      onBookmark(); toast('تم حفظ علامة التوقف'); closeSheet();
    };
  }

  /* ================= Audio Player (Sayed Saeed Surah 1 Handled Cleanly) ================= */
  const P = {
    kind: null,
    reciterId: store.get('reciter', 'sayed'),
    surah: store.get('playSurah', 2),
    radio: null,
    radioUrlIdx: 0,
    loading: false,
    pendingSeek: 0
  };
  const pEl = { title: $('#pTitle'), sub: $('#pSub'), play: $('#pPlay'), prev: $('#pPrev'), next: $('#pNext'), rec: $('#pReciter'), art: $('#pArt'), prog: $('#pProgress') };
  pEl.prev.innerHTML = ic('prev'); pEl.next.innerHTML = ic('next');

  let lastSaveTs = 0;
  function savePlaybackPos(force = false) {
    if (P.kind !== 'quran' || !P.surah) return;
    const now = Date.now();
    if (!force && now - lastSaveTs < 3000) return;
    lastSaveTs = now;
    store.set('lastPlay', { r: P.reciterId, s: P.surah, t: Math.floor(audio.currentTime || 0) });
  }
  function paintPlayer() {
    const playing = !audio.paused && !audio.ended;
    pEl.play.classList.toggle('loading', P.loading);
    pEl.play.innerHTML = P.loading ? ic('loader') : ic(playing ? 'pause' : 'play');
    const isRadio = P.kind === 'radio';
    pEl.art.innerHTML = ic(isRadio ? 'radio' : 'book');
    pEl.prev.disabled = isRadio || P.surah <= 1;
    pEl.next.disabled = isRadio || P.surah >= 114;
    pEl.rec.hidden = false; // Always easy to switch reciter!
    if (P.kind === 'radio') {
      const r = RADIOS.find((x) => x.id === P.radio);
      pEl.title.textContent = `${r.n} — مباشر`; pEl.sub.textContent = r.sub; pEl.prog.style.width = '100%';
    } else if (P.kind === 'quran') {
      pEl.title.textContent = `سورة ${surahName(P.surah)}`; pEl.sub.textContent = `الشيخ ${reciter(P.reciterId).n}`;
    } else {
      const lp = store.get('lastPlay');
      pEl.title.textContent = lp && lp.s ? `متابعة: سورة ${surahName(lp.s)}` : 'اختر سورة أو إذاعة';
      pEl.sub.textContent = `الشيخ ${reciter(P.reciterId).n}`;
    }
    document.querySelectorAll('[data-radio]').forEach((b) => {
      const on = P.kind === 'radio' && P.radio === b.dataset.radio && playing;
      b.classList.toggle('on', on);
      const pi = b.querySelector('.play'); if (pi) pi.innerHTML = ic(on ? 'pause' : 'play');
    });
    document.querySelectorAll('[data-track]').forEach((b) => {
      const on = P.kind === 'quran' && Number(b.dataset.track) === P.surah && b.dataset.rec === P.reciterId;
      b.classList.toggle('playing', on);
      const pi = b.querySelector('.pi'); if (pi) pi.innerHTML = ic(on && playing ? 'pause' : 'play');
    });
  }
  function load(src, seekSec = 0) {
    stopInAppAlert(); audio.pause(); P.pendingSeek = seekSec || 0; audio.src = src; P.loading = true; paintPlayer();
    audio.play().catch((err) => { if (err && err.name === 'AbortError') return; P.loading = false; paintPlayer(); });
  }
  audio.addEventListener('loadedmetadata', () => {
    if (P.pendingSeek > 0 && isFinite(audio.duration) && P.pendingSeek < audio.duration - 2) {
      try { audio.currentTime = P.pendingSeek; } catch {}
    }
    P.pendingSeek = 0;
  });
  function playSurah(n, recId = P.reciterId, seekSec = 0) {
    const r = reciter(recId);
    if (!hasSurah(r, n)) {
      const avail = availableSurahs(r);
      if (n === 1) {
        toast(`سورة الفاتحة غير متوفرة بصوت الشيخ ${r.n} — تم تشغيل سورة ${surahName(avail[0])}`);
      } else {
        toast(`سورة ${surahName(n)} غير متوفرة بصوت الشيخ ${r.n}`);
      }
      n = avail[0]; seekSec = 0;
    }
    P.kind = 'quran'; P.surah = n; P.reciterId = r.id;
    store.set('reciter', r.id); store.set('playSurah', n);
    store.set('lastPlay', { r: r.id, s: n, t: seekSec });
    load(surahUrl(r, n), seekSec);
    return true;
  }
  function playRadio(id) {
    if (P.kind === 'radio' && P.radio === id && !audio.paused) { audio.pause(); return; }
    P.kind = 'radio'; P.radio = id; P.radioUrlIdx = 0;
    load(RADIOS.find((x) => x.id === id).urls[0] + '?t=' + Date.now());
  }
  function switchReciter(id) {
    const r = reciter(id);
    if (P.kind === 'quran') {
      playSurah(hasSurah(r, P.surah) ? P.surah : availableSurahs(r)[0], id, 0);
      toast(`الآن بصوت الشيخ ${r.n}`);
    } else {
      P.reciterId = id; store.set('reciter', id); paintPlayer();
      toast(`تم اختيار الشيخ ${r.n}`);
    }
    return true;
  }
  function stepSurah(dir) {
    if (P.kind !== 'quran') return;
    const avail = availableSurahs(reciter(P.reciterId));
    const n = avail[avail.indexOf(P.surah) + dir];
    if (n) playSurah(n);
  }
  pEl.play.onclick = () => {
    if (!P.kind) {
      const lp = store.get('lastPlay');
      playSurah(lp && lp.s ? lp.s : P.surah, lp && lp.r ? lp.r : P.reciterId, lp && lp.t ? lp.t : 0);
      return;
    }
    if (audio.paused) { P.kind === 'radio' ? playRadio(P.radio) : audio.play().catch(() => {}); }
    else audio.pause();
  };
  pEl.prev.onclick = () => stepSurah(-1);
  pEl.next.onclick = () => stepSurah(1);
  pEl.rec.onclick = openReciterSheet;

  audio.addEventListener('playing', () => { P.loading = false; paintPlayer(); });
  audio.addEventListener('waiting', () => { P.loading = true; paintPlayer(); });
  audio.addEventListener('pause', () => { savePlaybackPos(true); paintPlayer(); });
  audio.addEventListener('ended', () => { if (P.kind === 'quran') stepSurah(1); });
  audio.addEventListener('timeupdate', () => {
    if (P.kind === 'quran' && audio.duration) {
      pEl.prog.style.width = (audio.currentTime / audio.duration) * 100 + '%';
      savePlaybackPos(false);
    }
  });
  window.addEventListener('beforeunload', () => savePlaybackPos(true));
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

  function openReciterSheet() {
    openSheet(`
      <div class="sheet-head"><h2 id="sheetTitle">تغيير القارئ</h2><button class="close-btn" type="button" data-close aria-label="إغلاق">${ic('x')}</button></div>
      <div class="search-wrap" style="margin-bottom:10px">${ic('search')}<input class="input" id="rsQ" type="search" placeholder="ابحث عن قارئ..." autocomplete="off" /></div>
      <div class="sheet-list" id="rsList"></div>`);
    const norm = (s) => s.replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    const draw = (q = '') => {
      const nq = norm(q.trim());
      const list = RECITERS.filter((r) => !nq || norm(r.n).includes(nq) || norm(r.st).includes(nq));
      sheetBody.querySelector('#rsList').innerHTML = list.map((r) => `
        <button class="reciter-row" type="button" data-rid="${r.id}" aria-pressed="${r.id === P.reciterId}">
          ${reciterAvatar(r, 42)}
          <div class="rr-meta"><strong>${r.n}</strong><small>${r.st}</small></div>
        </button>`).join('') || '<p class="loading">لا توجد نتائج</p>';
      sheetBody.querySelectorAll('[data-rid]').forEach((b) => b.addEventListener('click', () => {
        switchReciter(b.dataset.rid);
        closeSheet();
        if (location.hash.startsWith('#/listen')) renderListen();
      }));
    };
    draw();
    sheetBody.querySelector('#rsQ').addEventListener('input', (e) => draw(e.target.value));
  }

  /* ================= Listen (v11 Organized 2-Column Avatar Grid) ================= */
  function renderListen() {
    let sel = P.reciterId;
    app.innerHTML = `
      <section class="view" aria-label="القراء والمشايخ">
        <div class="section-title"><h2>البث المباشر</h2><span class="live">مباشر</span></div>
        <div class="radio-grid">
          ${RADIOS.map((r) => `
            <button class="radio-card" type="button" data-radio="${r.id}">
              <div class="row"><span class="live">${r.id === 'eg' ? 'مصر' : 'السعودية'}</span><span class="play">${ic('play')}</span></div>
              <strong>${r.n}</strong><span>${r.sub}</span>
            </button>`).join('')}
        </div>

        <div class="section-title">
          <h2>القراء والمشايخ</h2>
          <span class="en-num">${RECITERS.length} قارئ</span>
        </div>
        <div class="search-wrap">${ic('search')}<input class="input" id="rq" type="search" placeholder="ابحث عن قارئ..." autocomplete="off" /></div>
        <div class="reciters-grid-2" id="recs"></div>
        <div id="styleSwitchWrap"></div>

        <div class="section-title"><h2 id="tracksTitle"></h2><span id="tracksCount" class="en-num"></span></div>
        <div class="search-wrap">${ic('search')}<input class="input" id="tq" type="search" placeholder="ابحث عن سورة" autocomplete="off" /></div>
        <div class="surah-list" id="tracks"></div>
      </section>`;

    document.querySelectorAll('[data-radio]').forEach((b) => b.addEventListener('click', () => playRadio(b.dataset.radio)));
    const norm = (s) => s.replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

    const drawStyleSwitch = () => {
      const r = reciter(sel); const wrap = $('#styleSwitchWrap');
      if (!r.styles) { wrap.innerHTML = ''; return; }
      const cur = reciterStyleKey(r);
      wrap.innerHTML = `<div class="chips">${r.styles.map((st) => `<button class="chip" type="button" data-style="${st.k}" aria-pressed="${st.k === cur}">${st.label}</button>`).join('')}</div>`;
      wrap.querySelectorAll('[data-style]').forEach((b) => b.addEventListener('click', () => {
        store.set('rstyle:' + r.id, b.dataset.style); drawStyleSwitch();
        if (P.kind === 'quran' && P.reciterId === r.id) playSurah(P.surah, r.id, 0);
      }));
    };
    const drawRecs = (q = '') => {
      const nq = norm(q.trim());
      const list = RECITERS.filter((r) => !nq || norm(r.n).includes(nq) || norm(r.st).includes(nq));
      $('#recs').innerHTML = list.map((r) => `
        <button class="rec-card-v11" type="button" data-rec="${r.id}" aria-pressed="${r.id === sel}">
          ${reciterAvatar(r, 58)}
          <strong class="rc-name">${r.n}</strong>
          <span class="rc-tag">${r.st}</span>
        </button>`).join('') || '<p class="loading" style="grid-column:1/-1">لا توجد نتائج</p>';
      $('#recs').querySelectorAll('[data-rec]').forEach((b) => b.addEventListener('click', () => {
        sel = b.dataset.rec; switchReciter(sel); drawRecs($('#rq').value); drawStyleSwitch(); drawTracks($('#tq').value);
      }));
    };
    const drawTracks = (q = '') => {
      const r = reciter(sel);
      const list = availableSurahs(r).filter((n) => !q.trim() || norm(surahName(n)).includes(norm(q.trim())));
      $('#tracksTitle').textContent = `تلاوات ${r.n}`;
      $('#tracksCount').textContent = `${availableSurahs(r).length} سورة`;
      $('#tracks').innerHTML = list.map((n) => `
        <button class="track" type="button" data-track="${n}" data-rec="${r.id}">
          <span class="num">${n}</span><span class="meta"><span class="name">سورة ${surahName(n)}</span></span><span class="pi">${ic('play')}</span>
        </button>`).join('') || '<p class="loading">لا توجد نتائج</p>';
      $('#tracks').querySelectorAll('[data-track]').forEach((b) => b.addEventListener('click', () => {
        const n = Number(b.dataset.track);
        if (P.kind === 'quran' && P.surah === n && P.reciterId === r.id) audio.paused ? audio.play() : audio.pause();
        else playSurah(n, r.id, 0);
      }));
      paintPlayer();
    };
    drawRecs(); drawStyleSwitch(); drawTracks();
    $('#rq').addEventListener('input', (e) => drawRecs(e.target.value));
    $('#tq').addEventListener('input', (e) => drawTracks(e.target.value));
  }

  /* ================= Prayer (14418.jpg) & 3D Qibla with Glow + Chime ================= */
  const KAABA = { lat: 21.4225, lng: 39.8262 };
  function qiblaBearing(lat, lng) {
    const r = Math.PI / 180;
    const p1 = lat * r, p2 = KAABA.lat * r, dl = (KAABA.lng - lng) * r;
    return (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / r + 360) % 360;
  }

  function renderPrayer() {
    const gov = currentGov();
    const adhanOn = store.get('adhanOn', false);
    const salawatOn = store.get('salawatOn', false);
    const ticks = Array.from({ length: 72 }, (_, i) => `<i class="tick${i % 9 === 0 ? ' major' : ''}" style="transform:rotate(${i * 5}deg)"></i>`).join('');

    app.innerHTML = `
      <section class="view" aria-label="مواقيت الصلاة والقبلة">
        <div class="prayer-hero-bar">
          <div><h2>مواقيت الصلاة</h2><span id="pHijri">${gregorian()}</span></div>
          <span>${esc(gov.n)}</span>
        </div>

        <select class="input" id="govSel" aria-label="اختر المحافظة">
          ${window.GOVS.map((g) => `<option value="${g.id}" ${g.id === gov.id ? 'selected' : ''}>محافظة: ${g.n}</option>`).join('')}
        </select>

        <div class="times-row-5" id="times"></div>

        <div class="prayer-pair-grid">
          <div class="mini-ctrl-card${adhanOn ? ' active' : ''}">
            <div class="mc-top">
              <span class="mc-badge${adhanOn ? ' on' : ''}">${adhanOn ? 'تلقائي ✓' : 'تلقائي'}</span>
              <button class="toggle-sw${adhanOn ? ' on' : ''}" id="adhanToggle" type="button" role="switch" aria-checked="${adhanOn}" aria-label="تفعيل أو إيقاف الأذان تلقائياً"><i></i></button>
            </div>
            <h3>الأذان</h3>
            <p>${adhanOn ? 'يعمل تلقائياً عند كل صلاة' : 'اضغط لتشغيل الأذان تلقائياً'}</p>
            <button class="btn ghost sm mc-preview" id="adhanPreview" type="button">${ic('play')} اسمع الآن</button>
          </div>

          <div class="mini-ctrl-card${salawatOn ? ' active' : ''}">
            <div class="mc-top">
              <span class="mc-badge${salawatOn ? ' on' : ''}">${salawatOn ? 'كل ساعة ✓' : 'كل ساعة'}</span>
              <button class="toggle-sw${salawatOn ? ' on' : ''}" id="salToggle" type="button" role="switch" aria-checked="${salawatOn}" aria-label="تفعيل أو إيقاف الصلاة على النبي كل ساعة"><i></i></button>
            </div>
            <h3>الصلاة على النبي ﷺ</h3>
            <p>${salawatOn ? 'تذكير تلقائي كل ساعة' : 'اضغط للتشغيل كل ساعة تلقائياً'}</p>
            <button class="btn ghost sm mc-preview" id="salPreview" type="button">${ic('play')} اسمع الآن</button>
          </div>
        </div>

        <div class="section-title"><h2>بوصلة القبلة</h2><span class="en-num">${Math.round(qiblaBearing(gov.lat, gov.lng))}°</span></div>
        <div class="card compass-wrap">
          <div class="compass" id="compass" aria-hidden="true">
            <span class="phone-mark"></span>
            <div class="compass-dial" id="dial">${ticks}<span class="dir n">ش</span><span class="dir e">شر</span><span class="dir s">ج</span><span class="dir w">غ</span></div>
            <div class="qibla-needle" id="needle"><span class="kaaba"></span></div>
            <span class="compass-center"></span>
          </div>
          <div class="qibla-deg en-num" id="qDeg"></div>
          <span class="status-pill" id="qStatus">ضع الهاتف أفقياً</span>
          <button class="btn gold" type="button" id="qStart">${ic('compass')} تفعيل / معايرة البوصلة</button>
        </div>
      </section>`;

    $('#govSel').addEventListener('change', (e) => { store.set('gov', e.target.value); renderPrayer(); });
    $('#adhanToggle').onclick = () => {
      const next = !store.get('adhanOn', false);
      store.set('adhanOn', next);
      if (!next) stopInAppAlert();
      toast(next ? 'تم تفعيل الأذان التلقائي' : 'تم إيقاف الأذان التلقائي');
      renderPrayer();
    };
    $('#salToggle').onclick = () => {
      getCtx();
      const next = !store.get('salawatOn', false);
      store.set('salawatOn', next);
      scheduleSalawat();
      if (!next) stopInAppAlert();
      toast(next ? 'تم تفعيل الصلاة على النبي كل ساعة' : 'تم إيقاف التذكير');
      renderPrayer();
    };
    $('#adhanPreview').onclick = () => {
      const sfx = $('#sfxAudio');
      if (sfx && !sfx.paused && sfx.dataset.cur === 'adhan') { stopInAppAlert(); toast('تم إيقاف الصوت'); return; }
      showInAppAlert('معاينة صوت الأذان', `${gov.n} — يمكنك الإيقاف في أي وقت`, './adhan.mp3');
      if (sfx) sfx.dataset.cur = 'adhan';
    };
    $('#salPreview').onclick = () => {
      const sfx = $('#sfxAudio');
      if (sfx && !sfx.paused && sfx.dataset.cur === 'salawat') { stopInAppAlert(); toast('تم إيقاف الصوت'); return; }
      showInAppAlert('معاينة الصلاة على النبي ﷺ', 'اللهم صلِّ وسلم وبارك على نبينا محمد', './salawat.mp3');
      if (sfx) sfx.dataset.cur = 'salawat';
    };

    const drawTimes = (data) => {
      $('#pHijri').textContent = data.hijri;
      const np = nextPrayer(data.t);
      $('#times').innerHTML = PRAYERS_5.map(([k, n, icon]) => `
        <div class="pt-card${np.k === k ? ' next' : ''}">
          <div class="pt-ic">${icon}</div>
          <div class="pt-n">${n}</div>
          <div class="pt-t">${fmt24(data.t[k])}</div>
        </div>`).join('');
    };
    getTimings(gov).then(drawTimes).catch(() => { const l = store.get('pt:last'); if (l) drawTimes(l); });

    // 3D Qibla with Color Shift + Soft Chime
    const qibla = qiblaBearing(gov.lat, gov.lng);
    $('#qDeg').textContent = `${Math.round(qibla)}°`;
    const dial = $('#dial'), needle = $('#needle'), compass = $('#compass');
    let dialRot = 0, needleRot = qibla, wasAligned = false;
    needle.style.transform = `rotate(${qibla}deg)`;
    const shortest = (from, to) => from + (((to - from) % 360 + 540) % 360 - 180);

    const onHeading = (heading) => {
      const sa = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      const h = (heading + sa + 360) % 360;
      dialRot = shortest(dialRot, -h); needleRot = shortest(needleRot, qibla - h);
      dial.style.transform = `rotate(${dialRot}deg)`;
      needle.style.transform = `rotate(${needleRot}deg)`;
      const diff = Math.abs(((qibla - h) % 360 + 540) % 360 - 180);
      const ok = diff < 7;
      compass.classList.toggle('aligned', ok);
      if (ok && !wasAligned) playQiblaChime();
      wasAligned = ok;
      const st = $('#qStatus');
      if (st) { st.classList.toggle('ok', ok); st.textContent = ok ? 'أنت الآن باتجاه القبلة ✓' : `لف ${((qibla - h + 360) % 360) < 180 ? 'يميناً' : 'يساراً'} ${Math.round(diff)}°`; }
    };
    const handler = (e) => {
      if (typeof e.webkitCompassHeading === 'number') onHeading(e.webkitCompassHeading);
      else if (e.alpha != null) onHeading(360 - e.alpha);
    };
    let evt = null;
    const start = async (silent = false) => {
      getCtx();
      try {
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          if (silent) return;
          if ((await DeviceOrientationEvent.requestPermission()) !== 'granted') { toast('لم يتم السماح بالبوصلة'); return; }
        }
      } catch {}
      if (evt) window.removeEventListener(evt, handler, true);
      evt = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
      window.addEventListener(evt, handler, true);
      if (!silent && $('#qStart')) $('#qStart').hidden = true;
    };
    $('#qStart').onclick = () => start(false);
    start(true);
    cleanup = () => { if (evt) window.removeEventListener(evt, handler, true); };
  }

  /* ================= Adhkar (NO Copy Button — WA Image Share Only) ================= */
  function renderAdhkar(tab) {
    const keys = Object.keys(window.ADHKAR);
    const h = new Date().getHours();
    const active = keys.includes(tab) ? tab : (h >= 4 && h < 15 ? 'morning' : 'evening');
    const sec = window.ADHKAR[active];
    const counts = {};
    app.innerHTML = `
      <section class="view" aria-label="الأذكار والأدعية">
        <div class="chips">${keys.map((k) => `<a class="chip" href="#/adhkar/${k}" aria-selected="${k === active}">${window.ADHKAR[k].title}</a>`).join('')}</div>
        <div class="section-title"><h2>${sec.title}</h2><span class="en-num">${sec.items.length}</span></div>
        <div style="display:flex;flex-direction:column;gap:12px">
          ${sec.items.map((d, i) => `
            <article class="card dhikr">
              ${d.h ? `<h3>${d.h}</h3>` : ''}
              <p>${d.t}</p>
              <div class="dhikr-foot">
                <span class="ref">${d.r}</span>
                <div class="btn-row">
                  ${d.c ? `<button class="counter" type="button" data-count="${i}">0 / ${d.c}</button>` : ''}
                  <button class="btn sm wa-btn" type="button" data-wa="${i}">${ic('wa')} مشاركة</button>
                </div>
              </div>
              <div class="card-footer">صدقة جارية • تطبيق آفاق السيرة</div>
            </article>`).join('')}
        </div>
      </section>`;
    app.querySelectorAll('[data-wa]').forEach((b) => b.addEventListener('click', () => {
      const d = sec.items[b.dataset.wa];
      shareCardAsImage({ badge: sec.title, body: d.t, title: d.h ? `${d.h} — ${d.r}` : d.r, filename: `afaq-${active}-${b.dataset.wa}.png` });
    }));
    app.querySelectorAll('[data-count]').forEach((b) => b.addEventListener('click', () => {
      const i = b.dataset.count, max = sec.items[i].c;
      counts[i] = Math.min(max, (counts[i] || 0) + 1);
      b.textContent = `${counts[i]} / ${max}`;
      if (counts[i] === max) b.classList.add('done');
    }));
  }

  /* ================= 3D Beaded Misbaha Tasbih (No Shake!) & Clean Medals (14417.jpg) ================= */
  function renderTasbih() {
    const items = window.TASBIH_ITEMS;
    const activeId = store.get('tasbihActive', items[0].id);
    const activeItem = items.find((x) => x.id === activeId) || items[0];
    const saved = store.get('tasbihCounts', {});
    const total = Object.values(saved).reduce((a, b) => a + (Number(b) || 0), 0);
    const currentCount = Number(saved[activeItem.id] || 0);
    const BEADS = 16;
    const R = 96;

    const tiers = [
      { goal: 1000, cls: 'bronze', icon: '🥉', title: '1000 برونزي', sub: 'تسبيح 1,000 مرة • جائزة برونزية', key: 'bronze' },
      { goal: 5000, cls: 'emerald', icon: '💎', title: '5000 زمردي', sub: 'تسبيح 5,000 مرة • جائزة زمردية', key: 'emerald' },
      { goal: 10000, cls: 'gold', icon: '🥇', title: '10000 ذهبي', sub: 'تسبيح 10,000 مرة • جائزة ذهبية', key: 'gold' }
    ];

    app.innerHTML = `
      <section class="view" aria-label="السبحة الإلكترونية">
        <div class="chips" id="tChips">
          ${items.map((it) => `<button class="chip" type="button" data-sel="${it.id}" aria-pressed="${it.id === activeItem.id}">${it.t}</button>`).join('')}
        </div>

        <div class="tasbih-stage">
          <div class="tasbih-dhikr-active">${activeItem.t}</div>
          <div class="beads-ring" id="beadsTap" role="button" tabindex="0" aria-label="اضغط للتسبيح">
            <div id="beadsHolder"></div>
            <div class="tasbih-center-btn">
              <span class="t-big" id="tBig">${en(currentCount)}</span>
              <span class="t-lbl">سبّح</span>
            </div>
          </div>
          <div style="font-size:13px;color:var(--text-muted);font-weight:700">الإجمالي: <span class="en-num" id="tTotal">${en(total)}</span></div>
          <button class="btn ghost sm" type="button" id="tReset">تصفير الذكر الحالي</button>
        </div>

        <div class="section-title"><h2>التحديات والإنجازات</h2><span>اضغط للمشاركة</span></div>
        <div class="ach-list">
          ${tiers.map((tr) => {
            const pct = Math.min(100, Math.round((total / tr.goal) * 100));
            return `<button class="ach-card-clean ${tr.cls}" type="button" data-ach="${tr.key}">
              <span class="ach-medal">${tr.icon}</span>
              <span class="ach-meta">
                <strong>${tr.title}</strong>
                <small>${tr.sub} (${pct}%)</small>
                <span class="ach-bar"><i style="width:${pct}%"></i></span>
              </span>
            </button>`;
          }).join('')}
        </div>
      </section>`;

    const holder = $('#beadsHolder');
    const drawBeads = (offset) => {
      holder.innerHTML = Array.from({ length: BEADS }, (_, i) => {
        const deg = ((i + offset) * (360 / BEADS)) - 90;
        const rad = deg * Math.PI / 180;
        const x = Math.cos(rad) * R;
        const y = Math.sin(rad) * R;
        const isGold = i % 4 === 0;
        return `<span class="bead${isGold ? ' gold-bead' : ''}" style="transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)"></span>`;
      }).join('');
    };
    drawBeads(currentCount % BEADS);

    const doTap = () => {
      playBeadClick(); // Smooth sound, ZERO shake!
      const next = Number(saved[activeItem.id] || 0) + 1;
      saved[activeItem.id] = next;
      store.set('tasbihCounts', saved);
      const newTotal = Object.values(saved).reduce((a, b) => a + (Number(b) || 0), 0);
      $('#tBig').textContent = en(next);
      $('#tTotal').textContent = en(newTotal);
      drawBeads(next % BEADS);
    };
    $('#beadsTap').onclick = doTap;
    $('#tChips').querySelectorAll('[data-sel]').forEach((b) => b.addEventListener('click', () => {
      store.set('tasbihActive', b.dataset.sel); renderTasbih();
    }));
    $('#tReset').onclick = () => { saved[activeItem.id] = 0; store.set('tasbihCounts', saved); renderTasbih(); toast('تم تصفير العداد'); };
    app.querySelectorAll('[data-ach]').forEach((b) => b.addEventListener('click', () => {
      const tr = tiers.find((x) => x.key === b.dataset.ach);
      shareCardAsImage({
        kind: 'achievement', tier: tr.key,
        body: en(tr.goal), badge: tr.title,
        extraBody: `مجموع تسبيحاتي: ${en(total)}`,
        filename: `afaq-ach-${tr.goal}.png`
      });
    }));
  }

  /* ================= Smart Khatmah (Clear & English Digits) ================= */
  function renderKhatmah() {
    const TOTAL = 604;
    const plan = store.get('khatmah', { days: 30, doneDays: 0 });
    const perDay = Math.ceil(TOTAL / plan.days);
    const pct = Math.min(100, Math.round((plan.doneDays / plan.days) * 100));
    const startPage = Math.min(TOTAL, plan.doneDays * perDay + 1);
    const endPage = Math.min(TOTAL, (plan.doneDays + 1) * perDay);
    const remainDays = Math.max(0, plan.days - plan.doneDays);

    app.innerHTML = `
      <section class="view" aria-label="الختمة الذكية">
        <div class="section-title"><h2>الختمة الذكية</h2><span class="en-num">يوم ${plan.doneDays} / ${plan.days}</span></div>
        <div class="card khatmah-ring-wrap">
          <div class="khatmah-ring" style="--pct:${pct}">
            <div class="khatmah-ring-in"><strong>${pct}%</strong><span>مكتمل</span></div>
          </div>
          <p class="tafsir">تقرأ يومياً <strong>${perDay}</strong> صفحة لتختم المصحف كامل (<strong>604</strong> صفحة) في <strong>${plan.days}</strong> يوم.</p>
          <p class="ref">ورد اليوم: من صفحة <strong class="en-num">${startPage}</strong> إلى صفحة <strong class="en-num">${endPage}</strong> · المتبقي <strong class="en-num">${remainDays}</strong> يوم</p>
          <div class="btn-grid-2" style="width:100%">
            <button class="btn gold" type="button" id="kDone">${plan.doneDays >= plan.days ? 'أتممت الختمة ✓' : 'تمت قراءة الورد ✓'}</button>
            <button class="btn ghost" type="button" id="kReset">ختمة جديدة</button>
          </div>
        </div>
        <div class="card">
          <div class="tafsir-label" style="margin-bottom:8px">اختر مدة الختمة</div>
          <div class="chips" id="kDays">
            ${[15, 30, 60].map((d) => `<button class="chip" type="button" data-days="${d}" aria-pressed="${plan.days === d}">${d} يوم (${Math.ceil(TOTAL / d)} صفحة/يوم)</button>`).join('')}
          </div>
        </div>
      </section>`;

    $('#kDone').onclick = () => { if (plan.doneDays >= plan.days) return; plan.doneDays += 1; store.set('khatmah', plan); toast('تقبل الله منك!'); renderKhatmah(); };
    $('#kReset').onclick = () => { store.set('khatmah', { days: plan.days, doneDays: 0 }); toast('بدأت ختمة جديدة'); renderKhatmah(); };
    $('#kDays').querySelectorAll('[data-days]').forEach((b) => b.addEventListener('click', () => {
      store.set('khatmah', { days: Number(b.dataset.days), doneDays: 0 }); renderKhatmah();
    }));
  }

  /* ================= Clean Gift Tab (14417.jpg) ================= */
  function renderGift() {
    const savedName = store.get('giftName', '');
    app.innerHTML = `
      <section class="view" aria-label="الإهداء">
        <div class="gift-clean-wrap">
          <h2>إهداء محبة في الله</h2>
          <div class="g-sub">صدقة جارية</div>
          <input class="input" id="giftInput" type="text" maxlength="48" placeholder="أدخل اسم المهدى إليه" value="${esc(savedName)}" style="text-align:center" />
          <button class="btn gold block" type="button" id="giftShareBtn">${ic('wa')} إرسال الإهداء</button>
          <p class="gift-note">سيتم تجهيز كارت الإهداء كصورة فخمة صدقة جارية على نية هذا الاسم وإرسالها عبر واتساب.</p>
        </div>

        <button class="btn block" type="button" id="shareAppClean">${ic('share')} شارك رابط التطبيق (صدقة جارية)</button>

        <div class="dev-card">
          <div>
            <strong>${DEV_NAME}</strong>
            <small>تطوير وتصميم تطبيق آفاق السيرة</small>
          </div>
          <a class="dev-wa-circle" href="https://wa.me/${DEV_WA_PHONE}?text=${encodeURIComponent(DEV_WA_MSG)}" target="_blank" rel="noopener" aria-label="التواصل مع المطور عبر واتساب">${ic('wa')}</a>
        </div>
      </section>`;

    const input = $('#giftInput');
    input.addEventListener('input', () => store.set('giftName', input.value.trim()));
    $('#giftShareBtn').onclick = () => shareCardAsImage({ kind: 'gift', recipient: input.value.trim(), filename: 'afaq-gift.png' });
    $('#shareAppClean').onclick = async () => {
      const text = `تطبيق آفاق السيرة (صدقة جارية)\n${APP_URL}`;
      if (navigator.share) { try { await navigator.share({ title: 'آفاق السيرة', text, url: APP_URL }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      shareWhatsAppText(text);
    };
  }

  /* ================= Install ================= */
  const installBtn = $('#installBtn');
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; if (!isStandalone()) installBtn.hidden = false; });
  window.addEventListener('appinstalled', () => { installBtn.hidden = true; deferredPrompt = null; toast('تم تثبيت التطبيق بنجاح'); });
  if (isIOS && !isStandalone()) installBtn.hidden = false;
  installBtn.addEventListener('click', async () => {
    if (deferredPrompt) { deferredPrompt.prompt(); const { outcome } = await deferredPrompt.userChoice; if (outcome === 'accepted') installBtn.hidden = true; deferredPrompt = null; }
    else if (isIOS) openSheet(`<div class="sheet-head"><h2 id="sheetTitle">تثبيت التطبيق على الآيفون</h2><button class="close-btn" type="button" data-close>${ic('x')}</button></div><p class="tafsir">1. اضغط زر المشاركة في Safari.<br>2. اختر «إضافة إلى الشاشة الرئيسية».<br>3. اضغط «إضافة».</p>`);
  });

  /* ================= Boot ================= */
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  scheduleSalawat(); paintPlayer(); route();
})();
