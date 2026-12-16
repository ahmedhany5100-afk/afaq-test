const fs = require('fs');
const { Resvg } = require('@resvg/resvg-js');

let fontCache = null;
async function getFont() {
  if (fontCache && fs.existsSync(fontCache)) return fontCache;
  const tmp = '/tmp/Amiri-Bold.ttf';
  if (fs.existsSync(tmp) && fs.statSync(tmp).size > 20000) { fontCache = tmp; return tmp; }
  for (const u of [
    'https://cdn.jsdelivr.net/npm/@expo-google-fonts/amiri@0.2.3/Amiri_700Bold.ttf',
    'https://unpkg.com/@expo-google-fonts/amiri@0.2.3/Amiri_700Bold.ttf',
    'https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/Amiri-Bold.ttf'
  ]) {
    try {
      const r = await fetch(u);
      if (!r.ok) continue;
      const b = Buffer.from(await r.arrayBuffer());
      if (b.length < 20000) continue;
      fs.writeFileSync(tmp, b);
      fontCache = tmp;
      return tmp;
    } catch (e) {}
  }
  throw new Error('Font failed');
}

const esc = s => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function b64dec(s) {
  if (!s) return '';
  try {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    return decodeURIComponent(escape(Buffer.from(s, 'base64').toString('binary')));
  } catch (e) { return ''; }
}

const HADITHS = [
  ['كلمتان خفيفتان','«كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ»','متفق عليه'],
  ['أحب الناس إلى الله','«أَحَبُّ النَّاسِ إِلَى اللَّهِ أَنْفَعُهُمْ لِلنَّاسِ، وَأَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ سُرُورٌ تُدْخِلُهُ عَلَى مُسْلِمٍ»','رواه الطبراني'],
  ['تفريج الكربات','«مَنْ نَفَّسَ عَنْ مُؤْمِنٍ كُرْبَةً مِنْ كُرَبِ الدُّنْيَا، نَفَّسَ اللَّهُ عَنْهُ كُرْبَةً مِنْ كُرَبِ يَوْمِ الْقِيَامَةِ»','رواه مسلم'],
  ['الصدقة الجارية','«إِذَا مَاتَ الْإِنْسَانُ انْقَطَعَ عَمَلُهُ إِلَّا مِنْ ثَلَاثَةٍ: صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ»','رواه مسلم'],
  ['الصلاة على النبي','«مَنْ صَلَّى عَلَيَّ صَلَاةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْرًا»','رواه مسلم']
];
const DUAS = [
  ['دعاء آدم عليه السلام','﴿رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ﴾','التوبة'],
  ['دعاء يونس عليه السلام','﴿لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ﴾','الأنبياء'],
  ['دعاء أيوب عليه السلام','﴿أَنِّي مَسَّنِيَ الضُّرُّ وَأَنتَ أَرْحَمُ الرَّاحِمِينَ﴾','الأنبياء'],
  ['دعاء موسى عليه السلام','﴿رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي﴾','طه'],
  ['دعاء زكريا عليه السلام','﴿رَبِّ لَا تَذَرْنِي فَرْدًا وَأَنتَ خَيْرُ الْوَارِثِينَ﴾','الأنبياء'],
  ['دعاء إبراهيم عليه السلام','﴿رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ﴾','إبراهيم'],
  ['دعاء نبينا محمد','﴿رَّبِّ زِدْنِي عِلْمًا﴾','طه'],
  ['من جوامع الدعاء','﴿رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ﴾','البقرة']
];

function gold3d(txt, x, y, size, rot) {
  const s = esc(txt);
  let o = `<g transform="rotate(${rot} ${x} ${y})">`;
  for (let i = 10; i >= 1; i--) {
    const c = i > 5 ? '#3a2803' : (i > 3 ? '#6b4d0a' : '#9b7417');
    o += `<text x="${x + i}" y="${y + i * 1.5}" font-family="Amiri" font-size="${size}" fill="${c}" text-anchor="middle" direction="rtl">${s}</text>`;
  }
  o += `<text x="${x}" y="${y}" font-family="Amiri" font-size="${size}" fill="url(#gg)" stroke="#FFF8D9" stroke-width="1.6" text-anchor="middle" direction="rtl">${s}</text></g>`;
  return o;
}
function corner(cx, cy, sx, sy) {
  return `<g transform="translate(${cx},${cy}) scale(${sx},${sy})" fill="none" stroke="#D4AF37" stroke-width="6">
    <path d="M0,130 Q0,0 130,0"/><circle cx="42" cy="42" r="18"/><path d="M20,78 Q46,46 78,20"/>
  </g>`;
}

