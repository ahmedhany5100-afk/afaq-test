(() => {
  'use strict';

  /* ================= Central Config (تحديث الرابط من هنا فقط) ================= */
  const APP_URL = 'https://afaq-alsirah.vercel.app';
  const APP_HOST = APP_URL.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const DEV_NAME = 'Ahmed Abohany';
  const DEV_WA_PHONE = '201017197034';
  const DEV_WA_MSG = 'السلام عليكم ورحمة الله وبركاته، جزاك الله خيراً على تطبيق آفاق السيرة (صدقة جارية)، عندي ملاحظة أو اقتراح بسيط:';

  /* ================= Helpers ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app');
  const audio = $('#audio');
  const sfxAudio = $('#sfxAudio');
  const ar = (n) => Number(n).toLocaleString('ar-EG');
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
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
  };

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
    left: '<path d="m15 18-6-6 6-6"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    wa: '<path d="M20.5 3.5A11.8 11.8 0 0 0 12 0C5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6A12 12 0 0 0 12 24c6.6 0 12-5.4 12-12 0-3.2-1.2-6.2-3.5-8.5zM12 22c-1.8 0-3.6-.5-5.1-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A10 10 0 1 1 12 22zm5.5-7.4c-.3-.2-1.8-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-1 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" fill="currentColor" stroke="none"/>'
  };
  const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

  /* ================= In-App Notifications Only (No OS/header popups) ================= */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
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
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); toast('تم النسخ بنجاح'); } catch { toast('تعذر النسخ'); }
  }
  const signature = () => `\n\nصدقة جارية • تطبيق آفاق السيرة\n${APP_URL}`;

  /* ================= Canvas Card Image Generator (PNG Share to WhatsApp) ================= */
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
      if (w === '\n') {
        if (line.trim()) lines.push(line.trim());
        line = '';
        continue;
      }
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line.trim());
        line = w;
      } else {
        line = test;
      }
    }
    if (line.trim()) lines.push(line.trim());
    return lines;
  }

  async function renderCardPng({ kind = 'default', badge = '', title = '', body = '', extraLabel = '', extraBody = '', recipient = '', tier = 'gold', filename = 'afaq-card.png' }) {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch {}
    }
    const W = 1080;
    const H = kind === 'gift' ? 1350 : 1280;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';

    // Background gradient matching app identity / achievement tier
    const bg = ctx.createRadialGradient(W / 2, H * 0.28, 60, W / 2, H / 2, H * 0.72);
    if (kind === 'achievement') {
      if (tier === 'gold') { bg.addColorStop(0, '#f7dd87'); bg.addColorStop(0.55, '#c99629'); bg.addColorStop(1, '#8c6514'); }
      else if (tier === 'bronze') { bg.addColorStop(0, '#db9c6c'); bg.addColorStop(0.55, '#96562b'); bg.addColorStop(1, '#5e3315'); }
      else { bg.addColorStop(0, '#229671'); bg.addColorStop(0.55, '#0b523d'); bg.addColorStop(1, '#04271d'); }
    } else {
      bg.addColorStop(0, '#0d5945');
      bg.addColorStop(0.6, '#06362a');
      bg.addColorStop(1, '#031c15');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle geometric lattice
    ctx.save();
    ctx.strokeStyle = kind === 'achievement' ? 'rgba(255,255,255,0.08)' : 'rgba(224,184,76,0.08)';
    ctx.lineWidth = 2;
    for (let x = 0; x < W + 140; x += 140) {
      for (let y = 0; y < H + 140; y += 140) {
        ctx.beginPath();
        ctx.moveTo(x, y - 55); ctx.lineTo(x + 55, y); ctx.lineTo(x, y + 55); ctx.lineTo(x - 55, y);
        ctx.closePath(); ctx.stroke();
      }
    }
    ctx.restore();

    // Ornate double gold frame
    const goldColor = kind === 'achievement' && tier === 'gold' ? '#fff3bf' : '#e0b84c';
    ctx.strokeStyle = goldColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(38, 38, W - 76, H - 76);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(56, 56, W - 112, H - 112);

    // Corner diamonds
    const corners = [[56, 56], [W - 56, 56], [56, H - 56], [W - 56, H - 56]];
    ctx.fillStyle = goldColor;
    for (const [cx, cy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 16); ctx.lineTo(cx + 16, cy); ctx.lineTo(cx, cy + 16); ctx.lineTo(cx - 16, cy);
      ctx.closePath(); ctx.fill();
    }

    // Logo emblem at top
    const logo = await loadLogoImg();
    const logoY = 165;
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, logoY, 74, 0, Math.PI * 2);
    ctx.fillStyle = '#06362a';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = goldColor;
    ctx.stroke();
    ctx.clip();
    if (logo) ctx.drawImage(logo, W / 2 - 74, logoY - 74, 148, 148);
    ctx.restore();

    const textPrimary = kind === 'achievement' && tier === 'gold' ? '#2c1e03' : '#fbf3de';
    const textGold = kind === 'achievement' && tier === 'gold' ? '#3d2804' : '#e9c761';

    if (kind === 'gift') {
      ctx.fillStyle = textGold;
      ctx.font = '700 66px Amiri, serif';
      ctx.fillText('آفاق السيرة', W / 2, 330);
      ctx.font = '700 40px Cairo, sans-serif';
      ctx.fillText('إهداء محبة في الله', W / 2, 405);

      ctx.strokeStyle = 'rgba(224,184,76,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(220, 455); ctx.lineTo(W - 220, 455); ctx.stroke();

      ctx.fillStyle = '#f9dfa0';
      ctx.font = '700 58px Amiri, serif';
      const toText = recipient ? `إلى: ${recipient}` : 'إلى من أحببت له الخير';
      const toLines = wrapArabicLines(ctx, toText, W - 180).slice(0, 3);
      let y = 555;
      for (const ln of toLines) { ctx.fillText(ln, W / 2, y); y += 84; }

      ctx.strokeStyle = 'rgba(224,184,76,0.75)';
      ctx.beginPath(); ctx.moveTo(260, y + 10); ctx.lineTo(W - 260, y + 10); ctx.stroke();

      ctx.fillStyle = '#fbf3de';
      ctx.font = '600 38px Cairo, sans-serif';
      const msgLines = wrapArabicLines(ctx, '«أحببت لك الخير فشاركتك تطبيق آفاق السيرة — نسألكم الدعاء بظهر الغيب.»', W - 200);
      let my = Math.max(y + 95, 760);
      for (const ln of msgLines) { ctx.fillText(ln, W / 2, my); my += 64; }
    } else if (kind === 'achievement') {
      ctx.fillStyle = textPrimary;
      ctx.font = '700 46px Cairo, sans-serif';
      ctx.fillText('تطبيق آفاق السيرة', W / 2, 315);
      ctx.font = '800 54px Amiri, serif';
      ctx.fillText(title || 'كارت الإنجاز', W / 2, 420);
      ctx.font = '800 156px Cairo, sans-serif';
      ctx.fillText(body, W / 2, 650);
      ctx.font = '700 44px Cairo, sans-serif';
      ctx.fillText(badge || '', W / 2, 745);
      if (extraBody) {
        ctx.font = '600 34px Cairo, sans-serif';
        ctx.fillText(extraBody, W / 2, 835);
      }
    } else {
      ctx.fillStyle = textGold;
      ctx.font = '700 42px Cairo, sans-serif';
      ctx.fillText('تطبيق آفاق السيرة', W / 2, 305);

      if (badge) {
        ctx.font = '700 32px Cairo, sans-serif';
        ctx.fillStyle = 'rgba(243,215,127,0.92)';
        ctx.fillText(badge, W / 2, 365);
      }

      let y = badge ? 450 : 410;
      const maxW = W - 180;
      ctx.fillStyle = textPrimary;
      const mainSize = body.length > 260 ? 36 : body.length > 140 ? 44 : body.length > 70 ? 52 : 64;
      ctx.font = `700 ${mainSize}px Amiri, serif`;
      const mainLines = wrapArabicLines(ctx, body, maxW).slice(0, 9);
      const lineH = Math.round(mainSize * 1.55);
      for (const ln of mainLines) {
        ctx.fillText(ln, W / 2, y);
        y += lineH;
      }

      if (extraBody) {
        y += 20;
        ctx.strokeStyle = 'rgba(224,184,76,0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(260, y); ctx.lineTo(W - 260, y); ctx.stroke();
        y += 48;
        if (extraLabel) {
          ctx.fillStyle = textGold;
          ctx.font = '700 30px Cairo, sans-serif';
          ctx.fillText(extraLabel, W / 2, y);
          y += 48;
        }
        ctx.fillStyle = 'rgba(251,243,222,0.92)';
        ctx.font = '600 30px Cairo, sans-serif';
        const exLines = wrapArabicLines(ctx, extraBody, maxW).slice(0, 5);
        for (const ln of exLines) {
          ctx.fillText(ln, W / 2, y);
          y += 46;
        }
      } else if (title) {
        ctx.fillStyle = textGold;
        ctx.font = '600 32px Cairo, sans-serif';
        ctx.fillText(title, W / 2, Math.min(y + 42, H - 255));
      }
    }

    // Bottom Gold Plaque (صدقة جارية + رابط التطبيق)
    const pW = W - 180, pH = 152, pX = 90, pY = H - 220;
    const plaque = ctx.createLinearGradient(pX, pY, pX + pW, pY + pH);
    plaque.addColorStop(0, '#f3d474');
    plaque.addColorStop(0.5, '#d5a437');
    plaque.addColorStop(1, '#ecc860');
    ctx.fillStyle = plaque;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(pX, pY, pW, pH, 22);
    else ctx.rect(pX, pY, pW, pH);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff0b8';
    ctx.stroke();

    ctx.fillStyle = '#122820';
    ctx.font = '800 38px Cairo, sans-serif';
    ctx.fillText('✦ تطبيق آفاق السيرة ✦', W / 2, pY + 56);
    ctx.font = '700 32px Cairo, sans-serif';
    ctx.fillText('صدقة جارية', W / 2, pY + 100);
    ctx.font = '700 24px Cairo, sans-serif';
    ctx.fillText(APP_HOST, W / 2, pY + 136);

    return new Promise((resolve) => canvas.toBlob((blob) => resolve({ blob, filename }), 'image/png', 0.95));
  }

  async function shareCardAsImage(opts, shortFallbackText) {
    toast('جارٍ تجهيز صورة الكارت…');
    try {
      const { blob, filename } = await renderCardPng(opts);
      if (!blob) throw new Error('blob');
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          text: shortFallbackText || `صدقة جارية • ${APP_HOST}`
        });
        return;
      }
      // Fallback: auto-download image + open WhatsApp with short text
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast('تم حفظ صورة الكارت — أرفقها في واتساب');
      shareWhatsAppText(shortFallbackText || `تطبيق آفاق السيرة — صدقة جارية\n${APP_URL}`);
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      shareWhatsAppText(shortFallbackText || `تطبيق آفاق السيرة — صدقة جارية\n${APP_URL}`);
    }
  }

  /* ================= Data & Reciters (One card per reciter) ================= */
  const SURAHS = window.SURAHS;
  const surahName = (n) => SURAHS[n - 1][1];

  // الأولوية: الشيخ السيد سعيد، الشيخ حسن صالح، الشيخ محمود الشحات أنور
  // بطاقة واحدة فقط لكل قارئ — التبديل بين مجود/مرتل داخل صفحة القارئ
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
  const reciterStyleKey = (r) => {
    if (!r.styles) return '';
    return store.get('rstyle:' + r.id, r.styles[0].k);
  };
  const reciterBase = (r) => {
    if (!r.styles) return r.s || '';
    const k = reciterStyleKey(r);
    return (r.styles.find((x) => x.k === k) || r.styles[0]).s;
  };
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
    { r: 'tasbih', n: 'التسبيح', i: 'tasbih' },
    { r: 'gift', n: 'الإهداء', i: 'gift' }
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
    else if (view === 'tasbih') renderTasbih();
    else if (view === 'khatmah') renderKhatmah();
    else if (view === 'gift') renderGift();
    else renderHome();
  }
  window.addEventListener('hashchange', () => { if (sheet.open) closeSheet(); route(); });

  /* ================= Prayer Data & Adhan / Salawat Timers ================= */
  const PRAYERS = [
    ['Fajr', 'الفجر', 'moon'], ['Sunrise', 'الشروق', 'sun'], ['Dhuhr', 'الظهر', 'sun'],
    ['Asr', 'العصر', 'sun'], ['Maghrib', 'المغرب', 'moon'], ['Isha', 'العشاء', 'moon']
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
    const out = { t: j.data.timings, hijri: `${ar(j.data.date.hijri.day)} ${j.data.date.hijri.month.ar} ${ar(j.data.date.hijri.year)} هـ` };
    store.set(cacheKey, out);
    store.set('pt:last', out);
    lastTimings = out;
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

  // Background In-App Adhan & Salawat reminder checker
  let salawatTimer = null;
  let lastAdhanKey = '';
  function scheduleSalawat() {
    if (salawatTimer) { clearInterval(salawatTimer); salawatTimer = null; }
    const on = store.get('salawatOn', false);
    const mins = Number(store.get('salawatMin', 30));
    if (!on || !mins) return;
    salawatTimer = setInterval(() => {
      showInAppAlert('صلِّ على النبي ﷺ', 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', './salawat.mp3');
    }, mins * 60 * 1000);
  }
  function checkAdhanTick() {
    if (!store.get('adhanOn', false) || !lastTimings) return;
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const dkey = `${now.getDate()}-${now.getMonth() + 1}-${hhmm}`;
    if (lastAdhanKey === dkey) return;
    for (const [k, n] of PRAYERS) {
      if (k === 'Sunrise') continue;
      if (lastTimings.t[k] && lastTimings.t[k].slice(0, 5) === hhmm) {
        lastAdhanKey = dkey;
        const file = k === 'Fajr' ? './adhan-fajr.mp3' : './adhan.mp3';
        showInAppAlert(`حان وقت صلاة ${n}`, `${currentGov().n} — حيَّ على الصلاة`, file);
        break;
      }
    }
  }
  setInterval(checkAdhanTick, 15000);

  /* ================= Home ================= */
  function renderHome() {
    const bm = store.get('bookmark');
    const lp = store.get('lastPlay');
    const v = VERSES[Math.floor(Date.now() / 864e5) % VERSES.length];
    const gov = currentGov();
    const isFriday = new Date().getDay() === 5;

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
          <a class="loc" href="#/prayer">${ic('pin')}<span>${esc(gov.n)} · عرض المواقيت والقبلة</span></a>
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
          <div><strong>أكمل القراءة</strong><span>سورة ${surahName(bm.s)} — الآية ${ar(bm.a)}${bm.p ? ` · صفحة ${ar(bm.p)}` : ''}</span></div>
          ${ic('left')}
        </a>` : ''}

        ${lp && lp.s ? `
        <button class="card resume" id="resumeListen" type="button" style="width:100%;text-align:right">
          <span class="ic">${ic('headphones')}</span>
          <div><strong>متابعة الاستماع</strong><span>سورة ${surahName(lp.s)} · ${esc(reciter(lp.r).n)}${lp.t > 3 ? ` · ${fmtMMSS(lp.t)}` : ''}</span></div>
          ${ic('play')}
        </button>` : ''}

        <div class="shortcuts">
          <a class="shortcut" href="#/quran"><span class="ic">${ic('book')}</span><strong>المصحف</strong><span>فهرس السور والتفسير</span></a>
          <a class="shortcut" href="#/listen"><span class="ic">${ic('headphones')}</span><strong>القراء والإذاعة</strong><span>تلاوات وبث مباشر</span></a>
          <a class="shortcut" href="#/prayer"><span class="ic">${ic('compass')}</span><strong>القبلة والأذان</strong><span>البوصلة والتذكيرات</span></a>
          <a class="shortcut" href="#/khatmah"><span class="ic">${ic('target')}</span><strong>الختمة الذكية</strong><span>ورد يومي وتقدم</span></a>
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

    $('#vShare').onclick = () => shareCardAsImage({
      badge: 'آية اليوم',
      body: `﴿${v[0]}﴾`,
      title: v[1],
      filename: 'afaq-verse-of-day.png'
    }, `﴿${v[0]}﴾ — صدقة جارية • ${APP_HOST}`);

    $('#resumeListen')?.addEventListener('click', () => {
      playSurah(lp.s, lp.r, lp.t || 0);
    });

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

  /* ================= Quran Index ================= */
  function renderIndex() {
    const bm = store.get('bookmark');
    app.innerHTML = `
      <section class="view" aria-label="فهرس السور">
        <div class="section-title"><h2>فهرس السور</h2><span>${ar(114)} سورة</span></div>
        ${bm ? `<a class="card resume" href="#/quran/${bm.s}/${bm.a}"><span class="ic">${ic('bookmark')}</span><div><strong>علامة التوقف المحفوظة</strong><span>سورة ${surahName(bm.s)} — الآية ${ar(bm.a)}${bm.p ? ` · صفحة ${ar(bm.p)}` : ''}</span></div>${ic('left')}</a>` : ''}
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

  /* ================= Reader & Tafsir ================= */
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
    const lightPaper = store.get('mushafLight', false);
    store.set('lastSurah', n);
    app.innerHTML = `
      <section class="view" aria-label="سورة ${s[1]}">
        <div class="reader-head">
          <a class="btn ghost sm" href="#/quran">${ic('right')} الفهرس</a>
          <div class="size-ctrl" role="group" aria-label="التحكم في القراءة">
            <button type="button" id="fMinus" aria-label="تصغير الخط">−</button>
            <button type="button" id="fPlus" aria-label="تكبير الخط">+</button>
            <button type="button" id="mTheme" aria-label="تبديل خلفية المصحف">${lightPaper ? '🌙' : '☀'}</button>
          </div>
          <button class="btn gold sm" type="button" id="listenSurah">${ic('headphones')} استمع</button>
        </div>
        <div class="surah-banner">سورة ${s[1]}<small>${s[3]} · ${ar(s[2])} آية</small></div>
        ${n !== 1 && n !== 9 ? `<p class="bismillah">${BISM}</p>` : ''}
        <div class="mushaf${lightPaper ? ' light-paper' : ''}" id="mushaf"><div class="loading"><div class="spinner"></div>جارٍ تحميل السورة…</div></div>
        <p class="ref" style="text-align:center">اضغط على أي آية لعرض التفسير الميسر ومشاركتها كصورة أو حفظ علامة</p>
        <div class="reader-nav">
          ${n > 1 ? `<a class="btn ghost sm" href="#/quran/${n - 1}">${ic('right')} سورة ${surahName(n - 1)}</a>` : '<span></span>'}
          ${n < 114 ? `<a class="btn ghost sm" href="#/quran/${n + 1}">سورة ${surahName(n + 1)} ${ic('left')}</a>` : '<span></span>'}
        </div>
      </section>`;

    const mushaf = $('#mushaf');
    let size = store.get('qsize', 27);
    const applySize = () => mushaf.style.setProperty('--qsize', size + 'px');
    applySize();
    $('#fMinus').onclick = () => { size = Math.max(18, size - 2); store.set('qsize', size); applySize(); };
    $('#fPlus').onclick = () => { size = Math.min(40, size + 2); store.set('qsize', size); applySize(); };
    $('#mTheme').onclick = () => {
      const next = !store.get('mushafLight', false);
      store.set('mushafLight', next);
      mushaf.classList.toggle('light-paper', next);
      $('#mTheme').textContent = next ? '🌙' : '☀';
    };
    $('#listenSurah').onclick = () => playSurah(n);

    let ayahs;
    try { ayahs = await loadSurah(n); }
    catch {
      mushaf.innerHTML = `<div class="loading">تعذر تحميل السورة. تأكد من الاتصال بالإنترنت.<br><br><button class="btn gold sm" type="button" id="retry">إعادة المحاولة</button></div>`;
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
        <button class="btn wa-btn" type="button" id="aWa">${ic('wa')} مشاركة الآية والتفسير كصورة</button>
        <button class="btn gold" type="button" id="aBm">${ic('bookmark')} حفظ علامة التوقف</button>
        <button class="btn ghost" type="button" id="aCopy">${ic('copy')} نسخ</button>
      </div>`);
    const text = `﴿${a.text}﴾\n[سورة ${surahName(n)} - الآية ${a.n}]\n\nالتفسير الميسر:\n${a.tafsir}` + signature();
    $('#aWa').onclick = () => shareCardAsImage({
      badge: `سورة ${surahName(n)} — الآية ${ar(a.n)}`,
      body: `﴿${a.text}﴾`,
      extraLabel: 'التفسير الميسر',
      extraBody: a.tafsir,
      filename: `afaq-ayah-${n}-${a.n}.png`
    }, `﴿${a.text}﴾ [سورة ${surahName(n)} : ${a.n}] — صدقة جارية`);
    $('#aCopy').onclick = () => copyText(text);
    $('#aBm').onclick = () => {
      store.set('bookmark', { s: n, a: a.n, p: a.page });
      onBookmark();
      toast('تم حفظ علامة التوقف');
      closeSheet();
    };
  }

  /* ================= Audio Player & Resume Playback ================= */
  const P = {
    kind: null,
    reciterId: store.get('reciter', 'sayed'),
    surah: store.get('playSurah', 1),
    radio: null,
    radioUrlIdx: 0,
    loading: false,
    pendingSeek: 0
  };
  const pEl = { title: $('#pTitle'), sub: $('#pSub'), play: $('#pPlay'), prev: $('#pPrev'), next: $('#pNext'), rec: $('#pReciter'), art: $('#pArt'), prog: $('#pProgress') };
  pEl.prev.innerHTML = ic('prev');
  pEl.next.innerHTML = ic('next');
  pEl.rec.innerHTML = ic('users');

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
      const lp = store.get('lastPlay');
      pEl.title.textContent = lp && lp.s ? `متابعة: سورة ${surahName(lp.s)}` : 'اختر سورة أو إذاعة';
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

  function load(src, seekSec = 0) {
    stopInAppAlert();
    audio.pause();
    P.pendingSeek = seekSec || 0;
    audio.src = src;
    P.loading = true;
    paintPlayer();
    audio.play().catch((err) => {
      if (err && err.name === 'AbortError') return;
      P.loading = false; paintPlayer();
    });
    setMedia();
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
      toast(`سورة ${surahName(n)} غير متوفرة بصوت الشيخ ${r.n}`);
      if (P.kind !== 'quran') return false;
      n = avail.find((x) => x >= n) || avail[0];
      seekSec = 0;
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
    const r = RADIOS.find((x) => x.id === id);
    load(r.urls[0] + '?t=' + Date.now());
  }

  function switchReciter(id) {
    const r = reciter(id);
    if (P.kind === 'quran') {
      if (!hasSurah(r, P.surah)) { toast(`سورة ${surahName(P.surah)} غير متوفرة بصوت الشيخ ${r.n}`); return false; }
      playSurah(P.surah, id, 0);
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
    if (!P.kind) {
      const lp = store.get('lastPlay');
      if (lp && lp.s) playSurah(lp.s, lp.r, lp.t || 0);
      else playSurah(P.surah);
      return;
    }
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

        <div class="section-title"><h2>القراء</h2><span>بطاقة واحدة لكل قارئ</span></div>
        <div class="reciters" id="recs"></div>

        <div id="styleSwitchWrap"></div>
        <div class="section-title"><h2 id="tracksTitle"></h2><span id="tracksCount"></span></div>
        <div class="search-wrap">
          ${ic('search')}
          <label class="sr-only" for="tq">ابحث عن سورة</label>
          <input class="input" id="tq" type="search" placeholder="ابحث عن سورة" autocomplete="off" />
        </div>
        <div class="surah-list" id="tracks"></div>
      </section>`;

    document.querySelectorAll('[data-radio]').forEach((b) => b.addEventListener('click', () => playRadio(b.dataset.radio)));

    const drawStyleSwitch = () => {
      const r = reciter(sel);
      const wrap = $('#styleSwitchWrap');
      if (!r.styles) { wrap.innerHTML = ''; return; }
      const cur = reciterStyleKey(r);
      wrap.innerHTML = `<div class="chips" style="margin-bottom:4px">
        ${r.styles.map((st) => `<button class="chip" type="button" data-style="${st.k}" aria-pressed="${st.k === cur}">${st.label}</button>`).join('')}
      </div>`;
      wrap.querySelectorAll('[data-style]').forEach((b) => b.addEventListener('click', () => {
        store.set('rstyle:' + r.id, b.dataset.style);
        drawStyleSwitch();
        if (P.kind === 'quran' && P.reciterId === r.id) playSurah(P.surah, r.id, 0);
        toast(`تم التبديل إلى تلاوة ${b.textContent}`);
      }));
    };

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
        drawRecs(); drawStyleSwitch(); drawTracks($('#tq').value);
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
        } else playSurah(n, r.id, 0);
      }));
      paintPlayer();
    };
    drawRecs(); drawStyleSwitch(); drawTracks();
    $('#tq').addEventListener('input', (e) => drawTracks(e.target.value));
  }

  /* ================= Prayer, Auto Qibla & Reminders ================= */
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
    const adhanOn = store.get('adhanOn', false);
    const salawatOn = store.get('salawatOn', false);
    const salawatMin = Number(store.get('salawatMin', 30));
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

        <div class="section-title"><h2>الأذان والصلاة على النبي ﷺ</h2><span>تنبيه داخلي فقط</span></div>
        <div class="card">
          <div class="setting-row">
            <div><strong>تفعيل الأذان</strong><small>يشغّل الأذان داخل التطبيق عند دخول وقت الصلاة</small></div>
            <button class="toggle" id="togAdhan" type="button" role="switch" aria-checked="${adhanOn}" aria-label="تفعيل الأذان"></button>
          </div>
          <div class="setting-row">
            <div><strong>تذكير الصلاة على النبي ﷺ</strong><small>صوت وتنبيه هادئ داخل التطبيق فقط</small></div>
            <button class="toggle" id="togSalawat" type="button" role="switch" aria-checked="${salawatOn}" aria-label="تفعيل تذكير الصلاة على النبي"></button>
          </div>
          <div style="padding-top:10px">
            <div class="chips" id="salawatFreq">
              ${[15, 30, 60].map((m) => `<button class="chip" type="button" data-min="${m}" aria-pressed="${salawatMin === m}">كل ${m === 15 ? 'ربع ساعة' : m === 30 ? 'نصف ساعة' : 'ساعة'}</button>`).join('')}
            </div>
          </div>
          <div class="btn-row" style="margin-top:12px">
            <button class="btn ghost sm" type="button" id="testAdhan">${ic('bell')} تجربة الأذان</button>
            <button class="btn ghost sm" type="button" id="testSalawat">${ic('heart')} تجربة الصلاة على النبي</button>
          </div>
        </div>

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
          <p class="qibla-hint" id="qHint">ضع الهاتف أفقياً بعيداً عن المعادن. تتحرك البوصلة تلقائياً في الأجهزة الداعمة.</p>
          <button class="btn gold" type="button" id="qStart">${ic('compass')} تفعيل / معايرة البوصلة</button>
        </div>
      </section>`;

    $('#govSel').addEventListener('change', (e) => { store.set('gov', e.target.value); renderPrayer(); });
    $('#togAdhan').onclick = () => {
      const next = !store.get('adhanOn', false);
      store.set('adhanOn', next);
      $('#togAdhan').setAttribute('aria-checked', String(next));
      toast(next ? 'تم تفعيل الأذان داخل التطبيق' : 'تم إيقاف الأذان');
    };
    $('#togSalawat').onclick = () => {
      const next = !store.get('salawatOn', false);
      store.set('salawatOn', next);
      $('#togSalawat').setAttribute('aria-checked', String(next));
      scheduleSalawat();
      toast(next ? 'تم تفعيل تذكير الصلاة على النبي ﷺ' : 'تم إيقاف التذكير');
    };
    $('#salawatFreq').querySelectorAll('[data-min]').forEach((b) => b.addEventListener('click', () => {
      store.set('salawatMin', Number(b.dataset.min));
      $('#salawatFreq').querySelectorAll('[data-min]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      scheduleSalawat();
      toast(`سيصلك التذكير ${b.textContent}`);
    }));
    $('#testAdhan').onclick = () => showInAppAlert('تجربة الأذان', 'هذا شكل التنبيه الداخلي الهادئ داخل التطبيق', './adhan.mp3');
    $('#testSalawat').onclick = () => showInAppAlert('صلِّ على النبي ﷺ', 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', './salawat.mp3');

    let timer;
    const drawTimes = (data) => {
      $('#pHijri').textContent = data.hijri;
      const paint = () => {
        const np = nextPrayer(data.t);
        const box = $('#times'); if (!box) return;
        box.innerHTML = PRAYERS.map(([k, n, i]) => `
          <div class="time-row${np.k === k ? ' next' : ''}">
            <span class="n">${ic(i)} ${n}${np.k === k ? ` <small style="font-weight:400;opacity:.85">· بعد ${countdown(np.d)}</small>` : ''}</span>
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

    // Automatic Qibla compass
    const qibla = qiblaBearing(gov.lat, gov.lng);
    $('#qDeg').textContent = `${ar(Math.round(qibla))}°`;
    const dial = $('#dial'), needle = $('#needle'), compass = $('#compass');
    let dialRot = 0, needleRot = qibla;
    needle.style.transform = `rotate(${qibla}deg)`;
    const shortest = (from, to) => { let d = ((to - from) % 360 + 540) % 360 - 180; return from + d; };

    let gotSensor = false;
    const onHeading = (heading) => {
      gotSensor = true;
      const screenAngle = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      const h = (heading + screenAngle + 360) % 360;
      dialRot = shortest(dialRot, -h);
      needleRot = shortest(needleRot, qibla - h);
      dial.style.transform = `rotate(${dialRot}deg)`;
      needle.style.transform = `rotate(${needleRot}deg)`;
      const diff = Math.abs(((qibla - h) % 360 + 540) % 360 - 180);
      const ok = diff < 7;
      compass.classList.toggle('aligned', ok);
      const st = $('#qStatus');
      if (st) {
        st.classList.toggle('ok', ok);
        st.textContent = ok ? 'أنت الآن باتجاه القبلة ✓' : `لف ${((qibla - h + 360) % 360) < 180 ? 'يميناً' : 'يساراً'} — ${ar(Math.round(diff))}°`;
      }
    };
    const handler = (e) => {
      if (typeof e.webkitCompassHeading === 'number') onHeading(e.webkitCompassHeading);
      else if (e.alpha != null) onHeading(360 - e.alpha);
    };
    let evt = null;
    const start = async (silent = false) => {
      try {
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          if (silent) return;
          const res = await DeviceOrientationEvent.requestPermission();
          if (res !== 'granted') { toast('لم يتم السماح باستخدام البوصلة'); return; }
        }
      } catch {}
      if (evt) window.removeEventListener(evt, handler, true);
      evt = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
      window.addEventListener(evt, handler, true);
      if (!silent && $('#qStart')) $('#qStart').hidden = true;
      if (!silent && $('#qHint')) $('#qHint').textContent = 'حرّك الهاتف على شكل رقم 8 لمعايرة البوصلة إن لزم.';
      setTimeout(() => {
        if (!gotSensor && $('#qHint')) {
          $('#qHint').textContent = 'إن لم تتحرك تلقائياً، وجّه أعلى الهاتف نحو الزاوية الموضحة من الشمال.';
          if ($('#qStart')) $('#qStart').hidden = false;
        }
      }, 2200);
    };
    $('#qStart').onclick = () => start(false);
    // Attempt automatic start on Android/Chrome
    start(true);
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
          ${keys.map((k) => `<a class="chip" role="tab" href="#/adhkar/${k}" aria-selected="${k === active}">${window.ADHKAR[k].title}</a>`).join('')}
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
                  <button class="btn sm wa-btn" type="button" data-wa="${i}">${ic('wa')} صورة</button>
                  <button class="btn sm ghost" type="button" data-copy="${i}" aria-label="نسخ">${ic('copy')}</button>
                </div>
              </div>
              <div class="card-footer">صدقة جارية • تطبيق آفاق السيرة</div>
            </article>`).join('')}
        </div>
      </section>`;
    const textOf = (d) => `${d.h ? d.h + '\n\n' : ''}${d.t}${d.c && d.c > 1 ? `\n(${d.c} مرات)` : ''}\n[${d.r}]` + signature();
    app.querySelectorAll('[data-wa]').forEach((b) => b.addEventListener('click', () => {
      const d = sec.items[b.dataset.wa];
      shareCardAsImage({
        badge: sec.title,
        body: d.t,
        title: d.h ? `${d.h} — ${d.r}` : d.r,
        filename: `afaq-${active}-${b.dataset.wa}.png`
      }, `${d.h || sec.title} — صدقة جارية • ${APP_HOST}`);
    }));
    app.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copyText(textOf(sec.items[b.dataset.copy]))));
    app.querySelectorAll('[data-count]').forEach((b) => b.addEventListener('click', () => {
      const i = b.dataset.count, max = sec.items[i].c;
      counts[i] = Math.min(max, (counts[i] || 0) + 1);
      b.textContent = `${ar(counts[i])} / ${ar(max)}`;
      if (counts[i] === max) { b.classList.add('done'); navigator.vibrate?.(30); }
    }));
  }

  /* ================= Tasbih & Achievement Cards (15124.jpg) ================= */
  function renderTasbih() {
    const items = window.TASBIH_ITEMS;
    const saved = store.get('tasbihCounts', {});
    const total = Object.values(saved).reduce((a, b) => a + (Number(b) || 0), 0);
    const tiers = [
      { id: 't1000', goal: 1000, cls: 'gold-tier', icon: '🏆', label: 'المستوى الذهبي', key: 'gold' },
      { id: 't5000', goal: 5000, cls: 'bronze-tier', icon: '🎖', label: 'المستوى البرونزي', key: 'bronze' },
      { id: 't10000', goal: 10000, cls: 'emerald-tier', icon: '🌿', label: 'المستوى الأخضر', key: 'emerald' }
    ];

    app.innerHTML = `
      <section class="view" aria-label="التسبيح والإنجازات">
        <div class="section-title"><h2>المسبحة الإلكترونية</h2><span>الإجمالي: ${ar(total)}</span></div>
        <div class="tasbih-grid">
          ${items.map((it) => {
            const c = Number(saved[it.id] || 0);
            const hit = c >= it.g;
            return `<button class="tasbih-card${hit ? ' goal-hit' : ''}" type="button" data-tid="${it.id}">
              <span class="t-txt">${it.t}</span>
              <span class="t-cnt">${ar(c)}</span>
            </button>`;
          }).join('')}
        </div>
        <div class="btn-row" style="justify-content:center">
          <button class="btn ghost sm" type="button" id="resetTasbih">تصفير الجلسة</button>
        </div>

        <div class="section-title"><h2>كروت الإنجاز</h2><span>اضغط لمشاركة الكارت</span></div>
        <div class="ach-list">
          ${tiers.map((tr) => {
            const pct = Math.min(100, Math.round((total / tr.goal) * 100));
            const done = total >= tr.goal;
            return `<button class="ach-card ${tr.cls}" type="button" data-ach="${tr.key}" style="width:100%;text-align:right">
              <span class="ach-badge" aria-hidden="true">${tr.icon}</span>
              <span class="ach-info">
                <strong>كارت الإنجاز</strong>
                <span class="ach-num">${ar(tr.goal)}</span>
                <small>نقطة • ${tr.label}${done ? ' ✓ مكتمل' : ` (${ar(pct)}%)`}</small>
                <span class="ach-bar"><i style="width:${pct}%"></i></span>
              </span>
            </button>`;
          }).join('')}
        </div>
      </section>`;

    app.querySelectorAll('[data-tid]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.tid;
      saved[id] = Number(saved[id] || 0) + 1;
      store.set('tasbihCounts', saved);
      navigator.vibrate?.(18);
      renderTasbih();
    }));
    $('#resetTasbih').onclick = () => {
      if (!total) return;
      store.set('tasbihCounts', {});
      toast('تم تصفير عداد التسبيح');
      renderTasbih();
    };
    app.querySelectorAll('[data-ach]').forEach((b) => b.addEventListener('click', () => {
      const tr = tiers.find((x) => x.key === b.dataset.ach);
      shareCardAsImage({
        kind: 'achievement',
        tier: tr.key,
        title: 'كارت الإنجاز',
        body: ar(tr.goal),
        badge: `نقطة • ${tr.label}`,
        extraBody: `مجموع تسبيحاتي في تطبيق آفاق السيرة: ${ar(total)} تسبيحة`,
        filename: `afaq-achievement-${tr.goal}.png`
      }, `إنجاز ${tr.goal} تسبيحة في تطبيق آفاق السيرة — صدقة جارية`);
    }));
  }

  /* ================= Smart Khatmah ================= */
  function renderKhatmah() {
    const TOTAL_PAGES = 604;
    const plan = store.get('khatmah', { days: 30, doneDays: 0 });
    const perDay = Math.ceil(TOTAL_PAGES / plan.days);
    const pct = Math.min(100, Math.round((plan.doneDays / plan.days) * 100));
    const startPage = Math.min(TOTAL_PAGES, plan.doneDays * perDay + 1);
    const endPage = Math.min(TOTAL_PAGES, (plan.doneDays + 1) * perDay);

    app.innerHTML = `
      <section class="view" aria-label="الختمة الذكية">
        <div class="section-title"><h2>الختمة الذكية</h2><span>${ar(plan.doneDays)} / ${ar(plan.days)} يوم</span></div>
        <div class="card khatmah-ring-wrap">
          <div class="khatmah-ring" style="--pct:${pct}">
            <div class="khatmah-ring-in">
              <strong>${ar(pct)}%</strong>
              <span>مكتمل</span>
            </div>
          </div>
          <p class="tafsir">ورد اليوم: من صفحة <strong>${ar(startPage)}</strong> إلى صفحة <strong>${ar(endPage)}</strong> (${ar(perDay)} صفحة)</p>
          <div class="btn-row" style="justify-content:center">
            <button class="btn gold" type="button" id="kDone">${plan.doneDays >= plan.days ? 'تبارك الله! أتممت الختمة' : 'تمت قراءة ورد اليوم ✓'}</button>
            <button class="btn ghost sm" type="button" id="kReset">بدء ختمة جديدة</button>
          </div>
        </div>
        <div class="card">
          <div class="tafsir-label" style="margin-bottom:8px">اختر مدة الختمة</div>
          <div class="chips" id="kDays">
            ${[15, 30, 60].map((d) => `<button class="chip" type="button" data-days="${d}" aria-pressed="${plan.days === d}">${ar(d)} يوم</button>`).join('')}
          </div>
          <div class="card-footer">صدقة جارية • تطبيق آفاق السيرة</div>
        </div>
      </section>`;

    $('#kDone').onclick = () => {
      if (plan.doneDays >= plan.days) return;
      plan.doneDays += 1;
      store.set('khatmah', plan);
      toast('تقبل الله منك! تم تحديث تقدم الختمة');
      renderKhatmah();
    };
    $('#kReset').onclick = () => {
      store.set('khatmah', { days: plan.days, doneDays: 0 });
      toast('تم بدء ختمة جديدة');
      renderKhatmah();
    };
    $('#kDays').querySelectorAll('[data-days]').forEach((b) => b.addEventListener('click', () => {
      store.set('khatmah', { days: Number(b.dataset.days), doneDays: 0 });
      renderKhatmah();
    }));
  }

  /* ================= Gift, Share & Developer Tab (14066.jpg) ================= */
  function renderGift() {
    const savedName = store.get('giftName', '');
    app.innerHTML = `
      <section class="view" aria-label="الإهداء ومشاركة التطبيق">
        <div class="section-title"><h2>إهداء محبة في الله</h2><span>شارك الخير</span></div>
        <div>
          <label class="sr-only" for="giftInput">اسم الشخص المهدى إليه</label>
          <input class="input" id="giftInput" type="text" maxlength="48" placeholder="اكتب اسم الشخص المهدى إليه (مثال: أم محمد / صديقي)" value="${esc(savedName)}" />
        </div>

        <div class="gift-preview">
          <img class="gift-logo" src="./icon.png" alt="آفاق السيرة" />
          <div class="gift-title">آفاق السيرة</div>
          <div class="gift-sub">إهداء محبة في الله</div>
          <div class="gift-divider"></div>
          <div class="gift-to" id="giftTo">${savedName ? `إلى: ${esc(savedName)}` : 'إلى من أحببت له الخير'}</div>
          <div class="gift-divider"></div>
          <p class="gift-msg">«أحببت لك الخير فشاركتك تطبيق آفاق السيرة — نسألكم الدعاء بظهر الغيب.»</p>
          <div class="gift-plaque">
            <strong>✦ تطبيق آفاق السيرة ✦</strong>
            <small>صدقة جارية · ${APP_HOST}</small>
          </div>
        </div>

        <button class="btn wa-btn block" type="button" id="giftShareBtn">${ic('wa')} إهداء الكارت كصورة على واتساب</button>
        <div class="btn-row">
          <button class="btn gold" style="flex:1" type="button" id="giftAppShare">${ic('share')} شارك التطبيق (صدقة جارية)</button>
          <button class="btn ghost" type="button" id="giftInstallBtn" hidden>تثبيت التطبيق</button>
        </div>

        <div class="section-title" style="margin-top:4px"><h2>عن المطور</h2><span>تواصل مباشر</span></div>
        <div class="dev-card">
          <div>
            <strong>${DEV_NAME}</strong>
            <small>تطوير وتصميم تطبيق آفاق السيرة</small>
          </div>
          <a class="dev-wa-circle" href="https://wa.me/${DEV_WA_PHONE}?text=${encodeURIComponent(DEV_WA_MSG)}" target="_blank" rel="noopener" aria-label="التواصل مع المطور عبر واتساب">
            ${ic('wa')}
          </a>
        </div>
      </section>`;

    const input = $('#giftInput');
    input.addEventListener('input', () => {
      const val = input.value.trim();
      store.set('giftName', val);
      $('#giftTo').textContent = val ? `إلى: ${val}` : 'إلى من أحببت له الخير';
    });
    $('#giftShareBtn').onclick = () => {
      const recipient = input.value.trim();
      shareCardAsImage({
        kind: 'gift',
        recipient,
        filename: 'afaq-gift-card.png'
      }, `إهداء محبة في الله — تطبيق آفاق السيرة (صدقة جارية)\n${APP_URL}`);
    };
    $('#giftAppShare').onclick = () => $('#shareAppBtn').click();
    const gInst = $('#giftInstallBtn');
    if (deferredPrompt || (isIOS && !isStandalone())) {
      gInst.hidden = false;
      gInst.onclick = () => $('#installBtn').click();
    }
  }

  /* ================= Install & Share ================= */
  const installBtn = $('#installBtn');
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (!isStandalone()) installBtn.hidden = false;
  });
  window.addEventListener('appinstalled', () => { installBtn.hidden = true; deferredPrompt = null; toast('تم تثبيت التطبيق بنجاح'); });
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
    const data = { title: 'آفاق السيرة', text: 'تطبيق آفاق السيرة (صدقة جارية): المصحف والتفسير، كبار القراء، الإذاعة، القبلة والأذان، والأذكار.', url: APP_URL };
    if (navigator.share) {
      try { await navigator.share(data); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    shareWhatsAppText(`${data.text}\n${data.url}`);
  });

  /* ================= Boot ================= */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
  scheduleSalawat();
  paintPlayer();
  route();
})();
