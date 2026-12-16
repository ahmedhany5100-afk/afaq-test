const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');
let fontDone = false;
async function ensureFont() {
  if (fontDone) return;
  try {
    const r = await fetch('https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/Amiri-Bold.ttf');
    const b = Buffer.from(await r.arrayBuffer());
    GlobalFonts.registerFromBuffer(b, 'Amiri');
  } catch (e) {}
  fontDone = true;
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
    } else line = test;
  }
  ctx.fillText(line.trim(), x, cy);
  return cy;
}
function gold(ctx, txt, x, y, size, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'rtl';
  ctx.font = `bold ${size}px Amiri, sans-serif`;
  for (let i = 10; i >= 1; i--) {
    ctx.fillStyle = i > 5 ? '#4b3505' : '#876313';
    ctx.fillText(txt, i * 0.8, i * 1.05);
  }
  const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
  g.addColorStop(0, '#FFF6D1');
  g.addColorStop(0.45, '#F3D27A');
  g.addColorStop(0.75, '#C59B27');
  g.addColorStop(1, '#7A570A');
  ctx.fillStyle = g;
  ctx.fillText(txt, 0, 0);
  ctx.strokeStyle = 'rgba(255,250,220,.55)';
  ctx.lineWidth = 1.5;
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
  await ensureFont();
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
<meta property="og:type" content="website"><meta property="og:title" content="${title} — آفاق السيرة">
<meta property="og:description" content="${main} — ${sub}">
<meta property="og:image" content="${imgUrl}">
<meta property="og:image:width" content="1080"><meta property="og:image:height" content="1440">
<meta property="og:url" content="${self}"><meta name="twitter:card" content="summary_large_image">
<style>body{margin:0;background:#041712;color:#f6e0a4;font-family:Tahoma,sans-serif;text-align:center;padding:18px}img{width:100%;max-width:520px;border-radius:18px;border:2px solid #d4af37}a{display:inline-block;margin-top:16px;background:linear-gradient(135deg,#f6e0a4,#c59b27);color:#041712;padding:13px 28px;border-radius:14px;font-weight:bold;text-decoration:none}</style></head>
<body><img src="${imgUrl}" alt="${title}"><br><a href="${base}/">فتح تطبيق آفاق السيرة</a></body></html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(200).send(html);
    return;
  }
  const W = 1080, H = 1440;
  const cv = createCanvas(W, H), ctx = cv.getContext('2d');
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
      ctx.arc(W / 2, 180, 86, 0, Math.PI * 2);
      ctx.fillStyle = '#041A14';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#D4AF37';
      ctx.stroke();
      ctx.clip();
      ctx.drawImage(im, W / 2 - 86, 94, 172, 172);
      ctx.restore();
    }
  } catch (e) {}
  gold(ctx, 'آفاق السيرة', W / 2, 320, 70);
  ctx.fillStyle = '#F6E0A4';
  ctx.font = 'bold 44px Amiri, sans-serif';
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';
  ctx.fillText(title, W / 2, 400);
  ctx.strokeStyle = '#C59B27';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 220, 440);
  ctx.lineTo(W / 2 + 220, 440);
  ctx.stroke();
  let fs = 96;
  if (main.length > 28) fs = 74;
  if (main.length > 48) fs = 58;
  gold(ctx, main, W / 2, 640, fs, -0.035);
  ctx.fillStyle = '#FFF8E3';
  ctx.font = 'bold 48px Amiri, sans-serif';
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';
  wrap(ctx, sub, W / 2, 850, W - 220, 66);
  ctx.fillStyle = 'rgba(4,23,18,.88)';
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  rr(ctx, 110, 1110, W - 220, 220, 26);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F6E0A4';
  ctx.font = 'bold 38px Amiri, sans-serif';
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';
  ctx.fillText('✦ تطبيق آفاق السيرة • صدقة جارية ✦', W / 2, 1170);
  ctx.fillStyle = '#FFF8E0';
  ctx.font = 'bold 30px Amiri, sans-serif';
  ctx.fillText('حمّل التطبيق: afaq-test.vercel.app', W / 2, 1230);
  ctx.fillStyle = 'rgba(185,212,201,.85)';
  ctx.font = '24px Amiri, sans-serif';
  ctx.fillText('تطوير: Ahmed Abohany', W / 2, 1290);
  const png = cv.toBuffer('image/png');
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
  res.status(200).send(png);
};