module.exports = async (req, res) => {
  const u = new URL(req.url, 'https://afaq-test.vercel.app');
  const q = u.searchParams;
  const base = 'https://afaq-test.vercel.app';

  const t = q.get('t') || 'g';
  const idx = Number(q.get('i') || 0);
  const name = (b64dec(q.get('n')) || q.get('name') || '').trim().slice(0, 36);

  let title = q.get('title') || '', main = q.get('main') || '', sub = q.get('sub') || '';
  if (t === 'g') {
    title = title || 'إهداء محبة في الله';
    main = main || ('إلى: ' + (name || 'من تحب'));
    sub = sub || 'ربنا يحفظك ويبارك فيك ويسعدك';
  } else if (t === 'h') {
    const it = HADITHS[idx] || HADITHS[0];
    title = title || 'حديث اليوم';
    main = main || it[1];
    sub = sub || (it[0] + ' - ' + it[2]);
  } else if (t === 'd') {
    const it = DUAS[idx] || DUAS[0];
    title = title || it[0];
    main = main || it[1];
    sub = sub || it[2];
  } else if (t === 'm') {
    const nMedal = Number(q.get('i') || 1000);
    title = title || 'أكرمني الله أن أذكره';
    main = main || ((name ? name + ' - ' : '') + 'أتممت ' + nMedal + ' تسبيحة');
    sub = sub || 'صدقة جارية - فاذكروني أذكركم';
  }

  if (!q.get('img')) {
    const ps = new URLSearchParams({ img: '1', t, i: String(idx), n: q.get('n') || '', v: '30' });
    const imgUrl = `${base}/c?${ps}`;
    const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | آفاق السيرة</title>
<meta property="og:title" content="${esc(title)} - آفاق السيرة">
<meta property="og:description" content="${esc(main)} - ${esc(sub)}">
<meta property="og:image" content="${imgUrl}">
<meta property="og:image:width" content="1080"><meta property="og:image:height" content="1440">
<meta name="twitter:card" content="summary_large_image">
<style>body{margin:0;background:#041712;color:#f6e0a4;font-family:Tahoma,sans-serif;text-align:center;padding:16px}img{width:100%;max-width:480px;border-radius:16px;border:1.5px solid #c59b27}a{display:inline-block;margin-top:14px;background:linear-gradient(135deg,#f6e0a4,#c59b27);color:#041712;padding:11px 26px;border-radius:12px;font-weight:bold;text-decoration:none;font-size:16px}</style></head>
<body><img src="${imgUrl}" alt="${esc(title)}"><br><a href="${base}/">فتح تطبيق آفاق السيرة</a></body></html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(html);
  }

  try {
    const fp = await getFont();
    let ms = 92;
    if (main.length > 14) ms = 76;
    if (main.length > 22) ms = 62;
    if (main.length > 32) ms = 50;
    if (main.length > 46) ms = 40;

    const circles = [140, 250, 360, 470, 580, 690].map(r =>
      `<circle cx="540" cy="605" r="${r}" fill="none" stroke="rgba(212,175,55,0.06)" stroke-width="3"/>`
    ).join('');

    const logo = `<g transform="translate(540,170)">
      <circle cx="0" cy="0" r="78" fill="#041A14" stroke="url(#gg)" stroke-width="5"/>
      <path d="M-22,-16 C-36,-38 -8,-58 18,-46 C0,-40 -6,-22 6,-8 Z" fill="#F6E0A4"/>
      <polygon points="30,-38 34,-28 45,-27 37,-19 39,-9 30,-14 21,-9 23,-19 15,-27 26,-28" fill="#D4AF37"/>
      <path d="M-38,10 Q0,26 38,10 L38,32 Q0,48 -38,32 Z" fill="#D4AF37" stroke="#F6E0A4" stroke-width="2.5"/>
      <line x1="0" y1="18" x2="0" y2="40" stroke="#F6E0A4" stroke-width="2.5"/>
    </g>`;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
<defs>
  <radialGradient id="bg" cx="50%" cy="32%" r="75%">
    <stop offset="0%" stop-color="#0F4B3A"/><stop offset="55%" stop-color="#07281F"/><stop offset="100%" stop-color="#031510"/>
  </radialGradient>
  <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#FFF8D9"/><stop offset="40%" stop-color="#F0D078"/><stop offset="75%" stop-color="#C59B27"/><stop offset="100%" stop-color="#7A570A"/>
  </linearGradient>
</defs>
<rect width="1080" height="1440" fill="url(#bg)"/>
${circles}
<rect x="34" y="34" width="1012" height="1372" rx="26" fill="none" stroke="#D4AF37" stroke-width="14"/>
<rect x="64" y="64" width="952" height="1312" rx="18" fill="none" stroke="#8B6914" stroke-width="4"/>
${corner(82, 82, 1, 1)}${corner(998, 82, -1, 1)}${corner(82, 1358, 1, -1)}${corner(998, 1358, -1, -1)}
${logo}
${gold3d('آفاق السيرة', 540, 300, 62, 0)}
<text x="540" y="385" font-family="Amiri" font-size="42" fill="#F6E0A4" text-anchor="middle" direction="rtl">${esc(title)}</text>
<line x1="330" y1="425" x2="750" y2="425" stroke="#C59B27" stroke-width="3"/>
<circle cx="540" cy="425" r="7" fill="#F6E0A4"/>
${gold3d(main, 540, 635, ms, -3)}
<text x="540" y="855" font-family="Amiri" font-size="44" fill="#FFF8E3" text-anchor="middle" direction="rtl">${esc(sub)}</text>
<rect x="110" y="1115" width="860" height="205" rx="22" fill="rgba(4,23,18,0.85)" stroke="#C59B27" stroke-width="3"/>
<text x="540" y="1170" font-family="Amiri" font-size="34" fill="#F6E0A4" text-anchor="middle" direction="rtl">تطبيق آفاق السيرة - صدقة جارية</text>
<text x="540" y="1228" font-family="Amiri" font-size="28" fill="#FFF8E0" text-anchor="middle" direction="rtl">حمّل التطبيق: afaq-test.vercel.app</text>
<text x="540" y="1284" font-family="Amiri" font-size="22" fill="rgba(185,212,201,0.85)" text-anchor="middle" direction="rtl">تطوير: Ahmed Abohany</text>
</svg>`;

    const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1080 }, font: { fontFiles: [fp], loadSystemFonts: false, defaultFontFamily: 'Amiri' } });
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(resvg.render().asPng());
  } catch (e) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(500).send(JSON.stringify({ ok: false, error: e.message }));
  }
};
