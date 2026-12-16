const fs = require('fs');
const { Resvg } = require('@resvg/resvg-js');

let fontPathCache = null;

async function ensureFont() {
  if (fontPathCache && fs.existsSync(fontPathCache)) return fontPathCache;
  const tmp = '/tmp/Amiri-Bold.ttf';
  if (fs.existsSync(tmp) && fs.statSync(tmp).size > 20000) {
    fontPathCache = tmp;
    return tmp;
  }
  const urls = [
    'https://cdn.jsdelivr.net/npm/@expo-google-fonts/amiri@0.2.3/Amiri_700Bold.ttf',
    'https://fastly.jsdelivr.net/npm/@expo-google-fonts/amiri@0.2.3/Amiri_700Bold.ttf',
    'https://unpkg.com/@expo-google-fonts/amiri@0.2.3/Amiri_700Bold.ttf',
    'https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/Amiri-Bold.ttf'
  ];
  for (const u of urls) {
    try {
      const r = await fetch(u);
      if (!r.ok) continue;
      const b = Buffer.from(await r.arrayBuffer());
      if (b.length < 20000) continue;
      fs.writeFileSync(tmp, b);
      fontPathCache = tmp;
      return tmp;
    } catch (e) {}
  }
  throw new Error('Font download failed');
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function gold3dText(txt, x, y, size, rot) {
  let out = `<g transform="rotate(${rot} ${x} ${y})" direction="rtl" text-anchor="middle">`;
  for (let i = 11; i >= 1; i--) {
    const col = i > 6 ? '#3a2803' : (i > 3 ? '#6b4d0a' : '#9b7417');
    out += `<text x="${x + i * 1.1}" y="${y + i * 1.6}" font-family="Amiri" font-size="${size}" fill="${col}" direction="rtl" text-anchor="middle">${esc(txt)}</text>`;
  }
  out += `<text x="${x}" y="${y}" font-family="Amiri" font-size="${size}" fill="url(#goldGrad)" stroke="#FFF8D9" stroke-width="1.6" direction="rtl" text-anchor="middle">${esc(txt)}</text>`;
  out += `</g>`;
  return out;
}

function wrapLines(txt, maxChars) {
  const words = String(txt || '').split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > maxChars && cur) {
      lines.push(cur.trim());
      cur = w;
    } else {
      cur = (cur + ' ' + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function corner(cx, cy, sx, sy) {
  return `<g transform="translate(${cx},${cy}) scale(${sx},${sy})" fill="none" stroke="#D4AF37" stroke-width="6">
    <path d="M0,130 Q0,0 130,0"/>
    <circle cx="42" cy="42" r="18"/>
    <path d="M20,78 Q46,46 78,20"/>
  </g>`;
}

module.exports = async (req, res) => {
  const u = new URL(req.url, 'https://afaq-test.vercel.app');
  const q = u.searchParams;
  const base = 'https://afaq-test.vercel.app';

  if (q.get('debug')) {
    try {
      const fp = await ensureFont();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.status(200).send(JSON.stringify({ ok: true, fontPath: fp, size: fs.statSync(fp).size }));
    } catch (e) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.status(500).send(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }

  const name = (q.get('name') || '').trim().slice(0, 40);
  const kind = q.get('kind') || 'gift';
  const title = q.get('title') || (kind === 'gift' ? 'إهداء محبة في الله' : 'أكرمني الله أن أذكره');
  const main = q.get('main') || (kind === 'gift' ? `إلى: ${name || 'من تحب'}` : `${name ? name + ' — ' : ''}أتممت ${q.get('n') || '1000'} تسبيحة`);
  const sub = q.get('sub') || (kind === 'gift' ? 'ربنا يحفظه ويبارك فيه' : 'صدقة جارية — ﴿فَذْكُرُونِي أَذْكُرْكُمْ﴾');

  if (!q.get('img')) {
    const params = new URLSearchParams({ img: '1', kind, name, title, main, sub, v: '9' });
    const imgUrl = `${base}/api/card?${params}`;
    const self = `${base}/api/card?${new URLSearchParams({ kind, name, title, main, sub })}`;
    const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | آفاق السيرة</title>
<meta name="description" content="${esc(main)} — ${esc(sub)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)} — آفاق السيرة">
<meta property="og:description" content="${esc(main)} — ${esc(sub)}">
<meta property="og:image" content="${imgUrl}">
<meta property="og:image:width" content="1080">
<meta property="og:image:height" content="1440">
<meta property="og:url" content="${esc(self)}">
<meta name="twitter:card" content="summary_large_image">
<style>body{margin:0;background:#041712;color:#f6e0a4;font-family:Tahoma,sans-serif;text-align:center;padding:18px}img{width:100%;max-width:520px;border-radius:18px;border:2px solid #d4af37}a{display:inline-block;margin-top:16px;background:linear-gradient(135deg,#f6e0a4,#c59b27);color:#041712;padding:13px 28px;border-radius:14px;font-weight:bold;text-decoration:none;font-size:18px}</style></head>
<body><img src="${imgUrl}" alt="${esc(title)}"><br><a href="${base}/">فتح تطبيق آفاق السيرة</a></body></html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).send(html);
    return;
  }

  try {
    const fp = await ensureFont();
    let logoUri = '';
    try {
      const lr = await fetch(base + '/icon.png');
      if (lr.ok) {
        const lb = Buffer.from(await lr.arrayBuffer());
        logoUri = 'data:image/png;base64,' + lb.toString('base64');
      }
    } catch (e) {}

    let mainSize = 104;
    if (main.length > 16) mainSize = 86;
    if (main.length > 24) mainSize = 70;
    if (main.length > 34) mainSize = 56;
    if (main.length > 46) mainSize = 46;

    const subLines = wrapLines(sub, 26).slice(0, 3);
    const subSvg = subLines.map((ln, i) =>
      `<text x="540" y="${870 + i * 68}" font-family="Amiri" font-size="48" fill="#FFF8E3" direction="rtl" text-anchor="middle">${esc(ln)}</text>`
    ).join('');

    const logoNode = logoUri
      ? `<image href="${logoUri}" x="458" y="93" width="164" height="164" clip-path="url(#logoClip)" preserveAspectRatio="xMidYMid slice"/>`
      : `<text x="540" y="195" font-family="Amiri" font-size="52" fill="#F6E0A4" text-anchor="middle">آفاق</text>`;

    const circles = [140, 250, 360, 470, 580, 690].map(r =>
      `<circle cx="540" cy="605" r="${r}" fill="none" stroke="rgba(212,175,55,0.07)" stroke-width="3"/>`
    ).join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
<defs>
  <radialGradient id="bgGrad" cx="50%" cy="32%" r="75%">
    <stop offset="0%" stop-color="#115240"/>
    <stop offset="55%" stop-color="#082D23"/>
    <stop offset="100%" stop-color="#031510"/>
  </radialGradient>
  <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#FFF8D9"/>
    <stop offset="35%" stop-color="#F5D77E"/>
    <stop offset="68%" stop-color="#C99E2A"/>
    <stop offset="100%" stop-color="#7A570A"/>
  </linearGradient>
  <clipPath id="logoClip"><circle cx="540" cy="175" r="82"/></clipPath>
</defs>
<rect width="1080" height="1440" fill="url(#bgGrad)"/>
${circles}
<rect x="34" y="34" width="1012" height="1372" rx="28" fill="none" stroke="#D4AF37" stroke-width="16"/>
<rect x="66" y="66" width="948" height="1308" rx="20" fill="none" stroke="#8B6914" stroke-width="5"/>
${corner(84, 84, 1, 1)}
${corner(996, 84, -1, 1)}
${corner(84, 1356, 1, -1)}
${corner(996, 1356, -1, -1)}
<circle cx="540" cy="175" r="82" fill="#041A14" stroke="#D4AF37" stroke-width="6"/>
${logoNode}
${gold3dText('آفاق السيرة', 540, 310, 68, 0)}
<text x="540" y="400" font-family="Amiri" font-size="46" fill="#F6E0A4" direction="rtl" text-anchor="middle">${esc(title)}</text>
<line x1="320" y1="445" x2="760" y2="445" stroke="#C59B27" stroke-width="4"/>
<circle cx="540" cy="445" r="8" fill="#F6E0A4"/>
${gold3dText(main, 540, 650, mainSize, -3)}
${subSvg}
<rect x="110" y="1110" width="860" height="220" rx="26" fill="rgba(4,23,18,0.88)" stroke="#D4AF37" stroke-width="4"/>
<text x="540" y="1170" font-family="Amiri" font-size="36" fill="#F6E0A4" direction="rtl" text-anchor="middle">✦ تطبيق آفاق السيرة • صدقة جارية ✦</text>
<text x="540" y="1232" font-family="Amiri" font-size="30" fill="#FFF8E0" direction="rtl" text-anchor="middle">حمّل التطبيق: afaq-test.vercel.app</text>
<text x="540" y="1290" font-family="Amiri" font-size="24" fill="rgba(185,212,201,0.9)" direction="rtl" text-anchor="middle">تطوير: Ahmed Abohany</text>
</svg>`;

    const resvg = new Resvg(svg, {
      fitTo: { mode: 'width', value: 1080 },
      font: {
        fontFiles: [fp],
        loadSystemFonts: false,
        defaultFontFamily: 'Amiri'
      }
    });
    const png = resvg.render().asPng();

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).send(png);
  } catch (err) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(500).send(JSON.stringify({ ok: false, error: err.message }));
  }
};
