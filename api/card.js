const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');

let fontsReady = false;

async function fetchBuf(url, ua) {
  try {
    const r = await fetch(url, ua ? { headers: { 'User-Agent': ua } } : {});
    if (!r.ok) return null;
    const b = Buffer.from(await r.arrayBuffer());
    return b && b.length > 5000 ? b : null;
  } catch (e) { return null; }
}

async function loadGoogleTtf(family, weight) {
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&display=swap`;
    const ua = 'Mozilla/4.0 (compatible; MSIE 8.0; Windows NT 6.1)';
    const r = await fetch(cssUrl, { headers: { 'User-Agent': ua } });
    if (!r.ok) return null;
    const css = await r.text();
    const m = css.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.ttf)\)/);
    if (!m) return null;
    return await fetchBuf(m[1]);
  } catch (e) { return null; }
}

async function ensureFonts() {
  if (fontsReady) return;
  fontsReady = true;

  const directAmiri = [
    'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/amiri/Amiri-Bold.ttf',
    'https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/Amiri-Bold.ttf',
    'https://cdn.jsdelivr.net/npm/@fontsource/amiri@5.0.0/files/amiri-arabic-700-normal.woff'
  ];

  let boldBuf = null;
  for (const u of directAmiri) {
    boldBuf = await fetchBuf(u);
    if (boldBuf) break;
  }
  if (!boldBuf) boldBuf = await loadGoogleTtf('Amiri', 700);
  if (boldBuf) {
    try { GlobalFonts.registerFromBuffer(boldBuf, 'Amiri'); } catch (e) {}
  }

  let regBuf = null;
  for (const u of [
    'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/amiri/Amiri-Regular.ttf',
    'https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/Amiri-Regular.ttf'
  ]) {
    regBuf = await fetchBuf(u);
    if (regBuf) break;
  }
  if (!regBuf) regBuf = await loadGoogleTtf('Amiri', 400);
  if (regBuf) {
    try { GlobalFonts.registerFromBuffer(regBuf, 'Amiri'); } catch (e) {}
  }

  let cairoBuf = await loadGoogleTtf('Cairo', 700);
  if (cairoBuf) {
    try { GlobalFonts.registerFromBuffer(cairoBuf, 'Cairo'); } catch (e) {}
  }
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx, t, x, y, mw, lh) {
  const words = String(t || '').split(/\s+/);
  let line = '', cy = y;
  for (let i = 0; i < words.length; i++) {
    const test = line + words[i] + ' ';
    if (ctx.measureText(test).width > mw && i > 0) {
      ctx.fillText(line.trim(), x, cy);
      line = words[i] + ' ';
      cy += lh;
    } else {
      line = test;
    }
  }
  ctx.fillText(line.trim(), x, cy);
  return cy;
}

function drawGold(ctx, txt, x, y, size, rot = -0.035) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${size}px Amiri, Cairo, sans-serif`;

  for (let i = 12; i >= 1; i--) {
    ctx.fillStyle = i > 6 ? '#3f2c04' : (i > 3 ? '#6e500c' : '#9a7418');
    ctx.fillText(txt, i * 0.9, i * 1.15);
  }

  const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
  g.addColorStop(0, '#FFF8D9');
  g.addColorStop(0.35, '#F5D77E');
  g.addColorStop(0.68, '#C99E2A');
  g.addColorStop(1, '#7A570A');
  ctx.fillStyle = g;
  ctx.fillText(txt, 0, 0);

  ctx.strokeStyle = 'rgba(255,250,220,.7)';
  ctx.lineWidth = 1.6;
  ctx.strokeText(txt, 0, 0);
  ctx.restore();
}

