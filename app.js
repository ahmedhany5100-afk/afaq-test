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
  let activeSfxKind = '';
  function notifySfxState() {
    document.querySelectorAll('[data-sfx-preview]').forEach((btn) => {
      const k = btn.dataset.sfxPreview;
      const isPlaying = activeSfxKind === k && sfxAudio && !sfxAudio.paused;
      btn.innerHTML = isPlaying ? `${ic('pause')} إيقاف` : `${ic('play')} اسمع الآن`;
      btn.classList.toggle('playing', isPlaying);
    });
  }
  function showInAppAlert(title, text, audioFile, kind = '') {
    if (!audioFile || !sfxAudio) return;
    try {
      stopInAppAlert();
      activeSfxKind = kind || (audioFile.includes('salawat') ? 'salawat' : 'adhan');
      sfxAudio.src = audioFile;
      sfxAudio.currentTime = 0;
      sfxAudio.onended = () => { activeSfxKind = ''; notifySfxState(); };
      sfxAudio.play().then(notifySfxState).catch(() => { activeSfxKind = ''; notifySfxState(); });
    } catch {}
  }
  function stopInAppAlert() {
    try {
      if (sfxAudio) { sfxAudio.pause(); sfxAudio.currentTime = 0; }
      activeSfxKind = '';
      notifySfxState();
    } catch {}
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
    const W = 1080, H = kind === 'gift' ? 1350 : 1320;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.direction = 'rtl'; ctx.textAlign = 'center';

    // 1. Deep Emerald Velvet Base
    const base = ctx.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, '#074031');
    base.addColorStop(0.5, '#063226');
    base.addColorStop(1, '#021712');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle carved arabesque geometric pattern depth
    ctx.save();
    ctx.strokeStyle = 'rgba(230, 190, 88, 0.065)';
    ctx.lineWidth = 2;
    const step = 120;
    for (let y = -step; y < H + step; y += step) {
      for (let x = -step; x < W + step; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y - 42); ctx.lineTo(x + 42, y); ctx.lineTo(x, y + 42); ctx.lineTo(x - 42, y); ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 3. Volumetric Golden Spotlight Streaming From Top Center
    const spot = ctx.createRadialGradient(W / 2, -60, 20, W / 2, 260, 680);
    spot.addColorStop(0, 'rgba(245, 208, 108, 0.42)');
    spot.addColorStop(0.32, 'rgba(218, 171, 67, 0.16)');
    spot.addColorStop(0.7, 'rgba(13, 89, 69, 0.05)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);

    // Soft vignette edges for rich 3D depth
    const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, H * 0.7);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(1,12,9,0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // 4. Double Beveled Metallic Gold Frame + Corner Diamonds
    const goldGrad = ctx.createLinearGradient(0, 0, W, H);
    goldGrad.addColorStop(0, '#f3d277');
    goldGrad.addColorStop(0.35, '#c99a32');
    goldGrad.addColorStop(0.65, '#f6db88');
    goldGrad.addColorStop(1, '#9d741c');

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    ctx.strokeStyle = goldGrad; ctx.lineWidth = 10; ctx.strokeRect(42, 42, W - 84, H - 84);
    ctx.restore();
    ctx.strokeStyle = 'rgba(243,210,119,0.68)'; ctx.lineWidth = 3; ctx.strokeRect(64, 64, W - 128, H - 128);

    const drawDiamond = (cx, cy, sz) => {
      ctx.save();
      ctx.fillStyle = goldGrad;
      ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(cx, cy - sz); ctx.lineTo(cx + sz, cy); ctx.lineTo(cx, cy + sz); ctx.lineTo(cx - sz, cy); ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawDiamond(42, 42, 16); drawDiamond(W - 42, 42, 16);
    drawDiamond(42, H - 42, 16); drawDiamond(W - 42, H - 42, 16);
    drawDiamond(W / 2, 42, 18); drawDiamond(W / 2, H - 42, 18);

    // 5. Logo Medallion at Top
    const logo = await loadLogoImg();
    ctx.save();
    ctx.shadowColor = 'rgba(230,190,88,0.45)'; ctx.shadowBlur = 26;
    ctx.beginPath(); ctx.arc(W / 2, 168, 70, 0, Math.PI * 2);
    ctx.fillStyle = '#06362a'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = goldGrad; ctx.stroke();
    ctx.restore();
    if (logo) {
      ctx.save();
      ctx.beginPath(); ctx.arc(W / 2, 168, 63, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(logo, W / 2 - 63, 168 - 63, 126, 126);
      ctx.restore();
    }

    // Helper: glowing divider
    const drawDivider = (yy, width = 460) => {
      const dg = ctx.createLinearGradient(W / 2 - width / 2, yy, W / 2 + width / 2, yy);
      dg.addColorStop(0, 'rgba(230,190,88,0)');
      dg.addColorStop(0.5, 'rgba(243,210,119,0.92)');
      dg.addColorStop(1, 'rgba(230,190,88,0)');
      ctx.strokeStyle = dg; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(W / 2 - width / 2, yy); ctx.lineTo(W / 2 + width / 2, yy); ctx.stroke();
      drawDiamond(W / 2, yy, 9);
    };

    // 6. Elevated Metallic Gold Pill Badge
    let y = 296;
    if (badge) {
      ctx.font = '800 34px Cairo, sans-serif';
      const bw = Math.min(W - 180, ctx.measureText(badge).width + 96);
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
      ctx.fillStyle = goldGrad;
      ctx.beginPath(); ctx.roundRect(W / 2 - bw / 2, y - 38, bw, 76, 38); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#052b21';
      ctx.fillText(badge, W / 2, y + 12);
      y += 108;
    }

    // 7. Main Content (with Special Embossed Big Calligraphy Mode for 99 Names!)
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 7;

    if (kind === 'name') {
      const ng = ctx.createLinearGradient(W / 2, y + 20, W / 2, y + 250);
      ng.addColorStop(0, '#fff7dc'); ng.addColorStop(0.55, '#efd079'); ng.addColorStop(1, '#c99a32');
      ctx.fillStyle = ng;
      ctx.font = '700 176px Amiri, serif';
      ctx.fillText(body, W / 2, y + 185);
      y += 285;
      ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
      drawDivider(y, 500);
      y += 88;
      ctx.fillStyle = '#fbf3de';
      ctx.font = '600 44px Cairo, sans-serif';
      for (const ln of wrapArabicLines(ctx, extraBody || title, W - 200)) {
        ctx.fillText(ln, W / 2, y); y += 68;
      }
    } else if (kind === 'gift') {
      ctx.fillStyle = '#f3d277';
      ctx.font = '700 66px Amiri, serif';
      ctx.fillText('إهداء محبة في الله', W / 2, y + 32);
      y += 116;
      ctx.fillStyle = '#fbf3de';
      ctx.font = '800 72px Cairo, sans-serif';
      ctx.fillText(recipient ? `إلى: ${recipient}` : 'إلى من تحب', W / 2, y + 28);
      y += 110;
      drawDivider(y, 480);
      y += 84;
      ctx.font = '600 42px Amiri, serif';
      ctx.fillStyle = '#f3ebd3';
      const giftMsg = 'أهديك هذا التطبيق صدقة جارية على نية الخير والبركة، جعله الله في ميزان حسناتك ونفعنا وإياك بالقرآن الكريم والذكر الحكيم.';
      for (const ln of wrapArabicLines(ctx, giftMsg, W - 220)) { ctx.fillText(ln, W / 2, y); y += 72; }
    } else {
      ctx.fillStyle = '#fff6da';
      const fs = body.length > 260 ? 40 : body.length > 150 ? 46 : 56;
      ctx.font = `700 ${fs}px Amiri, serif`;
      const lines = wrapArabicLines(ctx, body, W - 200).slice(0, 10);
      for (const ln of lines) { ctx.fillText(ln, W / 2, y); y += fs * 1.56; }
      if (title) {
        ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
        ctx.fillStyle = '#e6be58';
        ctx.font = '700 32px Cairo, sans-serif';
        y += 14;
        ctx.fillText(title, W / 2, y);
        y += 50;
      }
      if (extraBody) {
        y += 12;
        drawDivider(y, 460);
        y += 64;
        if (extraLabel) {
          ctx.fillStyle = '#e6be58'; ctx.font = '800 32px Cairo, sans-serif';
          ctx.fillText(extraLabel, W / 2, y); y += 54;
        }
        ctx.fillStyle = '#f3ebd3'; ctx.font = '600 33px Cairo, sans-serif';
        for (const ln of wrapArabicLines(ctx, extraBody, W - 220).slice(0, 5)) {
          ctx.fillText(ln, W / 2, y); y += 52;
        }
      }
    }
    ctx.restore();

    // 8. Footer Branding
    drawDivider(H - 178, 520);
    ctx.fillStyle = '#e6be58';
    ctx.font = '700 30px Cairo, sans-serif';
    ctx.fillText('صدقة جارية • تطبيق آفاق السيرة', W / 2, H - 118);
    ctx.fillStyle = 'rgba(251,243,222,0.72)';
    ctx.font = '600 24px Cairo, sans-serif';
    ctx.fillText(APP_HOST, W / 2, H - 78);

    return new Promise((resolve) => canvas.toBlob((blob) => resolve({ blob, filename }), 'image/png'));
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
    else if (view === 'names') renderNames();
    else if (view === 'sunan') renderSunan(arg);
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



  /* ================= v12 New Content: 99 Names of Allah & Sunan / Istikharah ================= */
  const ASMA_ALLAH = [
    ['الرَّحْمَٰنُ','واسع الرحمة الذي وسعت رحمته جميع الخلائق'],
    ['الرَّحِيمُ','المُنعم برحمته الخاصة على عباده المؤمنين'],
    ['المَلِكُ','المتصرف في ملكه بلا ممانع ولا مدافع'],
    ['القُدُّوسُ','المنزّه عن كل نقص وعيب، الكامل في صفاته'],
    ['السَّلَامُ','السالم من كل عيب، والمانح للأمن والسلام لعباده'],
    ['المُؤْمِنُ','المصدّق لأنبيائه، والواهب للأمن لمن آمن به'],
    ['المُهَيْمِنُ','الرقيب الحافظ المطلع على خفايا الأمور'],
    ['العَزِيزُ','الغالب القوي الذي لا يُغلب ولا يُرام'],
    ['الجَبَّارُ','جابر القلوب المنكسرة، والقاهر فوق عباده'],
    ['المُتَكَبِّرُ','المتعالي عن صفات الخلق والنقص'],
    ['الخَالِقُ','مُبدع الكون ومقدّره على غير مثال سابق'],
    ['البَارِئُ','مُخرج الخلق إلى الوجود بقدرته وحكمته'],
    ['المُصَوِّرُ','الذي أعطى كل مخلوق صورته وهيئته المتفردة'],
    ['الغَفَّارُ','كثير المغفرة والستر لذنوب عباده التائبين'],
    ['القَهَّارُ','الغالب لكل شيء والخاضع له جميع الخلائق'],
    ['الوَهَّابُ','الذي يعطي النعم جزيلةً بلا عوض ولا سؤال'],
    ['الرَّزَّاقُ','المتكفّل بأرزاق جميع المخلوقات'],
    ['الفَتَّاحُ','الذي يفتح أبواب الرحمة والرزق والخير لعباده'],
    ['العَلِيمُ','المحيط علمه بكل شيء ظاهراً وباطناً'],
    ['القَابِضُ','يقبض الأرزاق والقلوب بحكمته وعدله'],
    ['البَاسِطُ','يبسط الرزق والرحمة والفرج لمن يشاء'],
    ['الخَافِضُ','يخفض الظالمين والمتكبرين بعدله'],
    ['الرَّافِعُ','يرفع أولياءه وأهل الإيمان والعلم درجات'],
    ['المُعِزُّ','الذي يمنح العزة والرفعة لمن أطاعه'],
    ['المُذِلُّ','يذل من عاداه وتكبر عن أمره'],
    ['السَّمِيعُ','الذي يسمع جميع الأصوات على اختلاف لغاتها'],
    ['البَصِيرُ','المبصر لكل شيء، لا يخفى عليه مثقال ذرة'],
    ['الحَكَمُ','الفصل الذي يحكم بالحق ولا معقب لحكمه'],
    ['العَدْلُ','المنزّه عن الظلم، الواضع للأمور في مواضعها'],
    ['اللَّطِيفُ','الرفيق بعباده، المدبّر لأمورهم بلطف خفي'],
    ['الخَبِيرُ','العالم ببواطن الأمور وخفايا القلوب'],
    ['الحَلِيمُ','الذي يؤخر العقوبة عن المذنبين إمهالاً وتلطفاً'],
    ['العَظِيمُ','البالغ أقصى مراتب العظمة والجلال'],
    ['الغَفُورُ','الذي يغفر الذنوب العظيمة لمن استغفره'],
    ['الشَّكُورُ','الذي يجازي على العمل القليل بالثواب الجزيل'],
    ['العَلِيُّ','المتعالي في ذاته وقدره وقهره فوق كل شيء'],
    ['الكَبِيرُ','الأجلّ الأعظم فوق كل مخلوق'],
    ['الحَفِيظُ','الذي يحفظ عباده وأعمالهم وكونه من الزوال'],
    ['المُقِيتُ','المعطي للأقوات والحافظ لكل ما في الوجود'],
    ['الحَسِيبُ','الكافي لعباده، والمحاسب لهم على أعمالهم'],
    ['الجَلِيلُ','المتصف بصفات الجلال والهيبة والكمال'],
    ['الكَرِيمُ','الكثير الخير الدائم العطاء بلا منّ'],
    ['الرَّقِيبُ','المراقب لأحوال عباده في كل لحظة'],
    ['المُجِيبُ','الذي يجيب دعاء الداعين ويكشف كربهم'],
    ['الوَاسِعُ','واسع الفضل والرحمة والعلم والغنى'],
    ['الحَكِيمُ','الذي يضع كل شيء في موضعه بحكمة بالغة'],
    ['الوَدُودُ','المحبّ لعباده الصالحين والمحبوب في قلوبهم'],
    ['المَجِيدُ','الشريف الرفيع كثير الإحسان والعطاء'],
    ['البَاعِثُ','الذي يبعث الموتى يوم القيامة ويجازيهم'],
    ['الشَّهِيدُ','الحاضر المطلع على كل شيء لا يغيب عنه شيء'],
    ['الحَقُّ','الثابت وجوده، الذي قوله وفعله ووعده حق'],
    ['الوَكِيلُ','الذي يتولى أمور من توكل عليه ويكفيه'],
    ['القَوِيُّ','تامّ القوة الذي لا يعتريه ضعف ولا عجز'],
    ['المَتِينُ','الشديد القوة الثابت في قدرته'],
    ['الوَلِيُّ','الناصر المحبّ المعين لعباده المؤمنين'],
    ['الحَمِيدُ','المستحق للحمد والثناء في كل حال'],
    ['المُحْصِي','الذي أحصى كل شيء عدداً وعلماً'],
    ['المُبْدِئُ','الذي بدأ خلق الأشياء من العدم'],
    ['المُعِيدُ','الذي يعيد الخلق بعد الموت للحساب والجزاء'],
    ['المُحْيِي','الذي يهب الحياة للأجساد والقلوب'],
    ['المُمِيتُ','الذي يقدر الموت على كل حيّ بحكمته'],
    ['الحَيُّ','الدائم الحياة الذي لا يموت ولا يفنى'],
    ['القَيُّومُ','القائم بنفسه والمقيم لشؤون كل خلقه'],
    ['الوَاجِدُ','الغني الذي لا يعوزه ولا يفتقر إلى شيء'],
    ['المَاجِدُ','الواسع الشرف والكرم والفضل'],
    ['الوَاحِدُ','المتفرد في ذاته وصفاته وألوهيته'],
    ['الأَحَدُ','الذي لا شريك له ولا نظير ولا مثيل'],
    ['الصَّمَدُ','المقصود في جميع الحوائج، الكامل في سيادته'],
    ['القَادِرُ','الذي يقدر على كل شيء ولا يعجزه أمر'],
    ['المُقْتَدِرُ','المظهر لقدرته البالغة في تدبير الخلق'],
    ['المُقَدِّمُ','الذي يقدّم من يشاء بحكمته وعدله'],
    ['المُؤَخِّرُ','الذي يؤخر ما يشاء إلى أجله المسمى'],
    ['الأَوَّلُ','الذي ليس قبله شيء، سابق كل موجود'],
    ['الآخِرُ','الذي ليس بعده شيء، الباقي بعد فناء الخلق'],
    ['الظَّاهِرُ','العالي فوق كل شيء بآياته ودلائله'],
    ['البَاطِنُ','القريب المطلع على السرائر والخفايا'],
    ['الوَالِي','المالك المتولي لتدبير أمور الكون كلها'],
    ['المُتَعَالِي','المنزّه عن كل نقص، المرتفع عن أوهام الخلق'],
    ['البَرُّ','كثير البر والإحسان واللطف بعباده'],
    ['التَّوَّابُ','الذي يقبل توبة التائبين ويمحو خطاياهم'],
    ['المُنْتَقِمُ','المعاقب للمصرّين على الظلم والطغيان بعدله'],
    ['العَفُوُّ','الذي يمحو الذنوب ويتجاوز عن السيئات'],
    ['الرَّؤُوفُ','شديد الرحمة والرأفة والعطف بعباده'],
    ['مَالِكُ المُلْكِ','المتصرف الوحيد في ملك السماوات والأرض'],
    ['ذُو الجَلَالِ وَالإِكْرَامِ','صاحب العظمة والهيبة، والمكرم لأوليائه'],
    ['المُقْسِطُ','العادل في حكمه، المنصف للمظلومين'],
    ['الجَامِعُ','الذي يجمع الخلائق ليوم لا ريب فيه'],
    ['الغَنِيُّ','المستغني بذاته عن جميع مخلوقاته'],
    ['المُغْنِي','الذي يغني عباده من فضله وكرمه'],
    ['المَانِعُ','الذي يمنع الضر عن عباده بحكمته وحفظه'],
    ['الضَّارُّ','المقدّر للأمور كلها بحكمة وابتلاء للخير'],
    ['النَّافِعُ','الذي يوصل الخير والنفع لمن يشاء'],
    ['النُّورُ','هادي السماوات والأرض ومُضيء القلوب بالإيمان'],
    ['الهَادِي','الذي يهدي عباده إلى طريق الحق والرشاد'],
    ['البَدِيعُ','الخالق على غير مثال سابق بإتقان وإبداع'],
    ['البَاقِي','الدائم الذي لا يزول ولا ينتهي أبداً'],
    ['الوَارِثُ','الباقي بعد فناء الخلق وإليه يرجع كل ملك'],
    ['الرَّشِيدُ','الذي يرشد عباده إلى مصالحهم بحكمة'],
    ['الصَّبُورُ','الذي لا يعاجل العصاة بالعقوبة بل يمهلهم']
  ];

  const SUNAN_ITEMS = [
    {
      k: 'istikharah',
      t: 'صلاة الاستخارة',
      sub: 'الخطوات والدعاء الكامل',
      steps: [
        '1. توضأ وصلِّ ركعتين من غير الفريضة (يُستحب قراءة الكافرون بعد الفاتحة في الأولى والإخلاص في الثانية).',
        '2. بعد السلام، ارفع يديك وابدأ بحمد الله والثناء عليه والصلاة على النبي ﷺ.',
        '3. اقرأ دعاء الاستخارة وتسمّي حاجتك عند موضع الدعاء.',
        '4. امضِ فيما تيسر لك، وتوكل على الله — فالخيرة فيما يقدّره سبحانه.'
      ],
      dua: 'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ العَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الغُيُوبِ. اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الأَمْرَ (وتسمّي حاجتك) خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ وَاقْدُرْ لِيَ الخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ.'
    },
    {
      k: 'hajah',
      t: 'صلاة الحاجة',
      sub: 'لقضاء الحوائج وتيسير الأمور',
      steps: [
        '1. توضأ وأحسن الوضوء وصلِّ ركعتين بخشوع وحضور قلب.',
        '2. بعد التسليم، أثنِ على الله عز وجل وصلِّ على النبي ﷺ.',
        '3. ادعُ بدعاء الحاجة ثم اسأل الله حاجتك من أمر الدنيا والآخرة.'
      ],
      dua: 'لَا إِلَهَ إِلَّا اللَّهُ الحَلِيمُ الكَرِيمُ، سُبْحَانَ اللَّهِ رَبِّ العَرْشِ العَظِيمِ، الحَمْدُ لِلَّهِ رَبِّ العَالَمِينَ، أَسْأَلُكَ مُوجِبَاتِ رَحْمَتِكَ، وَعَزَائِمَ مَغْفِرَتِكَ، وَالغَنِيمَةَ مِنْ كُلِّ بِرٍّ، وَالسَّلَامَةَ مِنْ كُلِّ إِثْمٍ، لَا تَدَعْ لِي ذَنْباً إِلَّا غَفَرْتَهُ، وَلَا هَمّاً إِلَّا فَرَّجْتَهُ، وَلَا حَاجَةً هِيَ لَكَ رِضاً إِلَّا قَضَيْتَهَا يَا أَرْحَمَ الرَّاحِمِينَ.'
    },
    {
      k: 'tawbah',
      t: 'صلاة التوبة',
      sub: 'ركعتان لمغفرة الذنوب',
      steps: [
        '1. إذا أذنب العبد ذنباً، يتوضأ ويحسن وضوءه.',
        '2. يقوم فيصلي ركعتين بنية التوبة الصادقة والرجوع إلى الله.',
        '3. يستغفر الله ويعزم على عدم العودة إلى الذنب.'
      ],
      dua: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.'
    },
    {
      k: 'duha',
      t: 'صلاة الضحى',
      sub: 'صدقة عن كل مفاصل الجسد',
      steps: [
        '1. وقتها: بعد شروق الشمس بربع ساعة تقريباً وحتى قبيل الظهر بعشر دقائق.',
        '2. أقلها ركعتان، وأفضلها أربع أو ثمانٍ تُصلّى مثنى مثنى.',
        '3. فضلها: تجزئ عن 360 صدقة عن مفاصل الإنسان كل يوم.'
      ],
      dua: 'اللَّهُمَّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الغَفُورُ.'
    },
    {
      k: 'witr',
      t: 'قيام الليل والوتر',
      sub: 'شرف المؤمن ودعاء القنوت',
      steps: [
        '1. وقتها: من بعد صلاة العشاء إلى قبيل طلوع الفجر.',
        '2. تُصلّى مثنى مثنى، ويُختم بركعة وتر واحدة أو ثلاث ركعات.',
        '3. يُستحب الدعاء بدعاء القنوت في الركعة الأخيرة.'
      ],
      dua: 'اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ، إِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ.'
    },
    {
      k: 'ruqyah',
      t: 'الرقية الشرعية',
      sub: 'آيات وأدعية الشفاء والحفظ',
      steps: [
        '1. قراءة سورة الفاتحة (7 مرات) وآية الكرسي وخواتيم سورة البقرة.',
        '2. قراءة المعوذتين والإخلاص (3 مرات لكل سورة).',
        '3. قول أدعية التحصين والشفاء بيقين وتوكل على الله.'
      ],
      dua: 'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ البَأْسَ، اشْفِهِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَماً. أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.'
    }
  ];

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

        <div class="home-tiles-grid">
          <a class="h-tile" href="#/quran"><span class="ht-ic">${ic('book')}</span><strong>المصحف</strong></a>
          <a class="h-tile" href="#/listen"><span class="ht-ic">${ic('headphones')}</span><strong>القراء</strong></a>
          <a class="h-tile" href="#/listen"><span class="ht-ic">${ic('radio')}</span><strong>الإذاعة</strong></a>
          <a class="h-tile" href="#/adhkar"><span class="ht-ic">${ic('heart')}</span><strong>الأذكار</strong></a>
          <a class="h-tile" href="#/prayer"><span class="ht-ic">${ic('compass')}</span><strong>الصلاة والقبلة</strong></a>
          <a class="h-tile" href="#/tasbih"><span class="ht-ic">${ic('beads') || ic('star')}</span><strong>السبحة</strong></a>
          <a class="h-tile" href="#/khatmah"><span class="ht-ic">${ic('target')}</span><strong>الختمة</strong></a>
          <a class="h-tile" href="#/sunan"><span class="ht-ic">${ic('moon') || ic('star')}</span><strong>صلوات وسنن</strong></a>
          <a class="h-tile" href="#/names"><span class="ht-ic">${ic('star')}</span><strong>أسماء الله الحسنى</strong></a>
          <a class="h-tile" href="#/gift"><span class="ht-ic">${ic('gift')}</span><strong>الإهداء</strong></a>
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
        <div class="mushaf-topbar v12">
          <a class="m-top-btn" href="#/" aria-label="الخروج للرئيسية" title="الرئيسية">${ic('right')}</a>
          <button class="m-top-btn" id="mMenuBtn" type="button" aria-label="القائمة الجانبية">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          </button>
          <button class="m-pill-btn" id="mSurahPick" type="button"><span>${s[1]}</span><span class="m-car">▾</span></button>
          <button class="m-pill-btn gold" id="mRecPick" type="button"><span>القارئ</span><span class="m-car">▾</span></button>
          <button class="m-top-btn" id="mQuickBm" type="button" aria-label="حفظ علامة">${ic('bookmark')}</button>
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
    $('#mRecPick').onclick = openReciterSheet;
    $('#mSurahPick').onclick = () => {
      openSheet(`
        <div class="sheet-head"><h2 id="sheetTitle">اختيار السورة</h2><button class="close-btn" type="button" data-close aria-label="إغلاق">${ic('x')}</button></div>
        <div class="search-wrap" style="margin-bottom:10px">${ic('search')}<input class="input" id="msQ" type="search" placeholder="ابحث عن سورة..." autocomplete="off" /></div>
        <div class="sheet-list" id="msList"></div>`);
      const normS = (x) => x.replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
      const paint = (q = '') => {
        const nq = normS(q.trim());
        sheetBody.querySelector('#msList').innerHTML = SURAHS.filter((x) => !nq || normS(x[1]).includes(nq) || String(x[0]) === q.trim()).map((x) => `
          <button class="reciter-row" type="button" data-ms="${x[0]}" aria-pressed="${x[0] === n}">
            <span class="en-num" style="min-width:28px;font-weight:800;color:#c99a32">${x[0]}</span>
            <div class="rr-meta"><strong>سورة ${x[1]}</strong><small>${x[3]} · ${x[2]} آية</small></div>
          </button>`).join('');
        sheetBody.querySelectorAll('[data-ms]').forEach((b) => b.onclick = () => { closeSheet(); location.hash = `#/quran/${b.dataset.ms}`; });
      };
      paint();
      sheetBody.querySelector('#msQ').addEventListener('input', (e) => paint(e.target.value));
    };
    $('#mQuickBm').onclick = () => {
      const firstAyah = mushaf.querySelector('.ayah');
      const ayNum = Number(firstAyah?.dataset.a || 1);
      saveBookmarkItem({ s: n, a: ayNum, p: Number(($('#mPageMeta')?.textContent || '').match(/\d+/)?.[0] || 0) || undefined });
      drawDrawerBms();
      toast(`تم حفظ علامة على سورة ${s[1]}`);
    };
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
    if (ayahs[0]?.page && $('#mPageMeta')) {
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
  const pEl = { root: $('#player'), title: $('#pTitle'), sub: $('#pSub'), play: $('#pPlay'), prev: $('#pPrev'), next: $('#pNext'), rec: $('#pReciter'), close: $('#pClose'), art: $('#pArt'), prog: $('#pProgress') };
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
    if (pEl.root) pEl.root.classList.toggle('is-active', playing || P.loading);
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
    if (pEl.root) pEl.root.classList.remove('is-hidden');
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
  if (pEl.close) pEl.close.onclick = () => {
    audio.pause();
    try { audio.currentTime = 0; } catch {}
    P.kind = null; P.loading = false;
    if (pEl.root) pEl.root.classList.add('is-hidden');
    paintPlayer();
    toast('تم إيقاف التشغيل');
  };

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


  /* ================= v13: 200+ Official Reciters via mp3quran.net API ================= */
  let extRecitersLoaded = false;
  function mergeExternalReciters(list) {
    const existing = new Set(RECITERS.map((r) => r.n.trim()));
    let added = 0;
    for (const item of list) {
      if (!item || !item.name || !item.moshaf || !item.moshaf.length) continue;
      const nm = item.name.trim();
      if (existing.has(nm)) continue;
      const m = item.moshaf.find((x) => x.server && Number(x.surah_total) >= 100) || item.moshaf[0];
      if (!m || !m.server) continue;
      const srv = m.server.endsWith('/') ? m.server : m.server + '/';
      RECITERS.push({
        id: 'mp3q_' + item.id,
        n: nm,
        st: (m.name && m.name.includes('مجود')) ? 'مجود' : 'مرتل',
        s: srv
      });
      existing.add(nm);
      added++;
    }
    return added;
  }
  async function loadAllMp3QuranReciters(onDone) {
    if (extRecitersLoaded) { onDone && onDone(RECITERS.length); return; }
    const cached = store.get('mp3q_reciters_v1');
    if (cached && Array.isArray(cached) && cached.length > 50) {
      mergeExternalReciters(cached);
      extRecitersLoaded = true;
      onDone && onDone(RECITERS.length);
      return;
    }
    try {
      const res = await fetch('https://mp3quran.net/api/v3/reciters?language=ar');
      if (!res.ok) throw new Error('api');
      const data = await res.json();
      const list = data.reciters || [];
      if (list.length) {
        const slim = list.map((r) => ({ id: r.id, name: r.name, moshaf: (r.moshaf || []).slice(0, 1).map((m) => ({ server: m.server, surah_total: m.surah_total, name: m.name })) }));
        store.set('mp3q_reciters_v1', slim);
        mergeExternalReciters(slim);
        extRecitersLoaded = true;
        onDone && onDone(RECITERS.length);
      }
    } catch {}
  }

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
    loadAllMp3QuranReciters((cnt) => {
      const badge = app.querySelector('.section-title .en-num');
      if (badge && location.hash.startsWith('#/listen')) badge.textContent = `${cnt} قارئ`;
      if (location.hash.startsWith('#/listen') && $('#recs')) drawRecs($('#rq').value);
    });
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
            <button class="btn ghost sm mc-preview" id="adhanPreview" data-sfx-preview="adhan" type="button">${ic('play')} اسمع الآن</button>
          </div>

          <div class="mini-ctrl-card${salawatOn ? ' active' : ''}">
            <div class="mc-top">
              <span class="mc-badge${salawatOn ? ' on' : ''}">${salawatOn ? 'كل ساعة ✓' : 'كل ساعة'}</span>
              <button class="toggle-sw${salawatOn ? ' on' : ''}" id="salToggle" type="button" role="switch" aria-checked="${salawatOn}" aria-label="تفعيل أو إيقاف الصلاة على النبي كل ساعة"><i></i></button>
            </div>
            <h3>الصلاة على النبي ﷺ</h3>
            <p>${salawatOn ? 'تذكير تلقائي كل ساعة' : 'اضغط للتشغيل كل ساعة تلقائياً'}</p>
            <button class="btn ghost sm mc-preview" id="salPreview" data-sfx-preview="salawat" type="button">${ic('play')} اسمع الآن</button>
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
      if (activeSfxKind === 'adhan' && sfx && !sfx.paused) { stopInAppAlert(); return; }
      showInAppAlert('الأذان', gov.n, './adhan.mp3', 'adhan');
      if (sfx) sfx.dataset.cur = 'adhan';
    };
    $('#salPreview').onclick = () => {
      const sfx = $('#sfxAudio');
      if (activeSfxKind === 'salawat' && sfx && !sfx.paused) { stopInAppAlert(); return; }
      showInAppAlert('الصلاة على النبي ﷺ', '', './salawat.mp3', 'salawat');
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

  /* ================= Adhkar (v12 Clean Category Squares -> Dedicated Full List) ================= */
  function renderAdhkar(catKey) {
    const secs = Object.keys(window.ADHKAR || {});
    if (!catKey || !window.ADHKAR[catKey]) {
      app.innerHTML = `
        <section class="view" aria-label="الأذكار">
          <div class="section-title"><h2>الأذكار</h2><span class="en-num">${secs.length} أقسام</span></div>
          <p class="sec-sub">اختر القسم لفتح جميع الأذكار مرتبة تحت بعضها</p>
          <div class="adhkar-cat-grid">
            ${secs.map((k) => {
              const s = window.ADHKAR[k];
              const count = (s.items || []).length;
              return `
                <a class="cat-square" href="#/adhkar/${k}">
                  <span class="cs-ic">${ic(k === 'morning' || k === 'evening' ? 'sun' : k === 'sleep' ? 'moon' : 'heart')}</span>
                  <strong>${esc(s.title)}</strong>
                  <span class="cs-cnt en-num">${count}</span>
                </a>`;
            }).join('')}
          </div>
        </section>`;
      return;
    }
    const sec = window.ADHKAR[catKey];
    const items = sec.items || [];
    app.innerHTML = `
      <section class="view" aria-label="${esc(sec.title)}">
        <div class="subpage-head">
          <a class="m-top-btn" href="#/adhkar" aria-label="العودة للأقسام">${ic('right')}</a>
          <h2>${esc(sec.title)}</h2>
          <span class="cs-cnt en-num">${items.length}</span>
        </div>
        <div class="dhikr-list">
          ${items.map((d, i) => `
            <article class="card dhikr-card-v12">
              <div class="dh-top">
                <span class="dh-idx en-num">${i + 1} / ${items.length}</span>
                ${d.c ? `<span class="dh-rep en-num">${d.c}</span>` : ''}
              </div>
              <p class="dh-text">${esc(d.t)}</p>
              ${d.h || d.r ? `<small class="dh-ref">${esc(d.h ? `${d.h}${d.r ? ` — ${d.r}` : ''}` : d.r)}</small>` : ''}
              <div class="dh-actions">
                <button class="btn sm wa-btn" type="button" data-wa="${i}">${ic('wa')} مشاركة واتساب</button>
              </div>
            </article>`).join('')}
        </div>
      </section>`;
    app.querySelectorAll('[data-wa]').forEach((b) => {
      b.onclick = () => {
        const d = items[Number(b.dataset.wa)];
        shareCardAsImage({ badge: sec.title, body: d.t, title: d.h ? `${d.h} — ${d.r}` : d.r, filename: `afaq-${catKey}-${b.dataset.wa}.png` });
      };
    });
  }

  /* ================= 99 Names of Allah (v13 Compact 2-Column Grid -> Tap for Tafsir & 5D Share) ================= */
  function renderNames() {
    app.innerHTML = `
      <section class="view" aria-label="أسماء الله الحسنى">
        <div class="subpage-head">
          <a class="m-top-btn" href="#/" aria-label="الرئيسية">${ic('right')}</a>
          <h2>أسماء الله الحسنى</h2>
          <span class="cs-cnt en-num">${ASMA_ALLAH.length}</span>
        </div>
        <div class="search-wrap" style="margin-bottom:10px">${ic('search')}<input class="input" id="nq" type="search" placeholder="ابحث عن اسم أو معنى..." autocomplete="off" /></div>
        <p class="sec-sub">اضغط على أي اسم لعرض معناه الميسر ومشاركته ككارت فاخر على واتساب</p>
        <div class="names-grid-2" id="namesList"></div>
      </section>`;
    const norm = (s) => s.replace(/[\u0610-\u061A\u064B-\u065F\u0670]/g, '').replace(/[إأآا]/g, 'ا');
    const draw = (q = '') => {
      const nq = norm(q.trim());
      const rows = ASMA_ALLAH.map((x, idx) => ({ idx: idx + 1, name: x[0], meaning: x[1] }))
        .filter((x) => !nq || norm(x.name).includes(nq) || norm(x.meaning).includes(nq) || String(x.idx) === q.trim());
      $('#namesList').innerHTML = rows.map((x) => `
        <button class="name-tile-2" type="button" data-nopen="${x.idx - 1}">
          <span class="nt-num en-num">${x.idx}</span>
          <strong class="nt-title">${x.name}</strong>
        </button>`).join('') || '<p class="loading" style="grid-column:1/-1">لا توجد نتائج</p>';
      $('#namesList').querySelectorAll('[data-nopen]').forEach((b) => {
        b.onclick = () => {
          const idx = Number(b.dataset.nopen);
          const item = ASMA_ALLAH[idx];
          openSheet(`
            <div class="sheet-head"><h2 id="sheetTitle">اسم من أسماء الله الحسنى (${idx + 1})</h2><button class="close-btn" type="button" data-close aria-label="إغلاق">${ic('x')}</button></div>
            <div class="name-sheet-hero">
              <strong>${item[0]}</strong>
            </div>
            <div class="tafsir-label">المعنى والتفسير الميسر</div>
            <p class="tafsir">${esc(item[1])}</p>
            <div style="margin-top:14px">
              <button class="btn wa-btn" id="nameWaShare" type="button" style="width:100%;justify-content:center">${ic('wa')} مشاركة الكارت الفاخر على واتساب</button>
            </div>`);
          sheetBody.querySelector('#nameWaShare').onclick = () => shareCardAsImage({ kind: 'name', badge: 'أسماء الله الحسنى', body: item[0], extraBody: item[1], filename: `afaq-name-${idx + 1}.png` });
        };
      });
    };
    draw();
    $('#nq').addEventListener('input', (e) => draw(e.target.value));
  }

  /* ================= Sunan & Istikharah Prayers (v12) ================= */
  function renderSunan(key) {
    if (!key) {
      app.innerHTML = `
        <section class="view" aria-label="صلوات وسنن">
          <div class="subpage-head">
            <a class="m-top-btn" href="#/" aria-label="الرئيسية">${ic('right')}</a>
            <h2>صلوات وسنن</h2>
            <span class="cs-cnt en-num">${SUNAN_ITEMS.length}</span>
          </div>
          <div class="adhkar-cat-grid">
            ${SUNAN_ITEMS.map((it) => `
              <a class="cat-square" href="#/sunan/${it.k}">
                <span class="cs-ic">${ic('star')}</span>
                <strong>${it.t}</strong>
                <span class="cs-sub">${it.sub}</span>
              </a>`).join('')}
          </div>
        </section>`;
      return;
    }
    const it = SUNAN_ITEMS.find((x) => x.k === key) || SUNAN_ITEMS[0];
    app.innerHTML = `
      <section class="view" aria-label="${it.t}">
        <div class="subpage-head">
          <a class="m-top-btn" href="#/sunan" aria-label="العودة">${ic('right')}</a>
          <h2>${it.t}</h2>
          <span></span>
        </div>
        <div class="card">
          <h3 style="margin:0 0 10px;font-size:15px">الخطوات والكيفية</h3>
          <div class="sunan-steps">${it.steps.map((s) => `<p>${esc(s)}</p>`).join('')}</div>
        </div>
        <div class="card dhikr-card-v12">
          <div class="dh-top"><span class="wird-badge">الدعاء</span></div>
          <p class="dh-text">${esc(it.dua)}</p>
          <div class="dh-actions">
            <button class="btn sm wa-btn" id="sunanShare" type="button">${ic('wa')} مشاركة الدعاء كصورة</button>
          </div>
        </div>
      </section>`;
    $('#sunanShare').onclick = () => shareCardAsImage({ badge: it.t, body: it.dua, filename: `afaq-${it.k}.png` });
  }

  /* ================= Royal Circular Medallion + 10 Handcrafted Tasbih Themes (v13) ================= */
  const TASBIH_THEMES = [
    { id: 'emerald', name: 'زمردي وذهبي', b1: '#2fa384', b2: '#0a5541', b3: '#031d16', g1: '#fff0b0', g2: '#d8aa42', g3: '#7c5910', arc: '#e6be58', m1: '#16755b', m2: '#06362a', m3: '#021a14', txt: '#f3d277' },
    { id: 'pearl', name: 'لؤلؤي أبيض', b1: '#ffffff', b2: '#e2e6e9', b3: '#9ba3aa', g1: '#fff4c8', g2: '#d4a63c', g3: '#8c6614', arc: '#c99a32', m1: '#f9f6ee', m2: '#e5dac3', m3: '#bfae8e', txt: '#06362a' },
    { id: 'amber', name: 'عنبر وكهرمان', b1: '#ffcf6b', b2: '#c97b16', b3: '#5c2f00', g1: '#fff1b8', g2: '#f0b840', g3: '#945e08', arc: '#e0a02b', m1: '#b86c14', m2: '#6b3805', m3: '#361a00', txt: '#ffe699' },
    { id: 'sapphire', name: 'كحلي ملكي', b1: '#4a7ec7', b2: '#1b3f7a', b3: '#091833', g1: '#eef4ff', g2: '#bcc7d6', g3: '#687382', arc: '#9bbbf0', m1: '#275299', m2: '#122c59', m3: '#08142b', txt: '#e4eeff' },
    { id: 'oud', name: 'خشب عود', b1: '#9c6b45', b2: '#5c381f', b3: '#29170b', g1: '#f7d89c', g2: '#c99640', g3: '#734d12', arc: '#d6a44e', m1: '#784c2b', m2: '#422714', m3: '#211208', txt: '#f5dba0' },
    { id: 'ruby', name: 'عقيق أحمر', b1: '#d9535c', b2: '#8a1f28', b3: '#3d090e', g1: '#ffebc2', g2: '#d9a441', g3: '#7d540f', arc: '#e8b658', m1: '#a82a34', m2: '#5c1118', m3: '#2e060a', txt: '#ffe6ab' },
    { id: 'turquoise', name: 'فيروزي', b1: '#56d6cf', b2: '#128a86', b3: '#063d3b', g1: '#e6fffe', g2: '#7bd6d2', g3: '#1e6e6b', arc: '#37bab4', m1: '#199e99', m2: '#0b5c59', m3: '#042e2c', txt: '#e8fffe' },
    { id: 'rose', name: 'وردي كوارتز', b1: '#f5b8c7', b2: '#c96f89', b3: '#6e2c40', g1: '#fff1cc', g2: '#deb057', g3: '#8a621a', arc: '#d995a9', m1: '#d47c96', m2: '#8f4158', m3: '#4a1d2b', txt: '#fff0f4' },
    { id: 'onyx', name: 'أونيكس أسود', b1: '#5c6166', b2: '#232629', b3: '#090a0b', g1: '#fff2bd', g2: '#d9ab3f', g3: '#75530b', arc: '#e6be58', m1: '#31353a', m2: '#16181a', m3: '#070809', txt: '#f3d277' },
    { id: 'sand', name: 'رملي كريمي', b1: '#f2e4c9', b2: '#c4ab82', b3: '#735f3e', g1: '#55ab90', g2: '#0f634c', g3: '#05291f', arc: '#0f634c', m1: '#d9c39c', m2: '#a68c60', m3: '#635032', txt: '#06362a' }
  ];

  function playBeadClack() {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.06);
    } catch {}
  }

  function renderTasbih() {
    const rawItems = window.TASBIH_ITEMS || ['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', 'الْحَمْدُ لِلَّهِ', 'اللَّهُ أَكْبَرُ', 'أَسْتَغْفِرُ اللَّهَ', 'لَا إِلَٰهَ إِلَّا اللَّهُ', 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ'];
    const items = rawItems.map((x) => (typeof x === 'string' ? x : (x && (x.t || x.text || x.label)) || ''));
    let curIdx = store.get('tIdx', 0) % items.length;
    let total = store.get('tTotal', 0);
    let session = store.get('tSession', 0);
    let target = store.get('tTarget', 33);
    let soundOn = store.get('tSound', true);
    let vibOn = store.get('tVib', false);
    let themeIdx = store.get('tTheme', 0) % TASBIH_THEMES.length;
    const th = TASBIH_THEMES[themeIdx];
    const beadCount = 33;
    let angle = (session % beadCount) * (360 / beadCount);

    const drawBeadsSvg = () => {
      const beads = [];
      for (let i = 0; i < beadCount; i++) {
        const a = (i / beadCount) * Math.PI * 2 - Math.PI / 2;
        const cx = 150 + Math.cos(a) * 124;
        const cy = 150 + Math.sin(a) * 124;
        const isGold = i % 11 === 0;
        beads.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${isGold ? 9.5 : 7.8}" fill="url(#${isGold ? 'bgGold' : 'bgEmerald'})" />`);
      }
      return beads.join('');
    };

    const pct = target > 0 ? Math.min(100, ((session % target) || (session > 0 && session % target === 0 ? target : 0)) / target * 100) : 100;
    const shownCount = target > 0 ? ((session % target) || (session > 0 && session % target === 0 ? target : 0)) : session;
    const circ = 2 * Math.PI * 96;
    const dashOff = circ - (pct / 100) * circ;

    app.innerHTML = `
      <section class="view tasbih-v12" aria-label="السبحة">
        <div class="subpage-head">
          <button class="m-top-btn" id="tSoundBtn" type="button" aria-label="صوت الخرز">${soundOn ? '🔊' : '🔇'}</button>
          <h2>السبحة</h2>
          <button class="m-top-btn" id="tVibBtn" type="button" aria-label="اهتزاز خفيف" title="اهتزاز خفيف">${vibOn ? '📳' : '📴'}</button>
        </div>

        <button class="dhikr-select-pill" id="tDhikrBtn" type="button">
          <span id="tDhikrTxt">${esc(items[curIdx])}</span>
          <span>▾</span>
        </button>

        <div class="tasbih-theme-bar">
          <button class="t-theme-btn" id="tThemeNext" type="button">تغيير السبحة: <strong>${th.name}</strong> (${themeIdx + 1}/10)</button>
        </div>

        <div class="medallion-stage">
          <svg class="beads-halo" viewBox="0 0 300 300" aria-hidden="true">
            <defs>
              <radialGradient id="bgEmerald" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stop-color="${th.b1}"/><stop offset="55%" stop-color="${th.b2}"/><stop offset="100%" stop-color="${th.b3}"/>
              </radialGradient>
              <radialGradient id="bgGold" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stop-color="${th.g1}"/><stop offset="55%" stop-color="${th.g2}"/><stop offset="100%" stop-color="${th.g3}"/>
              </radialGradient>
            </defs>
            <g id="beadsRing" style="transform-origin:150px 150px;transform:rotate(${angle}deg);transition:transform 0.24s cubic-bezier(0.22,1,0.36,1)">
              ${drawBeadsSvg()}
            </g>
            <circle cx="150" cy="150" r="96" fill="none" stroke="rgba(201,154,50,0.22)" stroke-width="8"/>
            <circle id="tProgArc" cx="150" cy="150" r="96" fill="none" stroke="${th.arc}" stroke-width="8" stroke-linecap="round"
              stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 150 150)" style="transition:stroke-dashoffset 0.2s ease"/>
          </svg>
          <button class="medallion-tap" id="tTap" type="button" aria-label="اضغط للتسبيح"
            style="border-color:${th.arc};background:radial-gradient(circle at 32% 28%, ${th.m1}, ${th.m2} 68%, ${th.m3})">
            <strong class="en-num" id="tShown" style="color:${th.txt}">${shownCount}</strong>
            <span id="tSubLbl" style="color:${th.txt}">${target > 0 ? `من ${target}` : `المجموع ${total}`}</span>
          </button>
        </div>

        <div class="t-controls-row">
          <button class="m-top-btn" id="tReset" type="button" aria-label="تصفير الجلسة">↻</button>
          <div class="t-target-pills">
            ${[[33,'33'],[100,'100'],[0,'∞']].map(([v,lbl]) => `<button type="button" data-tgt="${v}" class="${target===v?'on':''}">${lbl}</button>`).join('')}
          </div>
          <span class="t-total-badge en-num" id="tTotalLbl">الإجمالي: ${total}</span>
        </div>

        <div class="section-title" style="margin-top:16px"><h2>الإنجازات</h2></div>
        <div class="medals-v12">
          ${[
            { goal: 1000, title: '1000 برونزي', sub: 'تسبيح 1,000 مرة · جائزة برونزية', cls: 'bronze' },
            { goal: 5000, title: '5000 زمردي', sub: 'تسبيح 5,000 مرة · جائزة زمردية', cls: 'emerald' },
            { goal: 10000, title: '10000 ذهبي', sub: 'تسبيح 10,000 مرة · جائزة ذهبية', cls: 'gold' }
          ].map((m) => `
            <div class="medal-row ${m.cls}${total >= m.goal ? ' done' : ''}">
              <span class="medal-disc"></span>
              <div class="mr-info"><strong>${m.title}</strong><small>${m.sub}</small></div>
              ${total >= m.goal ? `<button class="btn sm wa-btn" type="button" data-mshare="${m.goal}">${ic('wa')}</button>` : `<span class="en-num mr-pct">${Math.min(99, Math.round(total / m.goal * 100))}%</span>`}
            </div>`).join('')}
        </div>
      </section>`;

    const updateUI = () => {
      const sc = target > 0 ? ((session % target) || (session > 0 && session % target === 0 ? target : 0)) : session;
      const p = target > 0 ? (sc / target) * 100 : 100;
      $('#tShown').textContent = String(sc);
      $('#tSubLbl').textContent = target > 0 ? `من ${target}` : `المجموع ${total}`;
      $('#tTotalLbl').textContent = `الإجمالي: ${total}`;
      $('#tProgArc').setAttribute('stroke-dashoffset', String(circ - (p / 100) * circ));
      $('#beadsRing').style.transform = `rotate(${angle}deg)`;
    };

    $('#tTap').onclick = () => {
      session += 1; total += 1; angle += 360 / beadCount;
      store.set('tSession', session); store.set('tTotal', total);
      if (soundOn) playBeadClack();
      if (vibOn && navigator.vibrate) try { navigator.vibrate(10); } catch {}
      updateUI();
      if (target > 0 && session % target === 0) toast(`ما شاء الله! أتممت ${target} تسبيحة`);
    };
    $('#tThemeNext').onclick = () => {
      themeIdx = (themeIdx + 1) % TASBIH_THEMES.length;
      store.set('tTheme', themeIdx);
      renderTasbih();
      toast(`سبحة: ${TASBIH_THEMES[themeIdx].name}`);
    };
    $('#tReset').onclick = () => { session = 0; angle = 0; store.set('tSession', 0); updateUI(); toast('تم تصفير الجلسة'); };
    $('#tSoundBtn').onclick = () => { soundOn = !soundOn; store.set('tSound', soundOn); $('#tSoundBtn').textContent = soundOn ? '🔊' : '🔇'; };
    $('#tVibBtn').onclick = () => { vibOn = !vibOn; store.set('tVib', vibOn); $('#tVibBtn').textContent = vibOn ? '📳' : '📴'; toast(vibOn ? 'اهتزاز خفيف مفعّل' : 'تم إيقاف الاهتزاز'); };
    $('#tDhikrBtn').onclick = () => {
      openSheet(`<div class="sheet-head"><h2 id="sheetTitle">اختر الذكر</h2><button class="close-btn" type="button" data-close>${ic('x')}</button></div>
        <div class="sheet-list">${items.map((txt, i) => `<button class="reciter-row" type="button" data-di="${i}" aria-pressed="${i===curIdx}"><strong>${esc(txt)}</strong></button>`).join('')}</div>`);
      sheetBody.querySelectorAll('[data-di]').forEach((b) => b.onclick = () => { curIdx = Number(b.dataset.di); store.set('tIdx', curIdx); $('#tDhikrTxt').textContent = items[curIdx]; closeSheet(); });
    };
    app.querySelectorAll('[data-tgt]').forEach((b) => b.onclick = () => { target = Number(b.dataset.tgt); store.set('tTarget', target); renderTasbih(); });
    app.querySelectorAll('[data-mshare]').forEach((b) => b.onclick = () => {
      const g = b.dataset.mshare;
      shareCardAsImage({ badge: 'إنجاز في التسبيح', body: `أتممت ${g} تسبيحة بفضل الله`, title: 'اللهم اجعلها صدقة جارية', filename: `afaq-medal-${g}.png` });
    });
  }

  /* ================= Smart Khatmah (Clear & English Digits) ================= */
  function renderKhatmah() {
    const plan = store.get('khatmah', { days: 30, doneDays: 0, label: '30 يوماً' });
    const perDay = Math.ceil(604 / plan.days);
    const start = Math.min(604, plan.doneDays * perDay + 1);
    const end = Math.min(604, (plan.doneDays + 1) * perDay);
    const pct = Math.min(100, Math.round((plan.doneDays / plan.days) * 100));
    const timePresets = [
      { days: 302, label: '10 دقائق / يوم', sub: '2 صفحة يومياً' },
      { days: 202, label: '15 دقيقة / يوم', sub: '3 صفحات يومياً' },
      { days: 151, label: '20 دقيقة / يوم', sub: '4 صفحات يومياً' },
      { days: 101, label: '30 دقيقة / يوم', sub: '6 صفحات يومياً' },
      { days: 51, label: 'ساعة / يوم', sub: '12 صفحة يومياً' }
    ];
    const dayPresets = [15, 30, 60];

    app.innerHTML = `
      <section class="view" aria-label="الختمة والورد اليومي">
        <div class="subpage-head">
          <a class="m-top-btn" href="#/" aria-label="الرئيسية">${ic('right')}</a>
          <h2>الختمة والورد اليومي</h2>
          <span></span>
        </div>

        <div class="card khatmah-ring-wrap">
          <div class="khatmah-ring" style="--pct:${pct}">
            <div class="khatmah-ring-in"><strong>${pct}%</strong><span>مكتمل</span></div>
          </div>
          <p class="k-explain">تقرأ يومياً <strong>${perDay}</strong> صفحة لتختم <strong>604</strong> صفحة في <strong>${plan.days}</strong> يوم</p>
          <p class="k-range">ورد اليوم: من صفحة <strong>${start}</strong> إلى صفحة <strong>${end}</strong></p>
          <div class="btn-grid-2">
            <button class="btn gold" id="kDone" type="button">تمت قراءة ورد اليوم ✓</button>
            <a class="btn ghost" href="#/quran/${approxSurahFromPage(start)}">${ic('book')} ابدأ القراءة</a>
          </div>
          <button class="btn ghost sm" id="kReset" type="button" style="margin-top:8px;width:100%">بدء ختمة جديدة</button>
        </div>

        <div class="card">
          <h3 style="margin:0 0 8px;font-size:15px">اختر حسب وقتك المتاح يومياً</h3>
          <p style="margin:0 0 10px;font-size:12px;opacity:.76">مُقدّر على متوسط قراءة صفحة واحدة كل 5 دقائق بهدوء وتدبّر</p>
          <div class="time-preset-grid">
            ${timePresets.map((p) => `
              <button class="tp-chip${plan.days === p.days ? ' on' : ''}" type="button" data-days="${p.days}" data-lbl="${p.label}">
                <strong>${p.label}</strong>
                <small>${p.sub} · ${p.days} يوم</small>
              </button>`).join('')}
          </div>
          <h3 style="margin:14px 0 8px;font-size:14px">أو اختر مدة الختمة بالأيام</h3>
          <div class="chips">
            ${dayPresets.map((d) => `<button class="chip" type="button" data-days="${d}" data-lbl="${d} يوم" aria-pressed="${plan.days === d}">${d} يوم</button>`).join('')}
          </div>
        </div>
      </section>`;

    $('#kDone').onclick = () => { if (plan.doneDays >= plan.days) return; plan.doneDays += 1; store.set('khatmah', plan); toast('تقبل الله منك!'); renderKhatmah(); };
    $('#kReset').onclick = () => { store.set('khatmah', { days: plan.days, doneDays: 0, label: plan.label }); toast('بدأت ختمة جديدة'); renderKhatmah(); };
    app.querySelectorAll('[data-days]').forEach((b) => b.onclick = () => {
      const d = Number(b.dataset.days);
      store.set('khatmah', { days: d, doneDays: 0, label: b.dataset.lbl || `${d} يوم` });
      toast(`تم ضبط الورد: ${Math.ceil(604 / d)} صفحة يومياً`);
      renderKhatmah();
    });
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
