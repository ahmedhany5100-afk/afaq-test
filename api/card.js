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
    while (s.length % 4) s += '=';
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
  for (let i = 12; i >= 1; i--) {
    const c = i > 6 ? '#2e1f02' : (i > 3 ? '#5c4108' : '#8c6614');
    o += `<text x="${x + i}" y="${y + i * 1.6}" font-family="Amiri" font-size="${size}" fill="${c}" text-anchor="middle" direction="rtl">${s}</text>`;
  }
  o += `<text x="${x}" y="${y}" font-family="Amiri" font-size="${size}" fill="url(#gg)" stroke="#FFF8D9" stroke-width="1.8" text-anchor="middle" direction="rtl">${s}</text></g>`;
  return o;
}

function corner(cx, cy, sx, sy) {
  return `<g transform="translate(${cx},${cy}) scale(${sx},${sy})" fill="none" stroke="#D4AF37" stroke-width="7">
    <path d="M0,150 Q0,0 150,0"/>
    <path d="M20,20 Q20,60 60,60 Q60,20 20,20Z"/>
    <circle cx="48" cy="48" r="16"/>
    <path d="M25,95 Q55,55 95,25"/>
  </g>`;
}

module.exports = async (req, res) => {
  const u = new URL(req.url, 'https://afaq-test.vercel.app');
  const q = u.searchParams;
  const base = 'https://afaq-test.vercel.app';

  const t = q.get('t') || 'g';
  const idx = Number(q.get('i') || 0);
  const name = (b64dec(q.get('n')) || q.get('name') || '').trim().slice(0, 36);

  let title = '', main = '', sub = '';
  if (t === 'g') {
    title = 'إهداء محبة في الله';
    main = 'إلى: ' + (name || 'من تحب');
    sub = 'ربنا يحفظه ويبارك فيه ويسعده';
  } else if (t === 'h') {
    const it = HADITHS[idx] || HADITHS[0];
    title = 'حديث اليوم';
    main = it[1];
    sub = it[0] + ' - ' + it[2];
  } else if (t === 'd') {
    const it = DUAS[idx] || DUAS[0];
    title = it[0];
    main = it[1];
    sub = it[2];
  } else if (t === 'm') {
    const nMedal = Number(q.get('i') || 1000);
    title = 'أكرمني الله أن أذكره';
    main = (name ? name + ' - ' : '') + 'أتممت ' + nMedal + ' تسبيحة';
    sub = 'صدقة جارية - فاذكروني أذكركم';
  }

  if (!q.get('img')) {
    const ps = new URLSearchParams({ img: '1', t, i: String(idx), n: q.get('n') || '', v: '40' });
    const imgUrl = `${base}/c?${ps}`;
    const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | آفاق السيرة</title>
<meta property="og:title" content="${esc(title)} - آفاق السيرة">
<meta property="og:description" content="${esc(main)} - ${esc(sub)}">
<meta property="og:image" content="${imgUrl}">
<meta property="og:image:width" content="1080"><meta property="og:image:height" content="1440">
<meta name="twitter:card" content="summary_large_image">
<style>body{margin:0;background:#031510;color:#f6e0a4;font-family:Tahoma,sans-serif;text-align:center;padding:16px}img{width:100%;max-width:480px;border-radius:16px;border:1.5px solid #c59b27}a{display:inline-block;margin-top:14px;background:linear-gradient(135deg,#f6e0a4,#c59b27);color:#041712;padding:11px 26px;border-radius:12px;font-weight:bold;text-decoration:none;font-size:16px}</style></head>
<body><img src="${imgUrl}" alt="${esc(title)}"><br><a href="${base}/">فتح تطبيق آفاق السيرة</a></body></html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(html);
  }

  try {
    const fp = await getFont();

    let logoB64 = '';
    try {
      const lr = await fetch(base + '/icon.png?v=2');
      if (lr.ok) {
        const lb = Buffer.from(await lr.arrayBuffer());
        if (lb.length > 500) logoB64 = 'data:image/png;base64,' + lb.toString('base64');
      }
    } catch (e) {}

    let ms = 92;
    if (main.length > 13) ms = 76;
    if (main.length > 20) ms = 62;
    if (main.length > 30) ms = 50;
    if (main.length > 44) ms = 40;

    const rings = [140, 260, 380, 500, 620, 740].map(r =>
      `<circle cx="540" cy="605" r="${r}" fill="none" stroke="rgba(212,175,55,0.05)" stroke-width="3"/>`
    ).join('');

    const logoBox = logoB64
      ? `<g>
          <circle cx="540" cy="185" r="95" fill="#031510" stroke="#D4AF37" stroke-width="6"/>
          <circle cx="540" cy="185" r="85" fill="#031510" stroke="#8B6914" stroke-width="3"/>
          <clipPath id="lc"><circle cx="540" cy="185" r="81"/></clipPath>
          <image href="${logoB64}" xlink:href="${logoB64}" x="459" y="104" width="162" height="162" preserveAspectRatio="xMidYMid slice" clip-path="url(#lc)"/>
        </g>`
      : `<circle cx="540" cy="185" r="88" fill="#031510" stroke="#D4AF37" stroke-width="6"/>`;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="1440" viewBox="0 0 1080 1440">
<defs>
  <radialGradient id="bg" cx="50%" cy="30%" r="80%">
    <stop offset="0%" stop-color="#0E4A39"/>
    <stop offset="50%" stop-color="#06281F"/>
    <stop offset="100%" stop-color="#02100C"/>
  </radialGradient>
  <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#FFF9DC"/>
    <stop offset="35%" stop-color="#F5D77E"/>
    <stop offset="70%" stop-color="#C89B2B"/>
    <stop offset="100%" stop-color="#7A570A"/>
  </linearGradient>
  <linearGradient id="borderG" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#F6E0A4"/>
    <stop offset="50%" stop-color="#C59B27"/>
    <stop offset="100%" stop-color="#8B6914"/>
  </linearGradient>
</defs>
<rect width="1080" height="1440" fill="url(#bg)"/>
${rings}
<rect x="30" y="30" width="1020" height="1380" rx="24" fill="none" stroke="url(#borderG)" stroke-width="14"/>
<rect x="58" y="58" width="964" height="1324" rx="16" fill="none" stroke="#C59B27" stroke-width="3"/>
${corner(76, 76, 1, 1)}
${corner(1004, 76, -1, 1)}
${corner(76, 1364, 1, -1)}
${corner(1004, 1364, -1, -1)}
${logoBox}
${gold3d('آفاق السيرة', 540, 335, 72, 0)}
<text x="540" y="425" font-family="Amiri" font-size="44" fill="#F6E0A4" text-anchor="middle" direction="rtl">${esc(title)}</text>
<line x1="290" y1="468" x2="790" y2="468" stroke="#C59B27" stroke-width="3"/>
<circle cx="540" cy="468" r="7" fill="#F6E0A4"/>
${gold3d(main, 540, 690, ms, -2.5)}
<text x="540" y="905" font-family="Amiri" font-size="46" fill="#FFF8E3" text-anchor="middle" direction="rtl">${esc(sub)}</text>
<text x="540" y="985" font-family="Amiri" font-size="34" fill="#C59B27" text-anchor="middle" direction="rtl">أحببت لك الخير فشاركتك تطبيق آفاق السيرة</text>
<rect x="95" y="1110" width="890" height="225" rx="22" fill="rgba(3,18,13,0.88)" stroke="url(#borderG)" stroke-width="4"/>
<text x="540" y="1170" font-family="Amiri" font-size="38" fill="#F6E0A4" text-anchor="middle" direction="rtl">تطبيق آفاق السيرة - صدقة جارية</text>
<text x="540" y="1235" font-family="Amiri" font-size="31" fill="#FFF8E0" text-anchor="middle" direction="rtl">لتحميل التطبيق: afaq-test.vercel.app</text>
<text x="540" y="1295" font-family="Amiri" font-size="23" fill="rgba(185,212,201,0.8)" text-anchor="middle" direction="rtl">تطوير: Ahmed Abohany</text>
</svg>`;

    const resvg = new Resvg(svg, {
      fitTo: { mode: 'width', value: 1080 },
      font: { fontFiles: [fp], loadSystemFonts: false, defaultFontFamily: 'Amiri' }
    });
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(resvg.render().asPng());
  } catch (e) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(500).send(JSON.stringify({ ok: false, error: e.message }));
  }
};
