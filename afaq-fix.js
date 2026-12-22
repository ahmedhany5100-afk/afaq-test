// afaq-fix.js — يتحط بعد سكربت التطبيق مباشرة
(() => {
  const R = Math.PI / 180;
  if (!localStorage.getItem(KEY)) state.gov = 'حلوان';
  document.getElementById('govSelect').value = state.gov;
  const gov = () => GOVS.find(g => g.n === state.gov) || GOVS[0];

  /* 1) المواقيت أوف لاين (طريقة الهيئة المصرية: فجر 19.5 وعشاء 17.5) */
  function calc(date) {
    const { lat, lon } = gov();
    const noonUTC = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12);
    const d = noonUTC / 86400000 + 2440587.5 - 2451545 - lon / 360;
    const g = (357.529 + 0.98560028 * d) * R, q = 280.459 + 0.98564736 * d;
    const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R;
    const e = (23.439 - 0.00000036 * d) * R;
    const dec = Math.asin(Math.sin(e) * Math.sin(L));
    const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / R / 15;
    let eqt = ((q / 15 - ra) % 24 + 24) % 24; if (eqt > 12) eqt -= 24;
    const noon = 12 - eqt - lon / 15; // UTC
    const hourAngle = alt => Math.acos((Math.sin(alt * R) - Math.sin(lat * R) * Math.sin(dec)) /
      (Math.cos(lat * R) * Math.cos(dec))) / R / 15;
    const asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(lat * R - dec)))) / R;
    const at = h => new Date(noonUTC + Math.round((h - 12) * 60) * 60000);
    return {
      Fajr: at(noon - hourAngle(-19.5)), Dhuhr: at(noon), Asr: at(noon + hourAngle(asrAlt)),
      Maghrib: at(noon + hourAngle(-0.833)), Isha: at(noon + hourAngle(-17.5))
    };
  }
  const hm = t => String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
  let day = '';
  function refresh() {
    day = new Date().toDateString();
    const t = calc(new Date());
    P.forEach(p => state.times[p.k] = hm(t[p.k]));
    save(); renderPrayers(); initDates();
  }

  /* 2) الإشعارات الأصلية (تشتغل والتطبيق مقفول لو الـ APK معمول بـ Capacitor) */
  const LN = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins.LocalNotifications : null;
  const quiet = t => t.getHours() >= 23 || t.getHours() < 6;
  let queue = Promise.resolve();
  const schedule = () => { queue = queue.then(doSchedule).catch(e => console.warn(e)); };
  async function doSchedule() {
    if (!LN) return;
    if ((await LN.requestPermissions()).display !== 'granted') return;
    await LN.createChannel({ id: 'adhan', name: 'الأذان', importance: 5, sound: 'adhan.mp3' });
    await LN.createChannel({ id: 'salawat', name: 'الصلاة على النبي', importance: 4, sound: 'salawat.mp3' });
    const old = (await LN.getPending()).notifications;
    if (old.length) await LN.cancel({ notifications: old });
    const list = [], now = Date.now();
    const add = (channelId, title, at) => list.push({
      id: list.length + 1, channelId, title, body: 'آفاق السيرة', schedule: { at, allowWhileIdle: true }
    });
    if (state.adhanAuto) for (let i = 0; i < 7; i++) {
      const date = new Date(); date.setDate(date.getDate() + i);
      const t = calc(date);
      P.forEach(p => { if (t[p.k] > now) add('adhan', 'حان الآن أذان ' + p.l, t[p.k]); });
    }
    if (state.salawatOn) {
      const step = state.salawatMin * 60000;
      for (let x = now + step; x < now + 3 * 86400000 && list.length < 300; x += step)
        if (!quiet(new Date(x))) add('salawat', 'صلِّ على النبي ﷺ', new Date(x));
    }
    if (list.length) await LN.schedule({ notifications: list });
  }

  /* 3) التشغيل والتطبيق مفتوح */
  const startSal = () => {
    state.salawatOn = true;
    state.salawatMin = Number(document.getElementById('salawatMin').value);
    state.salNext = Date.now() + state.salawatMin * 60000;
    state.salawatNext = 0; save(); playSalawat(); updateSalawatUI(); schedule();
  };
  document.getElementById('startSalawatBtn').onclick = startSal;
  document.getElementById('salawatMin').onchange = () => { if (state.salawatOn) startSal(); };
  document.getElementById('stopSalawatBtn').onclick = () => {
    state.salawatOn = false; state.salawatNext = state.salNext = 0; save();
    salEl.pause(); updateSalawatUI(); schedule();
  };
  if (state.salawatOn) { state.salNext = state.salNext || Date.now() + state.salawatMin * 60000; state.salawatNext = 0; }

  document.getElementById('adhanAuto').onchange = e => {
    state.adhanAuto = e.target.checked; save(); schedule();
    // فتح إذن الصوت بضغطة المستخدم
    if (state.adhanAuto && !LN) { adEl.src = './adhan.mp3'; adEl.muted = true; adEl.play().then(() => { adEl.pause(); adEl.muted = false; }).catch(() => adEl.muted = false); }
  };
  document.getElementById('govSelect').onchange = e => { state.gov = e.target.value; save(); refresh(); updateQibla(); schedule(); };

  let last = '';
  setInterval(() => {
    const now = new Date();
    if (now.toDateString() !== day) { refresh(); schedule(); }
    if (LN) return; // الإشعار الأصلي هو اللي بيشغل الصوت
    const p = P.find(p => state.times[p.k] === hm(now));
    if (state.adhanAuto && p && last !== day + p.k) {
      last = day + p.k; adEl.muted = false; adEl.src = './adhan.mp3'; adEl.play().catch(() => {});
    }
    if (state.salawatOn && state.salNext && Date.now() >= state.salNext) {
      state.salNext = Date.now() + state.salawatMin * 60000; save();
      if (!quiet(now)) playSalawat();
    }
  }, 1000);

  /* 4) البوصلة */
  let listening = false;
  document.getElementById('compassBtn').onclick = async () => {
    const info = document.getElementById('qiblaInfo');
    try {
      if (typeof DeviceOrientationEvent.requestPermission === 'function' &&
          await DeviceOrientationEvent.requestPermission() !== 'granted') { info.textContent = 'اسمح بالوصول لحساس الحركة'; return; }
    } catch (e) { return; }
    if (listening) return; listening = true;
    let got = false;
    const onTurn = e => {
      let h = e.webkitCompassHeading;
      if (h == null && e.absolute && e.alpha != null) h = 360 - e.alpha;
      if (h == null) return;
      got = true;
      h += (screen.orientation?.angle || 0) + 5; // تصحيح الانحراف المغناطيسي التقريبي لمصر
      document.getElementById('qiblaNeedle').style.transform = `rotate(${qDeg - h}deg)`;
    };
    window.addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', onTurn);
    setTimeout(() => { if (!got) info.textContent = `البوصلة غير متاحة على الجهاز. القبلة ${qDeg}° من الشمال`; }, 3000);
  };

  refresh(); updateQibla(); updateSalawatUI(); schedule();
  window.__afaqCalc = calc;
})();