function corner(ctx, cx, cy, sx, sy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sx, sy);
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 130);
  ctx.quadraticCurveTo(0, 0, 130, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(42, 42, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(20, 78);
  ctx.quadraticCurveTo(46, 46, 78, 20);
  ctx.stroke();
  ctx.restore();
}

module.exports = async (req, res) => {
  await ensureFonts();

  const u = new URL(req.url, 'https://x');
  const q = u.searchParams;
  const name = (q.get('name') || '').trim().slice(0, 40);
  const kind = q.get('kind') || 'gift';
  const title = q.get('title') || (kind === 'gift' ? 'إهداء محبة في الله' : 'أكرمني الله أن أذكره');
  const main = q.get('main') || (kind === 'gift' ? `إلى: ${name || 'من تحب'}` : `${name ? name + ' — ' : ''}أتممت ${q.get('n') || '1000'} تسبيحة`);
  const sub = q.get('sub') || (kind === 'gift' ? 'ربنا يحفظه ويبارك فيه' : 'صدقة جارية — ﴿فَاذْكُرُونِي أَذْكُرْكُمْ﴾');
  const base = 'https://afaq-test.vercel.app';

  if (!q.get('img')) {
    const params = new URLSearchParams({ img: '1', kind, name, title, main, sub });
    const imgUrl = `${base}/api/card?${params}`;
    const self = `${base}/api/card?${new URLSearchParams({ kind, name, title, main, sub })}`;
    const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | آفاق السيرة</title>
<meta name="description" content="${main} — ${sub}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title} — آفاق السيرة">
<meta property="og:description" content="${main} — ${sub}">
<meta property="og:image" content="${imgUrl}">
<meta property="og:image:width" content="1080">
<meta property="og:image:height" content="1440">
<meta property="og:url" content="${self}">
<meta name="twitter:card" content="summary_large_image">
<style>
body{margin:0;background:#041712;color:#f6e0a4;font-family:Tahoma,sans-serif;text-align:center;padding:18px}
img{width:100%;max-width:520px;border-radius:18px;border:2px solid #d4af37}
a{display:inline-block;margin-top:16px;background:linear-gradient(135deg,#f6e0a4,#c59b27);color:#041712;padding:13px 28px;border-radius:14px;font-weight:bold;text-decoration:none;font-size:18px}
</style></head>
<body><img src="${imgUrl}" alt="${title}"><br><a href="${base}/">فتح تطبيق آفاق السيرة</a></body></html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(200).send(html);
    return;
  }

  const W = 1080, H = 1440;
  const cv = createCanvas(W, H);
  const ctx = cv.getContext('2d');

  const bg = ctx.createRadialGradient(W / 2, H * 0.32, 80, W / 2, H * 0.5, H * 0.9);
  bg.addColorStop(0, '#115240');
  bg.addColorStop(0.55, '#082D23');
  bg.addColorStop(1, '#031510');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(212,175,55,.07)';
  ctx.lineWidth = 3;
  for (let r = 0; r < 7; r++) {
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.42, 140 + r * 110, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 16;
  ctx.strokeRect(34, 34, W - 68, H - 68);
  ctx.strokeStyle = '#8B6914';
  ctx.lineWidth = 5;
  ctx.strokeRect(66, 66, W - 132, H - 132);

  corner(ctx, 84, 84, 1, 1);
  corner(ctx, W - 84, 84, -1, 1);
  corner(ctx, 84, H - 84, 1, -1);
  corner(ctx, W - 84, H - 84, -1, -1);

  try {
    const r = await fetch(base + '/icon.png');
    if (r.ok) {
      const im = await loadImage(Buffer.from(await r.arrayBuffer()));
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, 175, 82, 0, Math.PI * 2);
      ctx.fillStyle = '#041A14';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#D4AF37';
      ctx.stroke();
      ctx.clip();
      ctx.drawImage(im, W / 2 - 82, 93, 164, 164);
      ctx.restore();
    }
  } catch (e) {}

  drawGold(ctx, 'آفاق السيرة', W / 2, 305, 68, 0);

  ctx.fillStyle = '#F6E0A4';
  ctx.font = 'bold 46px Amiri, Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, W / 2, 395);

  ctx.strokeStyle = '#C59B27';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 220, 440);
  ctx.lineTo(W / 2 + 220, 440);
  ctx.stroke();
  ctx.fillStyle = '#F6E0A4';
  ctx.beginPath();
  ctx.arc(W / 2, 440, 8, 0, Math.PI * 2);
  ctx.fill();

  let fs = 96;
  if (main.length > 22) fs = 76;
  if (main.length > 38) fs = 60;
  drawGold(ctx, main, W / 2, 650, fs, -0.035);

  ctx.fillStyle = '#FFF8E3';
  ctx.font = 'bold 50px Amiri, Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  wrap(ctx, sub, W / 2, 870, W - 220, 68);

  ctx.fillStyle = 'rgba(4,23,18,.88)';
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  rr(ctx, 110, 1120, W - 220, 210, 26);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F6E0A4';
  ctx.font = 'bold 36px Amiri, Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦ تطبيق آفاق السيرة • صدقة جارية ✦', W / 2, 1175);

  ctx.fillStyle = '#FFF8E0';
  ctx.font = 'bold 30px Cairo, Amiri, sans-serif';
  ctx.fillText('حمّل التطبيق: afaq-test.vercel.app', W / 2, 1235);

  ctx.fillStyle = 'rgba(185,212,201,.85)';
  ctx.font = '24px Cairo, Amiri, sans-serif';
  ctx.fillText('تطوير: Ahmed Abohany', W / 2, 1290);

  const png = cv.toBuffer('image/png');
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
  res.status(200).send(png);
};
