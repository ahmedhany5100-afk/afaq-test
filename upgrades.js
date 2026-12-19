(function(){
  const askN=()=>{if('Notification'in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});};
  async function webNotif(t,b){
    if(!('Notification'in window)||Notification.permission!=='granted')return;
    try{
      if('serviceWorker'in navigator){const r=await navigator.serviceWorker.getRegistration();if(r&&r.showNotification){await r.showNotification(t,{body:b,icon:'./icon.png',badge:'./icon.png',tag:'afaq-n',renotify:true});return;}}
      new Notification(t,{body:b,icon:'./icon.png'});
    }catch(e){}
  }

  /* ١. إشعارات الأذان والصلاة على النبي */
  const _pa=playAdhan;
  playAdhan=function(isF){
    const el=document.getElementById('adhanAudioEl');
    el.src=isF?'./adhan_fajr.mp3':'./adhan.mp3';el.currentTime=0;
    el.play().catch(()=>{el.src=isF?'https://www.islamcan.com/audio/adhan/azan1.mp3':'https://www.islamcan.com/audio/adhan/azan16.mp3';el.play().catch(()=>playChime(523,.35));});
    webNotif(isF?'🕌 أذان الفجر':'🕌 حان وقت الصلاة',isF?'الصلاة خير من النوم':'حي على الصلاة — آفاق السيرة');
  };
  const _ps=playSalawat;
  playSalawat=function(){_ps();webNotif('🤍 صلِّ على الحبيب ﷺ','اللهم صلِّ وسلم وبارك على نبينا محمد');};
  document.getElementById('adhanAutoToggle')?.addEventListener('change',e=>{if(e.target.checked)askN();});
  document.getElementById('startSalawatBtn')?.addEventListener('click',()=>{askN();setInterval(checkSalawatDue,15000);});
  if(state.salawatOn)setInterval(checkSalawatDue,15000);

  /* ٢. باقي محافظات مصر الـ ٢٧ */
  const extraGovs=[
    {name:'البحيرة',lat:31.0341,lon:30.4682},{name:'كفر الشيخ',lat:31.1107,lon:30.9388},
    {name:'دمياط',lat:31.4175,lon:31.8144},{name:'بورسعيد',lat:31.2653,lon:32.3019},
    {name:'الإسماعيلية',lat:30.5965,lon:32.2715},{name:'السويس',lat:29.9668,lon:32.5498},
    {name:'شمال سيناء',lat:31.1321,lon:33.8033},{name:'جنوب سيناء',lat:27.9158,lon:34.3299},
    {name:'مطروح',lat:31.3543,lon:27.2373},{name:'الفيوم',lat:29.3084,lon:30.8428},
    {name:'بني سويف',lat:29.0661,lon:31.0994},{name:'المنيا',lat:28.1099,lon:30.7503},
    {name:'سوهاج',lat:26.5591,lon:31.6957},{name:'قنا',lat:26.1551,lon:32.7160},
    {name:'البحر الأحمر',lat:27.2579,lon:33.8116},{name:'الوادي الجديد',lat:25.4390,lon:30.5586}
  ];
  extraGovs.forEach(g=>{if(!GOVERNORATES.some(x=>x.name===g.name))GOVERNORATES.push(g);});
  const gSel=document.getElementById('governorateSelect');
  if(gSel){gSel.innerHTML=GOVERNORATES.map(g=>`<option value="${g.name}">${g.name}</option>`).join('');gSel.value=GOVERNORATES.some(x=>x.name===state.governorate)?state.governorate:'القاهرة';}

  /* ٣. إصلاح البوصلة الحية (إزالة التداخل + التنعيم + تحديد الموقع) */
  const oldCBtn=document.getElementById('enableCompassBtn');
  if(oldCBtn){
    const cBtn=oldCBtn.cloneNode(true);oldCBtn.parentNode.replaceChild(cBtn,oldCBtn);
    const gpsBtn=document.createElement('button');gpsBtn.type='button';
    gpsBtn.className='mt-1 mr-1 px-3 py-1 rounded-full bg-white/10 border border-goldMain/40 text-creamBg text-[10px] font-extrabold';
    gpsBtn.textContent='📍 موقعي بدقة';cBtn.parentNode.insertBefore(gpsBtn,cBtn.nextSibling);
    gpsBtn.onclick=()=>{if(!navigator.geolocation)return;gpsBtn.textContent='جاري التحديد...';navigator.geolocation.getCurrentPosition(pos=>{
      currentQiblaDeg=Math.round(calcQiblaBearing(pos.coords.latitude,pos.coords.longitude));
      document.getElementById('qiblaMetaText').textContent=`مكة المكرمة • ${currentQiblaDeg}° (موقعك الحالي)`;
      document.getElementById('qiblaNeedle').style.transform=`rotate(${currentQiblaDeg}deg)`;gpsBtn.textContent='✓ تم تحديد موقعك';
    },()=>{gpsBtn.textContent='📍 موقعي بدقة';},{enableHighAccuracy:true,timeout:8000});};
    let smoothH=null,gotAbs=false;
    const onHead=h=>{if(h==null||isNaN(h))return;gotAbs=true;if(smoothH===null)smoothH=h;else{const d=((h-smoothH+540)%360)-180;smoothH=(smoothH+d*.25+360)%360;}
      const nd=document.getElementById('qiblaNeedle');if(nd)nd.style.transform=`rotate(${Math.round(currentQiblaDeg-smoothH)}deg)`;};
    cBtn.onclick=async()=>{
      if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){const p=await DeviceOrientationEvent.requestPermission().catch(()=>'');if(p!=='granted')return;}
      window.addEventListener('deviceorientationabsolute',e=>{if(e.alpha!=null)onHead((360-e.alpha)%360);},true);
      window.addEventListener('deviceorientation',e=>{if(e.webkitCompassHeading!=null)onHead(e.webkitCompassHeading);else if(e.absolute===true&&e.alpha!=null)onHead((360-e.alpha)%360);},true);
      cBtn.textContent='✓ البوصلة مفعلة';
      setTimeout(()=>{if(!gotAbs)document.getElementById('qiblaMetaText').textContent=`وجّه أعلى الهاتف للشمال واتبع السهم (${currentQiblaDeg}°)`;},2200);
    };
  }

  /* ٤. حفظ المصحف أوفلاين + مشاركة الصور للواتساب مباشرة */
  const _fm=fetchMushafPageData;
  fetchMushafPageData=async function(p){
    try{const l=JSON.parse(localStorage.getItem('afaq_mp_'+p)||'null');if(l&&l.length){mushafCache[p]=l;return l;}}catch(e){}
    const res=await _fm(p);
    if(res&&res.length)try{localStorage.setItem('afaq_mp_'+p,JSON.stringify(res));}catch(e){}
    return res;
  };
  exportAndShareCanvas=function(canvas,filename,minimalUrl){
    canvas.toBlob(async blob=>{
      if(blob&&navigator.canShare){const f=new File([blob],filename,{type:'image/png'});if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return;}catch(e){if(e&&e.name==='AbortError')return;}}}
      const a=document.createElement('a');a.download=filename;a.href=canvas.toDataURL('image/png');a.click();
      window.open(`https://wa.me/?text=${encodeURIComponent(minimalUrl)}`,'_blank','noopener');
    },'image/png');
  };

  /* ٥. التفسير الميسر + سماع ومشاركة أي آية باللمس */
  const _bp=buildPageCardHTML;
  buildPageCardHTML=function(p,ayahs){
    let body='',lastS=0;
    for(const a of ayahs){
      let txt=a.text||'';
      if(a.surah.number!==lastS&&a.numberInSurah===1){
        body+=`<div id="surah-banner-${a.surah.number}" class="surah-banner scroll-mt-28 text-center font-bold text-xl py-1.5 my-3 rounded-lg">${a.surah.name}</div>`;
        if(a.surah.number!==1&&a.surah.number!==9){body+=`<div class="text-center text-xl mb-2 opacity-95">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>`;txt=stripLeadingBasmala(txt);}
      }
      lastS=a.surah.number;
      if(txt)body+=`<span data-ar="${a.surah.number}:${a.numberInSurah}" data-sn="${a.surah.name}" data-at="${txt.replace(/"/g,'&quot;')}" class="cursor-pointer active:bg-goldMain/25 rounded">${txt} <span class="ayah-mark">﴿${a.numberInSurah}﴾</span></span> `;
    }
    return `<article class="mushaf-fullscreen" data-vpage="${p}" data-vsurah="${ayahs[0].surah.number}" data-vsurah-name="${ayahs[0].surah.name}"><div class="mushaf-script-lg" style="font-size:${mushafFontSize}px;">${body}</div><div class="flex items-center justify-center pt-3 mt-4 border-t border-goldMain/35"><span class="px-3.5 py-1 rounded-full soft-card text-[11px] font-extrabold accent-text" dir="ltr">صفحة ${p} • الجزء ${ayahs[0].juz}</span></div></article>`;
  };
  document.body.insertAdjacentHTML('beforeend',`<div id="ayMod" class="hidden fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4"><div class="surface-card rounded-t-3xl sm:rounded-3xl w-full max-w-md p-5 space-y-3 shadow-2xl max-h-[82vh] overflow-y-auto"><div class="flex justify-between items-center border-b border-goldMain/30 pb-2"><b id="ayTit" class="text-sm accent-text"></b><button type="button" onclick="document.getElementById('ayMod').classList.add('hidden')" class="text-xl accent-text px-1">×</button></div><p id="ayAr" class="font-quran text-2xl leading-[2.1] text-center accent-text bg-goldMain/10 rounded-2xl p-3"></p><div class="soft-card rounded-2xl p-3"><p class="text-[11px] font-extrabold text-[#b88a2d]">التفسير الميسر:</p><p id="ayTaf" class="text-xs sm:text-sm leading-relaxed font-semibold mt-1"></p></div><div class="grid grid-cols-2 gap-2"><button id="ayLis" type="button" class="py-2.5 rounded-full bg-[#0e7a53] text-white text-xs font-extrabold">🔊 سماع الآية</button><button id="ayShr" type="button" class="brushed-gold-btn py-2.5 rounded-full text-xs font-extrabold">🖼️ مشاركة كارت</button></div></div></div>`);
  let selA={r:'1:1',s:'',t:''};
  document.getElementById('mushafVerticalStream')?.addEventListener('click',async e=>{
    const sp=e.target.closest('[data-ar]');if(!sp)return;
    selA={r:sp.dataset.ar,s:sp.dataset.sn,t:sp.dataset.at};
    document.getElementById('ayTit').textContent=`${selA.s} — آية ${selA.r.split(':')[1]}`;
    document.getElementById('ayAr').textContent=selA.t;
    document.getElementById('ayTaf').textContent='جاري تحميل التفسير...';
    document.getElementById('ayMod').classList.remove('hidden');
    try{const res=await fetch(`https://api.alquran.cloud/v1/ayah/${selA.r}/ar.muyassar`),j=await res.json();document.getElementById('ayTaf').textContent=j?.data?.text||'غير متوفر حالياً';}catch(err){document.getElementById('ayTaf').textContent='تأكد من الإنترنت للتفسير';}
  });
  document.getElementById('ayLis').onclick=async()=>{try{const r=await fetch(`https://api.alquran.cloud/v1/ayah/${selA.r}/ar.alafasy`),j=await r.json();if(j?.data?.audio)playStream(j.data.audio,`${selA.s} (${selA.r.split(':')[1]})`,'تلاوة الآية');}catch(e){}};
  document.getElementById('ayShr').onclick=()=>{document.getElementById('ayMod').classList.add('hidden');shareRoyalQuoteCard(selA.s,selA.t,`الآية ${selA.r.split(':')[1]} • آفاق السيرة`);};
})();
