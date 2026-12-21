(function(){
  if(window.__AFAQ_UP__)return;
  window.__AFAQ_UP__=1;
  const EX=window.AFAQ_EXTRA||{};

  if(typeof cancelNativeSalawatAlarm==='function')cancelNativeSalawatAlarm();
  scheduleNativeSalawatAlarm=async function(){};
  document.getElementById('startSalawatBtn')?.addEventListener('click',()=>{setInterval(checkSalawatDue,15000);});
  if(state.salawatOn)setInterval(checkSalawatDue,15000);

  /* تصليح عرض اسم الشيخ كامل بدل كلمة الصمد */
  updateMushafReciterLabel=function(){
    const el=document.getElementById('mushafReciterName'); if(!el)return;
    const r=RECITERS.find(x=>x.id===state.reciterId)||RECITERS[0];
    el.textContent=r.name;
  };
  updateMushafReciterLabel();

  /* ١. أذكار السنة الكاملة وحفظ التقدم يومياً */
  if(EX.HISN&&EX.HISN.length&&typeof HISN_CATEGORIES!=='undefined'){
    HISN_CATEGORIES.length=0; EX.HISN.forEach(c=>HISN_CATEGORIES.push(c));
    try{
      if(localStorage.getItem('afaq_hisn_day')===todayISO()) Object.assign(hisnCounts,JSON.parse(localStorage.getItem('afaq_hisn_counts')||'{}'));
      else{localStorage.setItem('afaq_hisn_day',todayISO());localStorage.setItem('afaq_hisn_counts','{}');}
    }catch(e){}
    document.getElementById('adhkarVerticalList')?.addEventListener('click',()=>{try{localStorage.setItem('afaq_hisn_day',todayISO());localStorage.setItem('afaq_hisn_counts',JSON.stringify(hisnCounts));}catch(e){}});
    if(typeof renderHisnHub==='function')renderHisnHub('');
  }

  /* ٢. كل محافظات مصر + بوصلة كبيرة وواضحة */
  [
    {name:'البحيرة',lat:31.0341,lon:30.4682},{name:'كفر الشيخ',lat:31.1107,lon:30.9388},
    {name:'دمياط',lat:31.4175,lon:31.8144},{name:'بورسعيد',lat:31.2653,lon:32.3019},
    {name:'الإسماعيلية',lat:30.5965,lon:32.2715},{name:'السويس',lat:29.9668,lon:32.5498},
    {name:'شمال سيناء',lat:31.1321,lon:33.8033},{name:'جنوب سيناء',lat:27.9158,lon:34.3299},
    {name:'مطروح',lat:31.3543,lon:27.2373},{name:'الفيوم',lat:29.3084,lon:30.8428},
    {name:'بني سويف',lat:29.0661,lon:31.0994},{name:'المنيا',lat:28.1099,lon:30.7503},
    {name:'سوهاج',lat:26.5591,lon:31.6957},{name:'قنا',lat:26.1551,lon:32.7160},
    {name:'البحر الأحمر',lat:27.2579,lon:33.8116},{name:'الوادي الجديد',lat:25.4390,lon:30.5586}
  ].forEach(g=>{if(!GOVERNORATES.some(x=>x.name===g.name))GOVERNORATES.push(g);});
  const gSel=document.getElementById('governorateSelect');
  if(gSel){gSel.innerHTML=GOVERNORATES.map(g=>`<option value="${g.name}">${g.name}</option>`).join('');gSel.value=GOVERNORATES.some(x=>x.name===state.governorate)?state.governorate:'القاهرة';}

  const cBtn=document.getElementById('enableCompassBtn');
  if(cBtn)cBtn.style.display='none';
  const nd=document.getElementById('qiblaNeedle');
  if(nd&&nd.parentElement){
    const dial=nd.parentElement;
    dial.className='relative w-44 h-44 mx-auto rounded-full border-[3px] border-goldMain bg-[#031d16] shadow-2xl flex items-center justify-center shrink-0 my-2';
    dial.innerHTML=`<span class="absolute top-1.5 text-xs font-extrabold text-goldLight">ش</span><span class="absolute bottom-1.5 text-[10px] font-bold text-creamBg/65">ج</span><span class="absolute right-2 text-[10px] font-bold text-creamBg/65">ق</span><span class="absolute left-2 text-[10px] font-bold text-creamBg/65">غ</span><div id="qiblaNeedle" class="w-full h-full flex items-center justify-center transition-transform duration-150" style="transform:rotate(${currentQiblaDeg}deg)"><div class="relative w-3 h-28 flex flex-col items-center"><div class="w-0 h-0 border-l-[10px] border-r-[10px] border-b-[46px] border-l-transparent border-r-transparent border-b-[#f4dc8a]"></div><div class="w-0 h-0 border-l-[8px] border-r-[8px] border-t-[34px] border-l-transparent border-r-transparent border-t-creamBg/30"></div><span class="absolute -top-4 text-sm">🕋</span></div></div><span class="absolute w-4 h-4 rounded-full bg-goldMain border-2 border-[#031d16]"></span>`;
    dial.parentElement.className='flex flex-col items-center text-center gap-2';
  }
  const cHint=document.querySelector('#tab-khatmah .bg-black\\/20');
  if(cHint)cHint.textContent=`اتجاه القبلة: ${currentQiblaDeg}° جنوب شرق — وجّه حرف (ش) نحو الشمال`;
  let smH=null;
  window.addEventListener('deviceorientationabsolute',e=>{
    if(e.alpha==null||Math.abs(e.beta||0)>38||Math.abs(e.gamma||0)>38)return;
    const h=(360-e.alpha)%360; smH=smH===null?h:(smH+((((h-smH+540)%360)-180)*.2)+360)%360;
    const n2=document.getElementById('qiblaNeedle');if(n2)n2.style.transform=`rotate(${Math.round(currentQiblaDeg-smH)}deg)`;
  },true);

  /* ٣. شبكة الرئيسية المنظمة (٩ مربعات خالصة بدون أي فيديوهات) */
  const qGrid=document.querySelector('#tab-home .grid.grid-cols-3');
  if(qGrid){
    qGrid.className='grid grid-cols-3 gap-2.5';
    const items=[
      {t:'mushaf',i:'📖',l:'المصحف الشريف'},{t:'adhkar',i:'📿',l:'حصن المسلم'},{t:'tasbih',i:'🏅',l:'المسبحة الذكية'},
      {t:'reciters',i:'🎙️',l:'القراء والإذاعة'},{t:'khatmah',i:'🧭',l:'القبلة والختمة'},{t:'duas',i:'🤲',l:'أدعية الأنبياء'},
      {t:'hadith_go',i:'📜',l:'أقوال الرسول ﷺ'},{t:'gift',i:'🎁',l:'كروت الإهداء'},{t:'tasbih',i:'🏆',l:'الإنجازات'}
    ];
    qGrid.innerHTML=items.map(x=>`<button type="button" data-home-nav="${x.t}" class="surface-card border border-goldMain/60 rounded-2xl py-3.5 px-1.5 flex flex-col items-center justify-center gap-1.5 text-[11px] font-extrabold accent-text shadow-sm active:scale-95 transition"><span class="text-2xl">${x.i}</span><span>${x.l}</span></button>`).join('');
    qGrid.querySelectorAll('[data-home-nav]').forEach(b=>b.onclick=()=>{
      if(b.dataset.homeNav==='hadith_go'){activeDuaCat='hadith';activeDuaIdx=0;switchTab('duas');}
      else{if(b.dataset.homeNav==='duas'){activeDuaCat='prophets';activeDuaIdx=0;}switchTab(b.dataset.homeNav);}
    });
  }

  /* ٤. المسبحة الدائرية السهلة المشوقة */
  renderTasbihGrid=function(){
    const tot=getTotalTasbih(); document.getElementById('tasbihTotalLabel').textContent=fmtNum(tot);
    renderMedalsPodium(tot);
    const grid=document.getElementById('tasbihGrid'); if(!grid)return;
    const act=DHIKR_TILES.find(x=>x.id===state.activeDhikrId)||DHIKR_TILES[0];
    const cnt=Number(state.counts[act.id]||0), cyc=(cnt%33)||(cnt>0&&cnt%33===0?33:0), pct=Math.min(100,(cyc/33)*100);
    grid.className='space-y-4';
    grid.innerHTML=`
      <div class="flex flex-wrap justify-center gap-1.5">${DHIKR_TILES.map(d=>`<button type="button" data-pick-d="${d.id}" class="px-3 py-1.5 rounded-full text-xs font-extrabold border transition ${d.id===act.id?'bg-emeraldDeep text-goldLight border-goldMain shadow-sm':'soft-card accent-text border-goldMain/35'}">${d.text}</button>`).join('')}</div>
      <div class="flex flex-col items-center py-2">
        <button type="button" id="bigTasbihRing" class="relative w-48 h-48 rounded-full bg-gradient-to-b from-[#0a4d3c] to-[#04231b] border-2 border-goldMain shadow-2xl flex flex-col items-center justify-center active:scale-95 transition select-none">
          <svg viewBox="0 0 180 180" class="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"><circle cx="90" cy="90" r="80" fill="none" stroke="rgba(224,184,76,0.2)" stroke-width="8"/><circle cx="90" cy="90" r="80" fill="none" stroke="#f4dc8a" stroke-width="8" stroke-linecap="round" stroke-dasharray="502.6" stroke-dashoffset="${502.6*(1-pct/100)}"/></svg>
          <span class="text-xs font-extrabold text-goldLight px-4 text-center leading-snug mb-1">${act.text}</span>
          <span class="text-4xl font-extrabold text-white tabular-nums" dir="ltr">${fmtNum(cnt)}</span>
          <span class="text-[11px] font-bold text-goldLight/85 mt-1" dir="ltr">الدورة: ${cyc} / 33</span>
        </button>
      </div>`;
    grid.querySelectorAll('[data-pick-d]').forEach(b=>b.onclick=()=>{state.activeDhikrId=b.dataset.pickD;saveState();renderTasbihGrid();});
    document.getElementById('bigTasbihRing').onclick=()=>{
      state.counts[act.id]=(Number(state.counts[act.id]||0))+1; saveState(); renderTasbihGrid();
      const nt=getTotalTasbih(); playChime(580+(state.counts[act.id]%5)*28,.05);
      if(navigator.vibrate)navigator.vibrate(14);
      const hit=MEDAL_SPECS.find(sp=>sp.target===nt); if(hit){playChime(784,.22);openRewardModal(hit,nt);}
    };
  };

  /* ٥. مشايخ أكثر + تصليح اختيار السورة + المشغل الكبير المحفوظ بالثانية */
  if(EX.EXTRA_RECITERS){EX.EXTRA_RECITERS.forEach(er=>{if(!RECITERS.some(r=>r.id===er.id))RECITERS.push({id:er.id,name:er.name,type:er.type,base:'',q:er.q});});}
  (async function loadAllReciters(){
    try{
      let list=JSON.parse(localStorage.getItem('afaq_mp3q_all_v1')||'null');
      if(!list){const r=await fetch('https://mp3quran.net/api/v3/reciters?language=ar');const j=await r.json();list=j.reciters||[];try{localStorage.setItem('afaq_mp3q_all_v1',JSON.stringify(list));}catch(e){}}
      RECITERS.forEach(rc=>{
        const kw=rc.q||rc.name, f=list.find(x=>x.name&&x.name.includes(kw));
        if(f&&f.moshaf&&f.moshaf[0]){
          const m=f.moshaf.find(mm=>mm.name&&mm.name.includes('حفص'))||f.moshaf[0];
          if(m.server)rc.base=m.server;
          if(m.surah_list)rc.surahs=m.surah_list.split(',').map(Number);
        }
      });
      renderRecitersList(document.getElementById('reciterSearchInput')?.value||'');
    }catch(e){}
  })();

  const recListEl=document.getElementById('recitersVerticalList');
  if(recListEl&&!document.getElementById('recSurahPick')){
    recListEl.insertAdjacentHTML('beforebegin',`<div class="surface-card rounded-2xl p-2.5 flex items-center justify-between gap-2"><span class="text-xs font-extrabold accent-text shrink-0">السورة المطلوبة:</span><select id="recSurahPick" class="themed-input rounded-xl px-2.5 py-1.5 text-xs font-extrabold flex-1 outline-none"></select></div>`);
    const rsp=document.getElementById('recSurahPick');
    const fillRsp=()=>{rsp.innerHTML=(FULL_SURAHS.length?FULL_SURAHS:QUICK_SURAHS).map(s=>`<option value="${s.num}">${s.num}. ${s.name}</option>`).join('');rsp.value=String(currentSurahNum||1);};
    fillRsp(); setTimeout(fillRsp,1500);
    rsp.onchange=()=>{currentSurahNum=Number(rsp.value);saveState();};
  }
  const _rrl=renderRecitersList;
  renderRecitersList=function(q=''){
    _rrl(q);
    document.querySelectorAll('[data-select-reciter]').forEach(btn=>{
      const nb=btn.cloneNode(true); btn.parentNode.replaceChild(nb,btn);
      nb.onclick=()=>{
        const r=RECITERS.find(x=>x.id===nb.dataset.selectReciter); if(!r)return;
        const chosenS=Number(document.getElementById('recSurahPick')?.value||currentSurahNum||1);
        if(!r.base){alert('جاري تحميل قراءات الشيخ، جرب بعد لحظة');return;}
        if(r.surahs&&!r.surahs.includes(chosenS)){alert('هذا الشيخ سجل سوراً مختارة فقط، جرب سورة أخرى أو شيخاً آخر');return;}
        currentSurahNum=chosenS; state.reciterId=r.id; saveState(); updateMushafReciterLabel();
        const sObj=FULL_SURAHS.find(x=>x.num===chosenS), sName=sObj?sObj.name:`رقم ${chosenS}`;
        playStream(`${r.base}${String(chosenS).padStart(3,'0')}.mp3`,`سورة ${sName}`,r.name);
        renderRecitersList(document.getElementById('reciterSearchInput')?.value||'');
      };
    });
  };
  const _omp=openMushafPage;
  openMushafPage=async function(p,targetS){
    if(targetS){currentSurahNum=targetS;const rsp=document.getElementById('recSurahPick');if(rsp)rsp.value=String(targetS);}
    await _omp(p,targetS);
    if(targetS){currentSurahNum=targetS;const s=FULL_SURAHS.find(x=>x.num===targetS);if(s)document.getElementById('mushafTopSurah').textContent=`سورة ${s.name}`;}
  };

  const mp=document.getElementById('miniPlayer');
  if(mp){
    mp.className='hidden fixed bottom-16 md:bottom-3 left-1/2 -translate-x-1/2 z-40 w-[96%] max-w-lg bg-[#052a20]/95 backdrop-blur-md text-creamBg border-2 border-goldMain/75 shadow-2xl rounded-3xl px-4 py-3 space-y-2';
    const pb=document.getElementById('playerToggleBtn');if(pb)pb.className='w-11 h-11 rounded-full brushed-gold-btn flex items-center justify-center shrink-0 font-black text-base shadow-md';
    const barWrap=mp.lastElementChild;
    if(barWrap&&!document.getElementById('playerSeekInput'))barWrap.innerHTML=`<input id="playerSeekInput" type="range" min="0" max="100" value="0" class="w-full accent-[#e0b84c] cursor-pointer h-1.5"/>`;
    document.getElementById('playerSeekInput')?.addEventListener('input',e=>{if(isFinite(mainAudio.duration))mainAudio.currentTime=(e.target.value/100)*mainAudio.duration;});
  }
  mainAudio.addEventListener('timeupdate',()=>{
    const sk=document.getElementById('playerSeekInput');
    if(sk&&isFinite(mainAudio.duration)&&mainAudio.duration>0)sk.value=Math.round((mainAudio.currentTime/mainAudio.duration)*100);
    if(mainAudio.currentTime>2&&!currentStreamMeta.sub.includes('بث')){
      try{localStorage.setItem('afaq_last_audio',JSON.stringify({url:mainAudio.src,title:currentStreamMeta.title,sub:currentStreamMeta.sub,time:Math.floor(mainAudio.currentTime)}));}catch(e){}
    }
  });
  const _ps2=playStream;
  playStream=function(url,title,sub,backups=[]){
    _ps2(url,title,sub,backups);
    if('mediaSession'in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title,artist:sub,album:'آفاق السيرة',artwork:[{src:'./icon.png',sizes:'512x512',type:'image/png'}]});}catch(e){}}
  };
  try{
    const savedA=JSON.parse(localStorage.getItem('afaq_last_audio')||'null');
    if(savedA&&savedA.url&&!mainAudio.src){
      mp.classList.remove('hidden'); document.getElementById('playerTitle').textContent=savedA.title;
      document.getElementById('playerSub').textContent=`${savedA.sub} • متابعة من ${formatAudioTime(savedA.time)}`;
      document.getElementById('playerToggleBtn').textContent='▶';
      document.getElementById('playerToggleBtn').addEventListener('click',function once(){if(!mainAudio.src){mainAudio.src=savedA.url;mainAudio.onloadedmetadata=()=>{mainAudio.currentTime=savedA.time||0;mainAudio.play().catch(()=>{});};}},{once:true});
    }
  }catch(e){}

  (async function fixRadios(){
    const cb=document.querySelector('[data-radio-title*="القاهرة"]'); if(!cb)return;
    const fb=['https://n0a.radiojar.com/8s5u5tpdtwzuv','https://n0b.radiojar.com/8s5u5tpdtwzuv','https://n0c.radiojar.com/8s5u5tpdtwzuv','https://backup.qurango.net/radio/tarateel'];
    try{const r=await fetch('https://mp3quran.net/api/v3/radios?language=ar'),j=await r.json(),c=(j.radios||[]).find(x=>x.name&&x.name.includes('القاهرة'));if(c&&c.url){cb.dataset.radio=c.url;cb.dataset.radioFallback=fb.join('|');return;}}catch(e){}
    cb.dataset.radio=fb[0];cb.dataset.radioFallback=fb.slice(1).join('|');
  })();

  /* ٦. المصحف أوفلاين + علامات حفظ متعددة + الأجزاء + لون الورقة + دعاء الختم + التفسير */
  const _fm=fetchMushafPageData;
  fetchMushafPageData=async function(p){
    try{const l=JSON.parse(localStorage.getItem('afaq_mp_'+p)||'null');if(l&&l.length){mushafCache[p]=l;return l;}}catch(e){}
    const res=await _fm(p); if(res&&res.length)try{localStorage.setItem('afaq_mp_'+p,JSON.stringify(res));}catch(e){} return res;
  };
  const mBar=document.querySelector('#tab-mushaf .sticky');
  if(mBar&&!document.getElementById('bmMgrBtn')){
    mBar.insertAdjacentHTML('beforeend',`<div class="grid grid-cols-4 gap-1 pt-1"><button id="bmMgrBtn" type="button" class="soft-card py-1 rounded-lg text-[10px] font-extrabold accent-text">🔖 العلامات</button><button id="juzBtn" type="button" class="soft-card py-1 rounded-lg text-[10px] font-extrabold accent-text">📚 الأجزاء</button><button id="paperColBtn" type="button" class="soft-card py-1 rounded-lg text-[10px] font-extrabold accent-text">🎨 الورقة</button><button id="khatmDuaBtn" type="button" class="soft-card py-1 rounded-lg text-[10px] font-extrabold accent-text">🤲 الختم</button></div>`);
    let paperMode=0;const pCols=[['#fcf6e6','#12211b'],['#ffffff','#111111'],['#071e18','#f5eedb']];
    document.getElementById('paperColBtn').onclick=()=>{paperMode=(paperMode+1)%3;document.documentElement.style.setProperty('--mushaf-bg',pCols[paperMode][0]);document.documentElement.style.setProperty('--mushaf-ink',pCols[paperMode][1]);};
    document.getElementById('khatmDuaBtn').onclick=()=>{document.getElementById('ayTit').textContent='دعاء ختم القرآن الكريم';document.getElementById('ayAr').textContent=EX.KHATM_DUA||'';document.getElementById('ayTaf').textContent='اللهم تقبل منا ختم القرآن الكريم.';document.getElementById('ayMod').classList.remove('hidden');};
    document.getElementById('juzBtn').onclick=()=>{
      const sl=document.getElementById('surahSheetList');
      sl.innerHTML=(EX.JUZ_PAGES||[]).map((pg,idx)=>`<button type="button" data-jpg="${pg}" class="soft-card rounded-xl py-2.5 text-xs font-extrabold accent-text">الجزء ${idx+1} (ص ${pg})</button>`).join('');
      sl.querySelectorAll('[data-jpg]').forEach(b=>b.onclick=()=>{document.getElementById('surahSheet').classList.add('hidden');openMushafPage(Number(b.dataset.jpg));});
      document.getElementById('surahSheet').classList.remove('hidden');
    };
    document.getElementById('bmMgrBtn').onclick=()=>{
      const bms=JSON.parse(localStorage.getItem('afaq_bookmarks')||'[]'), sl=document.getElementById('surahSheetList');
      sl.innerHTML=`<button id="addBmNow" type="button" class="col-span-2 brushed-gold-btn py-2.5 rounded-xl text-xs font-extrabold">+ حفظ علامة عند صفحة ${state.mushafPage} (${document.getElementById('mushafTopSurah').textContent})</button>`+
        (bms.length?bms.map((b,i)=>`<div class="col-span-2 soft-card rounded-xl p-2 flex justify-between items-center"><button type="button" data-gb="${b.p}" class="text-xs font-extrabold accent-text flex-1 text-right">🔖 ${b.name} — صفحة ${b.p}</button><button type="button" data-db="${i}" class="text-red-600 font-bold px-2">×</button></div>`).join(''):'<p class="col-span-2 text-center text-xs muted-text py-4">لا توجد علامات محفوظة</p>');
      document.getElementById('addBmNow').onclick=()=>{bms.unshift({p:state.mushafPage,name:document.getElementById('mushafTopSurah').textContent});localStorage.setItem('afaq_bookmarks',JSON.stringify(bms.slice(0,12)));document.getElementById('bmMgrBtn').click();};
      sl.querySelectorAll('[data-gb]').forEach(b=>b.onclick=()=>{document.getElementById('surahSheet').classList.add('hidden');openMushafPage(Number(b.dataset.gb));});
      sl.querySelectorAll('[data-db]').forEach(b=>b.onclick=()=>{bms.splice(Number(b.dataset.db),1);localStorage.setItem('afaq_bookmarks',JSON.stringify(bms));document.getElementById('bmMgrBtn').click();});
      document.getElementById('surahSheet').classList.remove('hidden');
    };
  }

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
  if(!document.getElementById('ayMod')){
    document.body.insertAdjacentHTML('beforeend',`<div id="ayMod" style="z-index:9999;" class="hidden fixed inset-0 bg-black/75 flex items-end sm:items-center justify-center p-0 sm:p-4"><div class="surface-card rounded-t-3xl sm:rounded-3xl w-full max-w-md p-5 space-y-3 shadow-2xl max-h-[82vh] overflow-y-auto"><div class="flex justify-between items-center border-b border-goldMain/30 pb-2"><b id="ayTit" class="text-sm accent-text"></b><button type="button" onclick="document.getElementById('ayMod').classList.add('hidden')" class="text-xl accent-text px-1">×</button></div><p id="ayAr" class="font-quran text-2xl leading-[2.1] text-center accent-text bg-goldMain/10 rounded-2xl p-3"></p><div class="soft-card rounded-2xl p-3"><p class="text-[11px] font-extrabold text-[#b88a2d]">التفسير الميسر:</p><p id="ayTaf" class="text-xs sm:text-sm leading-relaxed font-semibold mt-1"></p></div><div class="grid grid-cols-2 gap-2"><button id="ayLis" type="button" class="py-2.5 rounded-full bg-[#0e7a53] text-white text-xs font-extrabold">🔊 سماع الآية</button><button id="ayShr" type="button" class="brushed-gold-btn py-2.5 rounded-full text-xs font-extrabold">🖼️ مشاركة كارت</button></div></div></div>`);
  }
  let selA={r:'1:1',s:'',t:''};
  document.addEventListener('click',async e=>{
    const sp=e.target&&e.target.closest?e.target.closest('[data-ar]'):null;if(!sp)return;
    selA={r:sp.dataset.ar,s:sp.dataset.sn,t:sp.dataset.at};
    document.getElementById('ayTit').textContent=`${selA.s} — آية ${selA.r.split(':')[1]}`;
    document.getElementById('ayAr').textContent=selA.t; document.getElementById('ayTaf').textContent='جاري تحميل التفسير...';
    document.getElementById('ayMod').classList.remove('hidden');
    try{const res=await fetch(`https://api.alquran.cloud/v1/ayah/${selA.r}/ar.muyassar`),j=await res.json();document.getElementById('ayTaf').textContent=j?.data?.text||'غير متوفر';}catch(err){document.getElementById('ayTaf').textContent='تأكد من الإنترنت';}
  });
  document.getElementById('ayLis').onclick=async()=>{const rc=RECITERS.find(x=>x.id===state.reciterId)||RECITERS[0];try{const r=await fetch(`https://api.alquran.cloud/v1/ayah/${selA.r}/${rc.aq||'ar.alafasy'}`),j=await r.json();if(j?.data?.audio)playStream(j.data.audio,`${selA.s} (${selA.r.split(':')[1]})`,rc.name);}catch(e){}};
  document.getElementById('ayShr').onclick=()=>{document.getElementById('ayMod').classList.add('hidden');shareRoyalQuoteCard(selA.s,selA.t,`الآية ${selA.r.split(':')[1]} • آفاق السيرة`);};

  /* ٧. كارت الإهداء والصدقة الجارية (منع الإرسال بدون اسم + خط بارز 3D + إرسال الصورة ومعها اللينك) */
  let giftKind='gift';
  const gIn=document.getElementById('giftNameInput'), gBtn=document.getElementById('shareGiftBtn');
  if(gIn&&!document.getElementById('gkGift')){
    gIn.insertAdjacentHTML('beforebegin',`<div class="grid grid-cols-2 gap-2"><button type="button" id="gkGift" class="py-2 rounded-full text-xs font-extrabold bg-emeraldDeep text-goldLight border border-goldMain">🎁 إهداء محبة</button><button type="button" id="gkSoul" class="py-2 rounded-full text-xs font-extrabold soft-card accent-text">🤍 على روح مرحوم</button></div><p id="giftErr" class="hidden text-xs font-extrabold text-red-600 text-center">⚠️ من فضلك اكتب الاسم أولاً</p>`);
    document.getElementById('gkGift').onclick=()=>{giftKind='gift';document.getElementById('gkGift').className='py-2 rounded-full text-xs font-extrabold bg-emeraldDeep text-goldLight border border-goldMain';document.getElementById('gkSoul').className='py-2 rounded-full text-xs font-extrabold soft-card accent-text';drawGiftCard();};
    document.getElementById('gkSoul').onclick=()=>{giftKind='soul';document.getElementById('gkSoul').className='py-2 rounded-full text-xs font-extrabold bg-emeraldDeep text-goldLight border border-goldMain';document.getElementById('gkGift').className='py-2 rounded-full text-xs font-extrabold soft-card accent-text';drawGiftCard();};
  }
  const draw3DText=(ctx,txt,x,y,size)=>{
    ctx.font=`800 ${size}px Amiri, serif`;
    for(let d=8;d>=1;d--){ctx.fillStyle=`rgba(18,12,2,${0.25+(8-d)*0.05})`;ctx.fillText(txt,x+d*0.7,y+d*1.3);}
    const gd=ctx.createLinearGradient(0,y-size,0,y+15);gd.addColorStop(0,'#fff8d6');gd.addColorStop(.45,'#f4dc8a');gd.addColorStop(1,'#b8821c');
    ctx.fillStyle=gd;ctx.fillText(txt,x,y);
    ctx.strokeStyle='rgba(255,250,220,0.6)';ctx.lineWidth=1.5;ctx.strokeText(txt,x,y);
  };
  drawGiftCard=function(){
    const c=document.getElementById('giftCanvas');if(!c)return;
    const ctx=c.getContext('2d'),W=c.width,H=c.height,rec=gIn.value.trim();
    const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#04221a');bg.addColorStop(.45,'#073c2e');bg.addColorStop(1,'#021711');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    const gold=ctx.createLinearGradient(0,0,W,H);gold.addColorStop(0,'#c0902f');gold.addColorStop(.5,'#f8e394');gold.addColorStop(1,'#a9771f');
    ctx.strokeStyle=gold;ctx.lineWidth=8;roundRect(ctx,44,44,W-88,H-88,30);ctx.stroke();
    ctx.strokeStyle='rgba(244,220,138,0.6)';ctx.lineWidth=2.5;roundRect(ctx,64,64,W-128,H-128,22);ctx.stroke();
    drawCircularAppLogo(ctx,W/2,200,96);
    ctx.direction='rtl';ctx.textAlign='center';
    draw3DText(ctx,'آفاق السيرة',W/2,405,82);
    ctx.font='700 48px Amiri, serif';ctx.fillStyle='#f4dc8a';
    ctx.fillText(giftKind==='soul'?'صدقة جارية على روح':'إهداء محبة في الله',W/2,492);
    ctx.strokeStyle='rgba(224,184,76,0.75)';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(W/2-220,536);ctx.lineTo(W/2+220,536);ctx.stroke();
    const lineTxt=rec?(giftKind==='soul'?rec:`إلى: ${rec}`):(giftKind==='soul'?'اكتب اسم المتوفى بالأسفل':'اكتب اسم من تحب بالأسفل');
    const lines=wrapText(ctx,lineTxt,820).slice(0,2),sy=lines.length>1?655:700;
    lines.forEach((ln,i)=>draw3DText(ctx,ln,W/2,sy+i*112,86));
    ctx.strokeStyle='rgba(224,184,76,0.75)';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(W/2-220,855);ctx.lineTo(W/2+220,855);ctx.stroke();
    ctx.fillStyle='#fbf3de';ctx.font='700 38px Cairo, sans-serif';
    if(giftKind==='soul'){ctx.fillText('اللهم اغفر له وارحمه واجعل القرآن نورًا في قبره',W/2,930);ctx.fillText('وشفيعًا له يوم القيامة — نسألكم الدعاء.',W/2,990);}
    else{ctx.fillText('أحببت لك الخير فشاركتك تطبيق آفاق السيرة',W/2,930);ctx.fillText('— نسألكم الدعاء بظهر الغيب.',W/2,990);}
    const pw=760,ph=215,px=(W-pw)/2,py=1095,pg=ctx.createLinearGradient(px,py,px+pw,py+ph);
    pg.addColorStop(0,'#c89b37');pg.addColorStop(.5,'#f6e29c');pg.addColorStop(1,'#bd8f2c');
    ctx.fillStyle=pg;roundRect(ctx,px,py,pw,ph,24);ctx.fill();
    ctx.strokeStyle='#6d4c10';ctx.lineWidth=3;roundRect(ctx,px+10,py+10,pw-20,ph-20,18);ctx.stroke();
    ctx.fillStyle='#05261d';ctx.font='800 42px Cairo, sans-serif';ctx.fillText('✦ تطبيق آفاق السيرة ✦',W/2,py+68);
    ctx.font='700 36px Cairo, sans-serif';ctx.fillText('صدقة جارية',W/2,py+124);
    ctx.direction='ltr';ctx.font='800 30px Cairo, sans-serif';ctx.fillText(APP_URL,W/2,py+178);
  };
  if(gBtn){
    const nb=gBtn.cloneNode(true);gBtn.parentNode.replaceChild(nb,gBtn);
    nb.onclick=()=>{
      if(!gIn.value.trim()){document.getElementById('giftErr').classList.remove('hidden');gIn.focus();return;}
      document.getElementById('giftErr').classList.add('hidden');
      drawGiftCard();
      exportAndShareCanvas(document.getElementById('giftCanvas'),'afaq-alsirah-card.png',`https://${APP_URL}`);
    };
  }
  exportAndShareCanvas=function(canvas,filename,minimalUrl){
    const cap=`📲 حمّل تطبيق آفاق السيرة (صدقة جارية):\n${minimalUrl}`;
    canvas.toBlob(async blob=>{
      if(blob&&navigator.canShare){const f=new File([blob],filename,{type:'image/png'});if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'آفاق السيرة',text:cap});return;}catch(e){if(e&&e.name==='AbortError')return;}}}
      const a=document.createElement('a');a.download=filename;a.href=canvas.toDataURL('image/png');a.click();
      window.open(`https://wa.me/?text=${encodeURIComponent(cap)}`,'_blank','noopener');
    },'image/png');
  };
  if(state.activeTab==='mushaf'&&typeof openMushafPage==='function')openMushafPage(state.mushafPage||1);
  if(state.activeTab==='tasbih')renderTasbihGrid();
  if(state.activeTab==='gift')drawGiftCard();
})();
